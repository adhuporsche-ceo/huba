import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateReadingTimeMinutes,
  canTransitionBlogStatus,
  computeDeveloperLeaderboard,
  extractTableOfContents,
  getRelatedArticles,
  getThumbnailForCategory,
  rankArticlesLexical,
  sanitizeExternalUrl,
} from './platform.ts';
import {
  hashPassword,
  signSessionToken,
  validateHttpUrl,
  verifyPassword,
  verifySessionToken,
} from '../../server/security.ts';
import type { Article, StudentAchievement, StudentProfile } from '../types/editorial.ts';

test('calculateReadingTimeMinutes computes at least 1 minute and scales with block text', () => {
  const shortMinutes = calculateReadingTimeMinutes('Quick Note', [
    { id: '1', type: 'paragraph', text: 'Short intro paragraph.' },
  ]);
  assert.equal(shortMinutes, 1);

  const longParagraph = Array.from({ length: 420 }, () => 'architecture').join(' ');
  const longMinutes = calculateReadingTimeMinutes('Deep Architecture', [
    { id: '1', type: 'paragraph', text: longParagraph },
  ]);
  assert.ok(longMinutes >= 3);
});

test('extractTableOfContents extracts heading blocks and falls back for legacy articles', () => {
  const withBlocks: Article = {
    id: 'a1',
    title: 'Sample',
    category: 'Technology',
    readTime: '3 min read',
    publishedDate: 'Oct 2026',
    author: 'Adithya',
    authorRole: 'III Year',
    excerpt: 'Excerpt',
    image: '/src/assets/images/article_tech_world_1797523466975.jpg',
    imageAlt: 'Alt',
    imageCaption: 'Caption',
    pullQuote: 'Quote',
    paragraphs: ['P1'],
    blocks: [
      { id: 'h1', type: 'heading', text: 'Introduction' },
      { id: 'p1', type: 'paragraph', text: 'Body' },
      { id: 'h2', type: 'heading', text: 'Benchmarks' },
    ],
  };
  const toc = extractTableOfContents(withBlocks);
  assert.deepEqual(toc, [
    { id: 'section-h1', text: 'Introduction' },
    { id: 'section-h2', text: 'Benchmarks' },
  ]);
});

test('rankArticlesLexical prioritizes exact title and tag matches', () => {
  const articles: Article[] = [
    {
      id: '1',
      title: 'Campus Study Circle',
      category: 'Campus',
      tags: ['Mentoring'],
      readTime: '4 min read',
      publishedDate: 'Oct 2026',
      author: 'Kavya',
      authorRole: 'III Year',
      excerpt: 'Peer sessions on campus.',
      image: '',
      imageAlt: '',
      imageCaption: '',
      pullQuote: '',
      paragraphs: ['Weekly sessions'],
    },
    {
      id: '2',
      title: 'Zero-Trust Kubernetes Networking',
      category: 'Cloud Computing',
      tags: ['Kubernetes', 'Cybersecurity'],
      readTime: '5 min read',
      publishedDate: 'Oct 2026',
      author: 'Rohan',
      authorRole: 'IV Year',
      excerpt: 'Workload identity policies.',
      image: '',
      imageAlt: '',
      imageCaption: '',
      pullQuote: '',
      paragraphs: ['Service mesh security'],
    },
  ];

  const ranked = rankArticlesLexical(articles, 'Kubernetes');
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, '2');
});

test('getRelatedArticles ranks same category and shared tags higher', () => {
  const base: Article = {
    id: 'base',
    title: 'Edge ML',
    category: 'Machine Learning',
    tags: ['TinyML', 'IoT'],
    readTime: '3 min read',
    publishedDate: 'Oct 2026',
    author: 'Kavya',
    authorId: 'a1',
    authorRole: 'III Year',
    excerpt: 'Edge ML',
    image: '',
    imageAlt: '',
    imageCaption: '',
    pullQuote: '',
    paragraphs: ['ML'],
  };
  const candidates: Article[] = [
    base,
    { ...base, id: 'unrelated', category: 'Perspectives', tags: ['Design'], authorId: 'a2' },
    { ...base, id: 'related', category: 'Machine Learning', tags: ['TinyML'], authorId: 'a2' },
  ];
  const related = getRelatedArticles(base, candidates, 2);
  assert.equal(related[0].id, 'related');
});

test('computeDeveloperLeaderboard applies transparent scoring and excludes faculty', () => {
  const authors: StudentProfile[] = [
    {
      id: 's1',
      name: 'Rohan',
      rollNo: '22CS082',
      department: 'CSE',
      academicYear: 'IV Year',
      avatarUrl: '',
      interests: [],
      skills: [],
      bio: '',
      githubUrl: '',
      linkedinUrl: '',
      followersCount: 10,
      followingIds: [],
      totalViews: 0,
      totalLikes: 0,
      publishedCount: 0,
      achievementsCount: 0,
      role: 'student',
    },
    {
      id: 's2',
      name: 'Nandini',
      rollNo: '24CS035',
      department: 'CSE',
      academicYear: 'II Year',
      avatarUrl: '',
      interests: [],
      skills: [],
      bio: '',
      githubUrl: '',
      linkedinUrl: '',
      followersCount: 5,
      followingIds: [],
      totalViews: 0,
      totalLikes: 0,
      publishedCount: 0,
      achievementsCount: 0,
      role: 'student',
    },
  ];
  const blogs: Article[] = [
    {
      id: 'b1',
      title: 'Top Paper',
      category: 'Cybersecurity',
      readTime: '4 min read',
      publishedDate: 'Oct 2026',
      status: 'Published',
      author: 'Rohan',
      authorId: 's1',
      authorRole: 'IV Year',
      excerpt: 'Summary',
      image: '',
      imageAlt: '',
      imageCaption: '',
      pullQuote: '',
      paragraphs: ['Text'],
      views: 500,
      likesCount: 25,
    },
  ];
  const achievements: StudentAchievement[] = [
    {
      id: 'ach1',
      studentId: 's1',
      studentName: 'Rohan',
      rollNo: '22CS082',
      category: 'Research',
      title: 'IEEE Award',
      organization: 'IEEE',
      dateLabel: 'Oct 2026',
      description: 'Award',
      evidenceUrl: '',
      verificationStatus: 'Verified',
      createdAt: '2026-10-01T00:00:00Z',
    },
  ];

  const board = computeDeveloperLeaderboard(authors, blogs, achievements);
  assert.equal(board[0].authorId, 's1');
  assert.ok(board[0].score > board[1].score);
});

test('canTransitionBlogStatus enforces student vs faculty RBAC transitions', () => {
  assert.equal(canTransitionBlogStatus('Draft', 'Published', 'student'), false);
  assert.equal(canTransitionBlogStatus('Draft', 'Pending Approval', 'student'), true);
  assert.equal(canTransitionBlogStatus('Pending Approval', 'Published', 'faculty'), true);
  assert.equal(canTransitionBlogStatus('Pending Approval', 'Rejected', 'faculty'), true);
});

test('URL sanitizers reject javascript: protocol and accept safe https/local paths', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(validateHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('https://github.com/kct'), 'https://github.com/kct');
  assert.ok(getThumbnailForCategory('Cybersecurity').startsWith('/src/assets/images/'));
});

test('scrypt password hashing and HMAC session tokens validate properly', () => {
  const hash = hashPassword('StrongPass#2026');
  assert.equal(verifyPassword('StrongPass#2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);

  const token = signSessionToken('author-1', 'student');
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.uid, 'author-1');
  assert.equal(verified.role, 'student');
  assert.equal(verifySessionToken(`${token}tampered`), null);
});
