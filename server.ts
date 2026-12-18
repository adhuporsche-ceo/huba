import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import type {
  AchievementCategory,
  AnnouncementKind,
  AppNotification,
  Article,
  ArticleCategory,
  AuditLogEntry,
  AuthUser,
  BlogBlock,
  BlogComment,
  BlogStatus,
  PlatformBootstrapPayload,
  ReviewCategory,
  StudentAchievement,
  StudentProfile,
  UserRole,
} from './src/types/editorial.ts';
import {
  ALL_BLOG_CATEGORIES,
  calculateReadingTimeMinutes,
  canTransitionBlogStatus,
  computeDeveloperLeaderboard,
  getThumbnailForCategory,
  rankArticlesLexical,
} from './src/utils/platform.ts';
import { INITIAL_REVIEWS, REVIEW_CATEGORIES } from './src/data/editorialData.ts';
import {
  createRateLimiter,
  extractBearerToken,
  hashPassword,
  isValidEmail,
  sanitizePlainText,
  signSessionToken,
  validateHttpUrl,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './server/security.ts';
import {
  getReviewsSummaryFromStore,
  loadDatabase,
  saveDatabase,
  type PlatformDatabase,
} from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Hackathon',
  'Research',
  'Certification',
  'Internship',
  'Project',
  'Competition',
  'Open Source',
];

const ANNOUNCEMENT_KINDS: AnnouncementKind[] = [
  'Announcement',
  'Workshop',
  'Hackathon',
  'Symposium',
  'Guest Lecture',
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function addAuditLog(
  db: PlatformDatabase,
  actor: AuthUser,
  action: string,
  targetType: string,
  targetId: string,
  details: string,
): void {
  const entry: AuditLogEntry = {
    id: createId('audit'),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    targetType,
    targetId,
    details: sanitizePlainText(details, 400),
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 250) {
    db.auditLogs = db.auditLogs.slice(0, 250);
  }
}

function addNotification(
  db: PlatformDatabase,
  recipientId: string,
  type: AppNotification['type'],
  title: string,
  message: string,
  targetId?: string,
): void {
  const note: AppNotification = {
    id: createId('notif'),
    recipientId,
    type,
    title: sanitizePlainText(title, 120),
    message: sanitizePlainText(message, 300),
    read: false,
    targetId,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(note);
  if (db.notifications.length > 300) {
    db.notifications = db.notifications.slice(0, 300);
  }
}

function syncProfileAggregates(db: PlatformDatabase): void {
  const publishedBlogs = db.blogs.filter((b) => !b.status || b.status === 'Published');
  for (const profile of db.profiles) {
    const ownPublished = publishedBlogs.filter(
      (b) => b.authorId === profile.id || b.author === profile.name,
    );
    profile.publishedCount = ownPublished.length;
    profile.totalViews = ownPublished.reduce((sum, b) => sum + (b.views ?? 0), 0);
    profile.totalLikes = ownPublished.reduce((sum, b) => sum + (b.likesCount ?? 0), 0);
    profile.achievementsCount = db.achievements.filter(
      (a) =>
        (a.studentId === profile.id || a.rollNo === profile.rollNo) &&
        a.verificationStatus === 'Verified',
    ).length;
  }
}

function reconcileScheduledPublications(db: PlatformDatabase): boolean {
  const nowMs = Date.now();
  let changed = false;
  for (const blog of db.blogs) {
    if (blog.status === 'Approved' && blog.scheduledAt) {
      const scheduledMs = new Date(blog.scheduledAt).getTime();
      if (Number.isFinite(scheduledMs) && scheduledMs <= nowMs) {
        blog.status = 'Published';
        blog.publishedDate = formatMonthYear(new Date());
        blog.updatedAt = new Date().toISOString();
        changed = true;
        if (blog.authorId) {
          addNotification(
            db,
            blog.authorId,
            'approval',
            'Scheduled Article Published',
            `"${blog.title}" is now live on The Inkline Editorial.`,
            blog.id,
          );
        }
      }
    }
  }
  if (changed) {
    syncProfileAggregates(db);
  }
  return changed;
}

function computeTrendingTopics(blogs: Article[]): string[] {
  const tagCounts = new Map<string, number>();
  for (const blog of blogs) {
    if (blog.status && blog.status !== 'Published') continue;
    const weight = 1 + Math.floor((blog.likesCount ?? 0) / 10);
    for (const tag of blog.tags ?? []) {
      const clean = tag.trim();
      if (!clean) continue;
      tagCounts.set(clean, (tagCounts.get(clean) ?? 0) + weight);
    }
    tagCounts.set(blog.category, (tagCounts.get(blog.category) ?? 0) + weight);
  }
  return [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([topic]) => topic);
}

function sanitizeBlocksInput(rawBlocks: unknown): BlogBlock[] {
  if (!Array.isArray(rawBlocks)) return [];
  const validTypes = new Set(['heading', 'paragraph', 'code', 'image', 'quote']);
  const sanitized: BlogBlock[] = [];
  for (let i = 0; i < Math.min(rawBlocks.length, 40); i += 1) {
    const item = rawBlocks[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const type = String(item.type || 'paragraph');
    if (!validTypes.has(type)) continue;
    const text = sanitizePlainText(item.text, 6000);
    const url = type === 'image' ? validateHttpUrl(item.url) : '';
    if (type === 'image' && !url) continue;
    if (type !== 'image' && !text) continue;
    sanitized.push({
      id: sanitizePlainText(item.id, 40) || `blk-${i + 1}`,
      type: type as BlogBlock['type'],
      text,
      language: type === 'code' ? sanitizePlainText(item.language || 'typescript', 30) : undefined,
      caption: sanitizePlainText(item.caption, 200) || undefined,
      url: url || undefined,
      linkLabel: sanitizePlainText(item.linkLabel, 120) || undefined,
      linkUrl: validateHttpUrl(item.linkUrl) || undefined,
    });
  }
  return sanitized;
}

function deriveParagraphsFromBlocks(blocks: BlogBlock[], fallbackExcerpt: string): string[] {
  const textBlocks = blocks
    .filter((b) => b.type === 'paragraph' || b.type === 'quote')
    .map((b) => b.text)
    .filter(Boolean);
  if (textBlocks.length > 0) return textBlocks;
  return fallbackExcerpt ? [fallbackExcerpt] : [];
}

function getFacultyPasscodeState(db: PlatformDatabase): {
  configured: boolean;
  envConfigured: boolean;
} {
  const envPass = process.env.FACULTY_ADMIN_PASSCODE?.trim() ?? '';
  if (envPass.length >= 6) {
    return { configured: true, envConfigured: true };
  }
  return { configured: Boolean(db.facultyPasscodeHash), envConfigured: false };
}

function buildBootstrapPayload(db: PlatformDatabase, authUser?: AuthUser): PlatformBootstrapPayload {
  const publishedBlogs = db.blogs
    .filter((b) => !b.status || b.status === 'Published')
    .sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });

  const userId = authUser?.id;
  const likedBlogIds = userId
    ? db.likes.filter((k) => k.startsWith(`${userId}::`)).map((k) => k.split('::')[1])
    : [];
  const bookmarkedBlogIds = userId
    ? db.bookmarks.filter((k) => k.startsWith(`${userId}::`)).map((k) => k.split('::')[1])
    : [];
  const followingAuthorIds = userId
    ? db.followers.filter((k) => k.startsWith(`${userId}::`)).map((k) => k.split('::')[1])
    : [];

  return {
    blogs: publishedBlogs,
    authors: db.profiles,
    announcements: db.announcements,
    achievements: db.achievements,
    developerRankings: computeDeveloperLeaderboard(db.profiles, db.blogs, db.achievements),
    newsletterIssues: db.newsletterIssues,
    newsletterSubscriberCount: db.newsletterSubscribers.filter((s) => s.active).length,
    trendingTopics: computeTrendingTopics(publishedBlogs),
    reviews: db.reviews,
    ratingSummary: getReviewsSummaryFromStore(db),
    facultyConfigured: getFacultyPasscodeState(db).configured,
    userInteractions: {
      likedBlogIds,
      bookmarkedBlogIds,
      followingAuthorIds,
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const authRateLimiter = createRateLimiter(25, 60 * 1000);
  const writeRateLimiter = createRateLimiter(45, 60 * 1000);

  // Attach authenticated user if Bearer token is valid
  app.use((req: AuthenticatedRequest, _res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
      next();
      return;
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      next();
      return;
    }
    const db = loadDatabase();
    if (payload.role === 'faculty' && payload.uid === 'faculty-admin') {
      req.authUser = {
        id: 'faculty-admin',
        name: 'Faculty Editorial Chair',
        role: 'faculty',
        rollNo: 'FAC-CSE',
        department: 'Computer Science and Engineering',
        academicYear: 'Faculty',
        designation: 'CSE Editorial & Moderation Board',
      };
      next();
      return;
    }
    const user = db.users.find((u) => u.id === payload.uid);
    if (user) {
      req.authUser = {
        id: user.id,
        name: user.name,
        role: user.role,
        rollNo: user.rollNo,
        department: user.department,
        academicYear: user.academicYear,
        designation: user.designation,
      };
    }
    next();
  });

  const requireAuth = (
    req: AuthenticatedRequest,
    res: express.Response,
    next: express.NextFunction,
  ): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required. Please sign in first.' });
      return;
    }
    next();
  };

  const requireFaculty = (
    req: AuthenticatedRequest,
    res: express.Response,
    next: express.NextFunction,
  ): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Faculty authentication required.' });
      return;
    }
    if (req.authUser.role !== 'faculty') {
      res.status(403).json({ error: 'Access denied. Faculty privileges required.' });
      return;
    }
    next();
  };

  // ── Bootstrap ──
  app.get('/api/bootstrap', (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    if (reconcileScheduledPublications(db)) {
      saveDatabase(db);
    } else {
      syncProfileAggregates(db);
    }
    res.json(buildBootstrapPayload(db, req.authUser));
  });

  // ── Auth Routes ──
  app.post('/api/auth/register', authRateLimiter, (req, res) => {
    const name = sanitizePlainText(req.body?.name, 80);
    const email = sanitizePlainText(req.body?.email, 160).toLowerCase();
    const rollNo = sanitizePlainText(req.body?.rollNo, 20).toUpperCase();
    const academicYear = sanitizePlainText(req.body?.academicYear || 'II Year CSE', 40);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid institutional or personal email address.' });
      return;
    }
    if (!/^[A-Za-z0-9-]{3,20}$/.test(rollNo)) {
      res.status(400).json({ error: 'Roll number must be 3–20 alphanumeric characters (e.g., 23CS105).' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const db = loadDatabase();
    const duplicate = db.users.find(
      (u) => u.email === email || u.rollNo.toUpperCase() === rollNo,
    );
    if (duplicate) {
      res.status(409).json({ error: 'An account with this email or roll number already exists.' });
      return;
    }

    const userId = createId('author');
    const newUser = {
      id: userId,
      name,
      email,
      rollNo,
      department: 'Computer Science and Engineering',
      academicYear,
      role: 'student' as UserRole,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    const newProfile: StudentProfile = {
      id: userId,
      name,
      rollNo,
      department: 'Computer Science and Engineering',
      academicYear,
      avatarUrl: '',
      interests: ['Systems Engineering', 'Technical Writing'],
      skills: ['TypeScript', 'Python'],
      bio: 'CSE student author contributing technical notes and campus reflections to The Inkline.',
      githubUrl: '',
      linkedinUrl: '',
      followersCount: 0,
      followingIds: [],
      totalViews: 0,
      totalLikes: 0,
      publishedCount: 0,
      achievementsCount: 0,
      role: 'student',
    };

    db.users.push(newUser);
    db.profiles.push(newProfile);
    const authUser: AuthUser = {
      id: userId,
      name,
      role: 'student',
      rollNo,
      department: newUser.department,
      academicYear,
    };
    addAuditLog(db, authUser, 'REGISTER_STUDENT', 'user', userId, `Registered student ${name} (${rollNo}).`);
    saveDatabase(db);

    const token = signSessionToken(userId, 'student');
    res.status(201).json({ user: authUser, token, profile: newProfile });
  });

  app.post('/api/auth/login', authRateLimiter, (req, res) => {
    const identifier = sanitizePlainText(req.body?.identifier, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!identifier || !password) {
      res.status(400).json({ error: 'Email/Roll Number and password are required.' });
      return;
    }
    const db = loadDatabase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === identifier || u.rollNo.toLowerCase() === identifier,
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid credentials. Please verify your details and try again.' });
      return;
    }
    const authUser: AuthUser = {
      id: user.id,
      name: user.name,
      role: user.role,
      rollNo: user.rollNo,
      department: user.department,
      academicYear: user.academicYear,
      designation: user.designation,
    };
    const token = signSessionToken(user.id, user.role);
    res.json({ user: authUser, token });
  });

  app.post('/api/auth/faculty-claim', authRateLimiter, (req, res) => {
    const facultyName = sanitizePlainText(req.body?.name || 'Faculty Editorial Chair', 80);
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

    const db = loadDatabase();
    const state = getFacultyPasscodeState(db);
    if (state.configured) {
      res.status(409).json({
        error: 'Faculty passcode is already configured. Please sign in with the existing passcode.',
      });
      return;
    }
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Faculty passcode must be at least 8 characters long.' });
      return;
    }

    db.facultyPasscodeHash = hashPassword(passcode);
    const authUser: AuthUser = {
      id: 'faculty-admin',
      name: facultyName,
      role: 'faculty',
      rollNo: 'FAC-CSE',
      department: 'Computer Science and Engineering',
      academicYear: 'Faculty',
      designation: 'CSE Editorial & Moderation Board',
    };
    addAuditLog(
      db,
      authUser,
      'CLAIM_FACULTY_ACCESS',
      'auth',
      'faculty-admin',
      `Initial faculty editorial passcode claimed by ${facultyName}.`,
    );
    saveDatabase(db);

    const token = signSessionToken('faculty-admin', 'faculty');
    res.status(201).json({ user: authUser, token });
  });

  app.post('/api/auth/faculty-login', authRateLimiter, (req, res) => {
    const facultyName = sanitizePlainText(req.body?.name || 'Faculty Editorial Chair', 80);
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const db = loadDatabase();
    const state = getFacultyPasscodeState(db);

    if (!state.configured) {
      res.status(400).json({ error: 'Faculty access has not been claimed yet.' });
      return;
    }

    let valid = false;
    if (state.envConfigured) {
      const envPass = process.env.FACULTY_ADMIN_PASSCODE?.trim() ?? '';
      const a = Buffer.from(passcode, 'utf8');
      const b = Buffer.from(envPass, 'utf8');
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.facultyPasscodeHash) {
      valid = verifyPassword(passcode, db.facultyPasscodeHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid faculty passcode.' });
      return;
    }

    const authUser: AuthUser = {
      id: 'faculty-admin',
      name: facultyName,
      role: 'faculty',
      rollNo: 'FAC-CSE',
      department: 'Computer Science and Engineering',
      academicYear: 'Faculty',
      designation: 'CSE Editorial & Moderation Board',
    };
    const token = signSessionToken('faculty-admin', 'faculty');
    res.json({ user: authUser, token });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.id === req.authUser!.id) ?? null;
    res.json({ user: req.authUser, profile });
  });

  // ── Student Profile Update ──
  app.patch('/api/profile/me', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    if (req.authUser!.role !== 'student') {
      res.status(403).json({ error: 'Only student author profiles can be edited here.' });
      return;
    }
    const db = loadDatabase();
    const profile = db.profiles.find((p) => p.id === req.authUser!.id);
    const userRecord = db.users.find((u) => u.id === req.authUser!.id);
    if (!profile || !userRecord) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const name = sanitizePlainText(req.body?.name ?? profile.name, 80);
    const academicYear = sanitizePlainText(req.body?.academicYear ?? profile.academicYear, 40);
    const bio = sanitizePlainText(req.body?.bio ?? profile.bio, 500);
    const avatarUrl = validateHttpUrl(req.body?.avatarUrl ?? '');
    const githubUrl = validateHttpUrl(req.body?.githubUrl ?? '');
    const linkedinUrl = validateHttpUrl(req.body?.linkedinUrl ?? '');

    const parseTags = (input: unknown, fallback: string[]): string[] => {
      if (!Array.isArray(input)) return fallback;
      return input
        .map((s) => sanitizePlainText(s, 40))
        .filter(Boolean)
        .slice(0, 12);
    };

    if (name.length < 2) {
      res.status(400).json({ error: 'Name must be at least 2 characters.' });
      return;
    }

    profile.name = name;
    profile.academicYear = academicYear || profile.academicYear;
    profile.bio = bio;
    profile.avatarUrl = avatarUrl;
    profile.githubUrl = githubUrl;
    profile.linkedinUrl = linkedinUrl;
    profile.interests = parseTags(req.body?.interests, profile.interests);
    profile.skills = parseTags(req.body?.skills, profile.skills);

    userRecord.name = name;
    userRecord.academicYear = profile.academicYear;

    // Reflect author name update on student's articles
    for (const blog of db.blogs) {
      if (blog.authorId === profile.id) {
        blog.author = name;
        blog.authorRole = profile.academicYear;
      }
    }

    saveDatabase(db);
    res.json({ profile });
  });

  // ── Blogs Management ──
  app.get('/api/blogs/mine', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    reconcileScheduledPublications(db);
    const myBlogs = db.blogs
      .filter((b) => b.authorId === req.authUser!.id)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime());
    res.json({ blogs: myBlogs });
  });

  app.post('/api/blogs', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const title = sanitizePlainText(req.body?.title, 180);
    const category = sanitizePlainText(req.body?.category, 60) as ArticleCategory;
    const excerpt = sanitizePlainText(req.body?.excerpt, 420);
    const pullQuote = sanitizePlainText(req.body?.pullQuote, 260);
    const imageCaption = sanitizePlainText(req.body?.imageCaption, 180);
    const requestedStatus = sanitizePlainText(req.body?.status || 'Draft', 30) as BlogStatus;
    const scheduledAtRaw = req.body?.scheduledAt ? sanitizePlainText(req.body.scheduledAt, 40) : null;
    const blocks = sanitizeBlocksInput(req.body?.blocks);
    const tags = Array.isArray(req.body?.tags)
      ? req.body.tags.map((t: unknown) => sanitizePlainText(t, 36)).filter(Boolean).slice(0, 8)
      : [];

    if (title.length < 5) {
      res.status(400).json({ error: 'Article title must be at least 5 characters long.' });
      return;
    }
    if (!ALL_BLOG_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please select a valid CSE editorial category.' });
      return;
    }
    if (excerpt.length < 15) {
      res.status(400).json({ error: 'Please provide an abstract/excerpt of at least 15 characters.' });
      return;
    }
    if (blocks.length === 0) {
      res.status(400).json({ error: 'Please include at least one content block in your article.' });
      return;
    }

    const allowedInitial: BlogStatus[] =
      req.authUser!.role === 'faculty'
        ? ['Draft', 'Pending Approval', 'Approved', 'Published']
        : ['Draft', 'Pending Approval'];

    const status: BlogStatus = allowedInitial.includes(requestedStatus)
      ? requestedStatus
      : 'Draft';

    const paragraphs = deriveParagraphsFromBlocks(blocks, excerpt);
    const readMinutes = calculateReadingTimeMinutes(title, blocks, paragraphs);
    const thumbnail = getThumbnailForCategory(category, sanitizePlainText(req.body?.image, 400));
    const nowIso = new Date().toISOString();
    const blogId = createId('blog');

    const newBlog: Article = {
      id: blogId,
      title,
      category,
      tags,
      readTime: `${readMinutes} min read`,
      readingTimeMinutes: readMinutes,
      publishedDate: formatMonthYear(new Date()),
      scheduledAt: scheduledAtRaw,
      status,
      author: req.authUser!.name,
      authorId: req.authUser!.id,
      authorRollNo: req.authUser!.rollNo,
      authorRole: req.authUser!.academicYear || req.authUser!.designation || 'CSE Contributor',
      excerpt,
      image: thumbnail,
      imageAlt: `${title} editorial illustration`,
      imageCaption: imageCaption || `Editorial figure — ${category}`,
      pullQuote: pullQuote || excerpt,
      paragraphs,
      blocks,
      views: 0,
      likesCount: 0,
      commentsCount: 0,
      bookmarksCount: 0,
      versionHistory: [
        {
          version: 1,
          savedAt: nowIso,
          title,
          summary: excerpt,
          blocks,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.blogs.unshift(newBlog);
    if (status === 'Pending Approval') {
      addNotification(
        db,
        'faculty',
        'moderation',
        'New Article Submitted for Review',
        `${req.authUser!.name} (${req.authUser!.rollNo}) submitted "${title}" for editorial approval.`,
        blogId,
      );
    }
    addAuditLog(db, req.authUser!, 'CREATE_BLOG', 'blog', blogId, `Created "${title}" as ${status}.`);
    syncProfileAggregates(db);
    saveDatabase(db);

    res.status(201).json({ blog: newBlog });
  });

  app.patch('/api/blogs/:id', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const isOwner = blog.authorId === req.authUser!.id;
    const isFaculty = req.authUser!.role === 'faculty';
    if (!isOwner && !isFaculty) {
      res.status(403).json({ error: 'You are not permitted to edit another author’s article.' });
      return;
    }

    const nextTitle = sanitizePlainText(req.body?.title ?? blog.title, 180);
    const nextCategory = sanitizePlainText(req.body?.category ?? blog.category, 60) as ArticleCategory;
    const nextExcerpt = sanitizePlainText(req.body?.excerpt ?? blog.excerpt, 420);
    const nextPullQuote = sanitizePlainText(req.body?.pullQuote ?? blog.pullQuote, 260);
    const nextCaption = sanitizePlainText(req.body?.imageCaption ?? blog.imageCaption, 180);
    const nextBlocks =
      req.body?.blocks !== undefined ? sanitizeBlocksInput(req.body.blocks) : blog.blocks ?? [];
    const nextTags = Array.isArray(req.body?.tags)
      ? req.body.tags.map((t: unknown) => sanitizePlainText(t, 36)).filter(Boolean).slice(0, 8)
      : blog.tags ?? [];
    const nextStatus = sanitizePlainText(req.body?.status ?? blog.status ?? 'Draft', 30) as BlogStatus;
    const currentStatus = blog.status ?? 'Published';

    if (!canTransitionBlogStatus(currentStatus, nextStatus, req.authUser!.role)) {
      res.status(400).json({
        error: `Cannot transition article status from ${currentStatus} to ${nextStatus}.`,
      });
      return;
    }
    if (nextTitle.length < 5 || nextExcerpt.length < 15 || nextBlocks.length === 0) {
      res.status(400).json({ error: 'Title, excerpt, and at least one content block are required.' });
      return;
    }
    if (!ALL_BLOG_CATEGORIES.includes(nextCategory)) {
      res.status(400).json({ error: 'Invalid article category.' });
      return;
    }

    const paragraphs = deriveParagraphsFromBlocks(nextBlocks, nextExcerpt);
    const readMinutes = calculateReadingTimeMinutes(nextTitle, nextBlocks, paragraphs);
    const nowIso = new Date().toISOString();

    const history = blog.versionHistory ? [...blog.versionHistory] : [];
    history.unshift({
      version: history.length + 1,
      savedAt: nowIso,
      title: nextTitle,
      summary: nextExcerpt,
      blocks: nextBlocks,
    });

    blog.title = nextTitle;
    blog.category = nextCategory;
    blog.excerpt = nextExcerpt;
    blog.pullQuote = nextPullQuote || nextExcerpt;
    blog.imageCaption = nextCaption || blog.imageCaption;
    blog.image = getThumbnailForCategory(nextCategory, sanitizePlainText(req.body?.image ?? blog.image, 400));
    blog.blocks = nextBlocks;
    blog.paragraphs = paragraphs;
    blog.tags = nextTags;
    blog.readingTimeMinutes = readMinutes;
    blog.readTime = `${readMinutes} min read`;
    blog.scheduledAt =
      req.body?.scheduledAt !== undefined
        ? sanitizePlainText(req.body.scheduledAt, 40) || null
        : blog.scheduledAt;
    blog.status = nextStatus;
    blog.updatedAt = nowIso;
    blog.versionHistory = history.slice(0, 12);

    if (currentStatus !== 'Pending Approval' && nextStatus === 'Pending Approval') {
      addNotification(
        db,
        'faculty',
        'moderation',
        'Article Resubmitted for Review',
        `${req.authUser!.name} submitted "${blog.title}" for approval.`,
        blog.id,
      );
    }

    addAuditLog(db, req.authUser!, 'UPDATE_BLOG', 'blog', blog.id, `Updated "${blog.title}" (${blog.status}).`);
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ blog });
  });

  app.delete('/api/blogs/:id', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const index = db.blogs.findIndex((b) => b.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const target = db.blogs[index];
    if (target.authorId !== req.authUser!.id && req.authUser!.role !== 'faculty') {
      res.status(403).json({ error: 'You cannot delete another author’s article.' });
      return;
    }
    db.blogs.splice(index, 1);
    db.comments = db.comments.filter((c) => c.blogId !== target.id);
    addAuditLog(db, req.authUser!, 'DELETE_BLOG', 'blog', target.id, `Deleted article "${target.title}".`);
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ deletedId: target.id });
  });

  // ── Community Interactions ──
  app.post('/api/blogs/:id/view', (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog || (blog.status && blog.status !== 'Published')) {
      res.status(404).json({ error: 'Published article not found.' });
      return;
    }
    const viewerSeed = req.authUser?.id || sanitizePlainText(req.headers['x-viewer-id'] || req.ip || 'anon', 80);
    const viewKey = `${viewerSeed}::${blog.id}`;
    if (!db.viewKeys.includes(viewKey)) {
      db.viewKeys.push(viewKey);
      blog.views = (blog.views ?? 0) + 1;
      syncProfileAggregates(db);
      saveDatabase(db);
    }
    res.json({ views: blog.views ?? 0 });
  });

  app.post('/api/blogs/:id/like', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const key = `${req.authUser!.id}::${blog.id}`;
    const existingIdx = db.likes.indexOf(key);
    let liked = false;
    if (existingIdx >= 0) {
      db.likes.splice(existingIdx, 1);
      blog.likesCount = Math.max(0, (blog.likesCount ?? 0) - 1);
    } else {
      db.likes.push(key);
      liked = true;
      blog.likesCount = (blog.likesCount ?? 0) + 1;
      if (blog.authorId && blog.authorId !== req.authUser!.id) {
        addNotification(
          db,
          blog.authorId,
          'like',
          'Article Appreciated',
          `${req.authUser!.name} liked your article "${blog.title}".`,
          blog.id,
        );
      }
    }
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ liked, likesCount: blog.likesCount ?? 0 });
  });

  app.post('/api/blogs/:id/bookmark', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const key = `${req.authUser!.id}::${blog.id}`;
    const existingIdx = db.bookmarks.indexOf(key);
    let bookmarked = false;
    if (existingIdx >= 0) {
      db.bookmarks.splice(existingIdx, 1);
      blog.bookmarksCount = Math.max(0, (blog.bookmarksCount ?? 0) - 1);
    } else {
      db.bookmarks.push(key);
      bookmarked = true;
      blog.bookmarksCount = (blog.bookmarksCount ?? 0) + 1;
    }
    saveDatabase(db);
    res.json({ bookmarked, bookmarksCount: blog.bookmarksCount ?? 0 });
  });

  app.get('/api/blogs/:id/comments', (req, res) => {
    const db = loadDatabase();
    const comments = db.comments
      .filter((c) => c.blogId === req.params.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    res.json({ comments });
  });

  app.post('/api/blogs/:id/comments', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const body = sanitizePlainText(req.body?.body, 1200);
    const parentCommentId = req.body?.parentCommentId
      ? sanitizePlainText(req.body.parentCommentId, 60)
      : null;

    if (body.length < 3) {
      res.status(400).json({ error: 'Comment must be at least 3 characters long.' });
      return;
    }
    if (parentCommentId && !db.comments.some((c) => c.id === parentCommentId && c.blogId === blog.id)) {
      res.status(400).json({ error: 'Parent comment not found.' });
      return;
    }

    const comment: BlogComment = {
      id: createId('cmt'),
      blogId: blog.id,
      parentCommentId,
      authorId: req.authUser!.id,
      authorName: req.authUser!.name,
      authorRole: req.authUser!.role,
      authorRollNo: req.authUser!.rollNo,
      body,
      createdAt: new Date().toISOString(),
      reportCount: 0,
    };

    db.comments.push(comment);
    blog.commentsCount = db.comments.filter((c) => c.blogId === blog.id).length;

    if (blog.authorId && blog.authorId !== req.authUser!.id) {
      addNotification(
        db,
        blog.authorId,
        'comment',
        'New Article Discussion',
        `${req.authUser!.name} commented on "${blog.title}".`,
        blog.id,
      );
    }
    if (parentCommentId) {
      const parent = db.comments.find((c) => c.id === parentCommentId);
      if (parent && parent.authorId !== req.authUser!.id) {
        addNotification(
          db,
          parent.authorId,
          'comment',
          'Reply to Your Comment',
          `${req.authUser!.name} replied to your discussion note on "${blog.title}".`,
          blog.id,
        );
      }
    }

    saveDatabase(db);
    res.status(201).json({ comment, commentsCount: blog.commentsCount });
  });

  app.post('/api/authors/:id/follow', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const targetAuthor = db.profiles.find((p) => p.id === req.params.id);
    if (!targetAuthor) {
      res.status(404).json({ error: 'Author profile not found.' });
      return;
    }
    if (targetAuthor.id === req.authUser!.id) {
      res.status(400).json({ error: 'You cannot follow your own profile.' });
      return;
    }
    const key = `${req.authUser!.id}::${targetAuthor.id}`;
    const existingIdx = db.followers.indexOf(key);
    let following = false;
    if (existingIdx >= 0) {
      db.followers.splice(existingIdx, 1);
      targetAuthor.followersCount = Math.max(0, targetAuthor.followersCount - 1);
    } else {
      db.followers.push(key);
      following = true;
      targetAuthor.followersCount += 1;
      addNotification(
        db,
        targetAuthor.id,
        'follow',
        'New Follower',
        `${req.authUser!.name} started following your CSE publications.`,
        targetAuthor.id,
      );
    }
    saveDatabase(db);
    res.json({ following, followersCount: targetAuthor.followersCount });
  });

  app.post('/api/reports', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const targetType = req.body?.targetType === 'comment' ? 'comment' : 'blog';
    const targetId = sanitizePlainText(req.body?.targetId, 80);
    const reason = sanitizePlainText(req.body?.reason, 400);
    if (!targetId || reason.length < 5) {
      res.status(400).json({ error: 'Please provide a clear moderation reason (at least 5 characters).' });
      return;
    }

    let targetTitle = targetId;
    if (targetType === 'blog') {
      const blog = db.blogs.find((b) => b.id === targetId);
      if (!blog) {
        res.status(404).json({ error: 'Reported article not found.' });
        return;
      }
      targetTitle = blog.title;
    } else {
      const comment = db.comments.find((c) => c.id === targetId);
      if (!comment) {
        res.status(404).json({ error: 'Reported comment not found.' });
        return;
      }
      comment.reportCount += 1;
      targetTitle = comment.body.slice(0, 80);
    }

    const report = {
      id: createId('rep'),
      targetType: targetType as 'blog' | 'comment',
      targetId,
      targetTitle,
      reporterId: req.authUser!.id,
      reporterName: req.authUser!.name,
      reason,
      status: 'Open' as const,
      createdAt: new Date().toISOString(),
    };
    db.reports.unshift(report);
    addNotification(
      db,
      'faculty',
      'moderation',
      'Content Moderation Flag',
      `${req.authUser!.name} reported a ${targetType}: "${targetTitle}".`,
      report.id,
    );
    saveDatabase(db);
    res.status(201).json({ report });
  });

  // ── Achievements ──
  app.post('/api/achievements', requireAuth, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const title = sanitizePlainText(req.body?.title, 160);
    const organization = sanitizePlainText(req.body?.organization, 120);
    const category = sanitizePlainText(req.body?.category, 40) as AchievementCategory;
    const dateLabel = sanitizePlainText(req.body?.dateLabel, 40);
    const description = sanitizePlainText(req.body?.description, 500);
    const evidenceUrl = validateHttpUrl(req.body?.evidenceUrl ?? '');

    if (title.length < 5 || organization.length < 2 || description.length < 10) {
      res.status(400).json({ error: 'Please complete title, organization, and description.' });
      return;
    }
    if (!ACHIEVEMENT_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please choose a valid achievement category.' });
      return;
    }

    const achievement: StudentAchievement = {
      id: createId('ach'),
      studentId: req.authUser!.id,
      studentName: req.authUser!.name,
      rollNo: req.authUser!.rollNo,
      category,
      title,
      organization,
      dateLabel: dateLabel || formatMonthYear(new Date()),
      description,
      evidenceUrl,
      verificationStatus: req.authUser!.role === 'faculty' ? 'Verified' : 'Pending',
      verifiedBy: req.authUser!.role === 'faculty' ? req.authUser!.name : undefined,
      createdAt: new Date().toISOString(),
    };

    db.achievements.unshift(achievement);
    if (achievement.verificationStatus === 'Pending') {
      addNotification(
        db,
        'faculty',
        'achievement',
        'Achievement Verification Needed',
        `${req.authUser!.name} (${req.authUser!.rollNo}) submitted "${title}".`,
        achievement.id,
      );
    }
    syncProfileAggregates(db);
    saveDatabase(db);
    res.status(201).json({ achievement });
  });

  // ── Notifications ──
  app.get('/api/notifications', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const uid = req.authUser!.id;
    const isFaculty = req.authUser!.role === 'faculty';
    const items = db.notifications.filter(
      (n) =>
        n.recipientId === uid ||
        n.recipientId === 'all' ||
        (isFaculty && n.recipientId === 'faculty'),
    );
    res.json({ notifications: items.slice(0, 40) });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const note = db.notifications.find((n) => n.id === req.params.id);
    if (!note) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    note.read = true;
    saveDatabase(db);
    res.json({ notification: note });
  });

  app.post('/api/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const uid = req.authUser!.id;
    const isFaculty = req.authUser!.role === 'faculty';
    for (const note of db.notifications) {
      if (
        note.recipientId === uid ||
        note.recipientId === 'all' ||
        (isFaculty && note.recipientId === 'faculty')
      ) {
        note.read = true;
      }
    }
    saveDatabase(db);
    res.json({ ok: true });
  });

  // ── Faculty Admin Routes (Strictly Role-Gated) ──
  app.get('/api/faculty/dashboard', requireFaculty, (_req, res) => {
    const db = loadDatabase();
    reconcileScheduledPublications(db);
    syncProfileAggregates(db);

    const publishedBlogs = db.blogs.filter((b) => b.status === 'Published');
    const pendingBlogs = db.blogs.filter((b) => b.status === 'Pending Approval');
    const rejectedBlogs = db.blogs.filter((b) => b.status === 'Rejected');
    const totalViews = publishedBlogs.reduce((sum, b) => sum + (b.views ?? 0), 0);

    // Monthly publishing counts across recent months
    const monthBuckets = new Map<string, number>();
    for (const b of db.blogs) {
      const d = new Date(b.createdAt || Date.now());
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      monthBuckets.set(label, (monthBuckets.get(label) ?? 0) + 1);
    }

    const categoryCounts = new Map<string, number>();
    for (const b of publishedBlogs) {
      categoryCounts.set(b.category, (categoryCounts.get(b.category) ?? 0) + 1);
    }

    res.json({
      analytics: {
        totalStudents: db.profiles.filter((p) => p.role === 'student').length,
        totalPublishedBlogs: publishedBlogs.length,
        pendingApprovals: pendingBlogs.length,
        rejectedBlogs: rejectedBlogs.length,
        totalViews,
        totalComments: db.comments.length,
        openReports: db.reports.filter((r) => r.status === 'Open').length,
        monthlyStats: [...monthBuckets.entries()].map(([label, count]) => ({ label, count })),
        categoryStats: [...categoryCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([category, count]) => ({ category, count })),
      },
      blogs: db.blogs,
      students: db.profiles.filter((p) => p.role === 'student'),
      reports: db.reports,
      achievements: db.achievements,
      announcements: db.announcements,
      auditLogs: db.auditLogs.slice(0, 50),
    });
  });

  app.post('/api/faculty/blogs/:id/moderate', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const blog = db.blogs.find((b) => b.id === req.params.id);
    if (!blog) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    const action = sanitizePlainText(req.body?.action, 40);
    const note = sanitizePlainText(req.body?.note, 500);
    const statusMap: Record<string, BlogStatus> = {
      approve: 'Approved',
      publish: 'Published',
      reject: 'Rejected',
      request_changes: 'Draft',
      archive: 'Archived',
    };
    const nextStatus = statusMap[action];
    if (!nextStatus) {
      res.status(400).json({ error: 'Unsupported moderation action.' });
      return;
    }
    if ((action === 'reject' || action === 'request_changes') && note.length < 5) {
      res.status(400).json({ error: 'Please include an explanation for the student author.' });
      return;
    }

    blog.status = nextStatus;
    blog.moderationNote = note || undefined;
    if (nextStatus === 'Published') {
      blog.publishedDate = formatMonthYear(new Date());
    }
    blog.updatedAt = new Date().toISOString();

    if (blog.authorId) {
      const notifType: AppNotification['type'] =
        action === 'reject'
          ? 'rejection'
          : action === 'request_changes'
            ? 'changes_requested'
            : 'approval';
      const titleMap: Record<string, string> = {
        approve: 'Article Approved',
        publish: 'Article Published',
        reject: 'Article Rejected by Editorial Desk',
        request_changes: 'Modifications Requested',
        archive: 'Article Archived',
      };
      addNotification(
        db,
        blog.authorId,
        notifType,
        titleMap[action] || 'Editorial Update',
        note ? `"${blog.title}": ${note}` : `"${blog.title}" status is now ${nextStatus}.`,
        blog.id,
      );
    }

    addAuditLog(
      db,
      req.authUser!,
      `MODERATE_${action.toUpperCase()}`,
      'blog',
      blog.id,
      `Set "${blog.title}" to ${nextStatus}.${note ? ` Note: ${note}` : ''}`,
    );
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ blog });
  });

  app.post('/api/faculty/reports/:id/resolve', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const report = db.reports.find((r) => r.id === req.params.id);
    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    const resolution = req.body?.resolution === 'archive_target' ? 'archive_target' : 'dismiss';
    const note = sanitizePlainText(req.body?.note, 300);

    if (resolution === 'archive_target') {
      if (report.targetType === 'blog') {
        const blog = db.blogs.find((b) => b.id === report.targetId);
        if (blog) {
          blog.status = 'Archived';
          blog.moderationNote = note || 'Archived following moderation review.';
        }
      } else {
        db.comments = db.comments.filter((c) => c.id !== report.targetId);
      }
      report.status = 'Resolved';
    } else {
      report.status = 'Dismissed';
    }

    report.resolvedBy = req.authUser!.name;
    report.resolvedNote = note || (resolution === 'archive_target' ? 'Target archived.' : 'Flag dismissed.');

    addAuditLog(
      db,
      req.authUser!,
      'RESOLVE_REPORT',
      'report',
      report.id,
      `${report.status}: ${report.resolvedNote}`,
    );
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ report });
  });

  app.post('/api/faculty/achievements/:id/verify', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const achievement = db.achievements.find((a) => a.id === req.params.id);
    if (!achievement) {
      res.status(404).json({ error: 'Achievement not found.' });
      return;
    }
    const status = req.body?.status === 'Rejected' ? 'Rejected' : 'Verified';
    achievement.verificationStatus = status;
    achievement.verifiedBy = req.authUser!.name;

    addNotification(
      db,
      achievement.studentId,
      'achievement',
      status === 'Verified' ? 'Achievement Verified' : 'Achievement Not Verified',
      `Your achievement "${achievement.title}" was marked as ${status} by ${req.authUser!.name}.`,
      achievement.id,
    );
    addAuditLog(
      db,
      req.authUser!,
      'VERIFY_ACHIEVEMENT',
      'achievement',
      achievement.id,
      `Marked "${achievement.title}" as ${status}.`,
    );
    syncProfileAggregates(db);
    saveDatabase(db);
    res.json({ achievement });
  });

  app.post('/api/faculty/announcements', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const title = sanitizePlainText(req.body?.title, 180);
    const kind = sanitizePlainText(req.body?.kind || 'Announcement', 40) as AnnouncementKind;
    const dateLabel = sanitizePlainText(req.body?.dateLabel, 50);
    const eventDateISO = sanitizePlainText(req.body?.eventDateISO, 20);
    const venue = sanitizePlainText(req.body?.venue, 120);
    const registrationUrl = validateHttpUrl(req.body?.registrationUrl ?? '');
    const summary = sanitizePlainText(req.body?.summary, 500);
    const status = req.body?.status === 'Archived' ? 'Archived' : 'Upcoming';

    if (title.length < 5 || summary.length < 10) {
      res.status(400).json({ error: 'Announcement title and summary are required.' });
      return;
    }
    if (!ANNOUNCEMENT_KINDS.includes(kind)) {
      res.status(400).json({ error: 'Invalid announcement type.' });
      return;
    }

    const announcement = {
      id: createId('ann'),
      title,
      kind,
      dateLabel: dateLabel || formatMonthYear(new Date()),
      eventDateISO: eventDateISO || new Date().toISOString().slice(0, 10),
      venue: venue || 'Department of CSE, KCT',
      registrationUrl,
      summary,
      status: status as 'Upcoming' | 'Archived',
      authorName: req.authUser!.name,
      createdAt: new Date().toISOString(),
    };

    db.announcements.unshift(announcement);
    addNotification(
      db,
      'all',
      'announcement',
      `Department ${kind}: ${title}`,
      summary,
      announcement.id,
    );
    addAuditLog(db, req.authUser!, 'PUBLISH_ANNOUNCEMENT', 'announcement', announcement.id, title);
    saveDatabase(db);
    res.status(201).json({ announcement });
  });

  app.delete('/api/faculty/announcements/:id', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const idx = db.announcements.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    const [removed] = db.announcements.splice(idx, 1);
    addAuditLog(db, req.authUser!, 'DELETE_ANNOUNCEMENT', 'announcement', removed.id, removed.title);
    saveDatabase(db);
    res.json({ deletedId: removed.id });
  });

  // ── Smart Semantic Search (Gemini Interactions API + Deterministic Fallback) ──
  app.post('/api/search/semantic', writeRateLimiter, async (req, res) => {
    const query = sanitizePlainText(req.body?.query, 240);
    const category = sanitizePlainText(req.body?.category || 'All', 60);
    const db = loadDatabase();
    const published = db.blogs.filter((b) => !b.status || b.status === 'Published');
    const lexicalResults = rankArticlesLexical(published, query, category);

    if (!query || query.length < 3) {
      res.json({
        mode: 'lexical',
        results: lexicalResults,
        aiSummary: null,
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        mode: 'lexical',
        results: lexicalResults,
        aiSummary: null,
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      const catalog = published.map((b) => ({
        id: b.id,
        title: b.title,
        category: b.category,
        tags: b.tags ?? [],
        excerpt: b.excerpt,
        author: b.author,
      }));
      const prompt = [
        'You are the editorial search ranker for The Inkline (KCT Computer Science & Engineering blog).',
        `User query: "${query}"`,
        `Category filter: "${category}"`,
        `Available published articles JSON: ${JSON.stringify(catalog)}`,
        'Return strictly valid JSON with keys: "ids" (ordered array of matching article ids from most relevant to least) and "summary" (1 concise sentence explaining why these match).',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        store: false,
      });

      const textOutput = (interaction.output_text ?? '').trim();

      const jsonMatch = textOutput.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as { ids?: string[]; summary?: string };
        const byId = new Map(published.map((b) => [b.id, b]));
        const aiMatched = (parsed.ids ?? [])
          .map((id) => byId.get(id))
          .filter((b): b is Article => Boolean(b))
          .filter((b) => category === 'All' || b.category === category);

        if (aiMatched.length > 0) {
          const seen = new Set(aiMatched.map((b) => b.id));
          const merged = [
            ...aiMatched,
            ...lexicalResults.filter((b) => !seen.has(b.id)),
          ];
          res.json({
            mode: 'ai',
            results: merged,
            aiSummary: sanitizePlainText(parsed.summary, 240) || null,
          });
          return;
        }
      }
    } catch {
      // Fall back gracefully to lexical matching
    }

    res.json({
      mode: 'lexical',
      results: lexicalResults,
      aiSummary: null,
    });
  });

  // ── Newsletter ──
  app.post('/api/newsletter/subscribe', writeRateLimiter, (req, res) => {
    const email = sanitizePlainText(req.body?.email, 160).toLowerCase();
    const name = sanitizePlainText(req.body?.name || 'CSE Reader', 80);
    const frequency = req.body?.frequency === 'Instant Updates' ? 'Instant Updates' : 'Weekly Digest';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = loadDatabase();
    const existing = db.newsletterSubscribers.find((s) => s.email === email);
    if (existing) {
      existing.active = true;
      existing.name = name || existing.name;
      existing.frequency = frequency;
    } else {
      db.newsletterSubscribers.push({
        id: createId('sub'),
        email,
        name: name || 'CSE Reader',
        frequency,
        active: true,
        subscribedAt: new Date().toISOString(),
      });
    }
    saveDatabase(db);
    res.status(201).json({
      subscribed: true,
      subscriberCount: db.newsletterSubscribers.filter((s) => s.active).length,
    });
  });

  app.post('/api/newsletter/unsubscribe', writeRateLimiter, (req, res) => {
    const email = sanitizePlainText(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter the email address to unsubscribe.' });
      return;
    }
    const db = loadDatabase();
    const existing = db.newsletterSubscribers.find((s) => s.email === email);
    if (existing) {
      existing.active = false;
      saveDatabase(db);
    }
    res.json({
      unsubscribed: true,
      subscriberCount: db.newsletterSubscribers.filter((s) => s.active).length,
    });
  });

  app.post('/api/faculty/newsletter/broadcast', requireFaculty, writeRateLimiter, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const subject = sanitizePlainText(req.body?.subject, 180);
    const summary = sanitizePlainText(req.body?.summary, 500);
    const highlights = Array.isArray(req.body?.highlights)
      ? req.body.highlights.map((h: unknown) => sanitizePlainText(h, 160)).filter(Boolean).slice(0, 6)
      : [];

    if (subject.length < 5 || summary.length < 15) {
      res.status(400).json({ error: 'Digest subject and summary are required.' });
      return;
    }

    const activeCount = db.newsletterSubscribers.filter((s) => s.active).length;
    const issue = {
      id: createId('nl'),
      subject,
      summary,
      highlights:
        highlights.length > 0
          ? highlights
          : db.blogs
              .filter((b) => !b.status || b.status === 'Published')
              .slice(0, 3)
              .map((b) => b.title),
      publishedBy: req.authUser!.name,
      publishedAt: new Date().toISOString(),
      recipientCount: activeCount,
    };

    db.newsletterIssues.unshift(issue);
    addAuditLog(db, req.authUser!, 'PUBLISH_NEWSLETTER', 'newsletter', issue.id, subject);
    saveDatabase(db);
    res.status(201).json({ issue });
  });

  // ── Community Reviews (Preserved + Persisted) ──
  app.get('/api/reviews', (_req, res) => {
    const db = loadDatabase();
    res.json({
      reviews: db.reviews,
      ratingSummary: getReviewsSummaryFromStore(db),
    });
  });

  app.post('/api/reviews', writeRateLimiter, (req, res) => {
    const name = sanitizePlainText(req.body?.name, 80);
    const roll = sanitizePlainText(req.body?.roll, 20).toUpperCase();
    const rating = Number(req.body?.rating);
    const category = sanitizePlainText(req.body?.category, 60) as ReviewCategory;
    const message = sanitizePlainText(req.body?.message, 1200);

    if (name.length < 2 || !/^[A-Za-z0-9-]{3,20}$/.test(roll)) {
      res.status(400).json({ error: 'Valid name and roll number are required.' });
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      return;
    }
    if (!REVIEW_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid review category.' });
      return;
    }
    if (message.length < 8) {
      res.status(400).json({ error: 'Review message must be at least 8 characters.' });
      return;
    }

    const db = loadDatabase();
    const review = {
      id: createId('rev'),
      name,
      roll,
      rating,
      category,
      message,
      helpfulCount: 0,
      isHelpfulVoted: false,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    saveDatabase(db);

    res.status(201).json({
      review,
      ratingSummary: getReviewsSummaryFromStore(db),
    });
  });

  app.post('/api/reviews/:id/helpful', writeRateLimiter, (req, res) => {
    const db = loadDatabase();
    const target = db.reviews.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    const delta = req.body?.increment === false ? -1 : 1;
    const minBaseline = INITIAL_REVIEWS.find((r) => r.id === target.id)?.helpfulCount ?? 0;
    target.helpfulCount = Math.max(minBaseline > 0 ? 0 : 0, target.helpfulCount + delta);
    saveDatabase(db);
    res.json({ helpfulCount: target.helpfulCount });
  });

  // ── Vite Middleware / Static Production Assets ──
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Inkline Editorial server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
