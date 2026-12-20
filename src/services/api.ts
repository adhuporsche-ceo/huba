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
  ContentReport,
  DepartmentAnnouncement,
  NewsletterIssue,
  PlatformBootstrapPayload,
  RatingSummary,
  Review,
  ReviewInput,
  StudentAchievement,
  StudentProfile,
} from '../types/editorial';

let sessionTokenInMemory: string | null = null;
let viewerSessionKey = `v-${Math.random().toString(36).slice(2, 10)}`;

export const BACKEND_ENABLED = false;

export function setInMemoryAuthToken(token: string | null): void {
  sessionTokenInMemory = token;
}

export function getInMemoryAuthToken(): string | null {
  return sessionTokenInMemory;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  if (!BACKEND_ENABLED) {
    throw new Error('Backend features are paused until approved.');
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (sessionTokenInMemory) {
    headers.set('Authorization', `Bearer ${sessionTokenInMemory}`);
  }
  headers.set('X-Viewer-Id', viewerSessionKey);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchBootstrap(): Promise<PlatformBootstrapPayload> {
  return apiRequest<PlatformBootstrapPayload>('/api/bootstrap');
}

export async function registerStudent(payload: {
  name: string;
  email: string;
  rollNo: string;
  academicYear: string;
  password: string;
}): Promise<{ user: AuthUser; token: string; profile: StudentProfile }> {
  const res = await apiRequest<{ user: AuthUser; token: string; profile: StudentProfile }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  setInMemoryAuthToken(res.token);
  return res;
}

export async function loginStudent(payload: {
  identifier: string;
  password: string;
}): Promise<{ user: AuthUser; token: string }> {
  const res = await apiRequest<{ user: AuthUser; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setInMemoryAuthToken(res.token);
  return res;
}

export async function claimFacultyPasscode(payload: {
  name: string;
  passcode: string;
}): Promise<{ user: AuthUser; token: string }> {
  const res = await apiRequest<{ user: AuthUser; token: string }>('/api/auth/faculty-claim', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setInMemoryAuthToken(res.token);
  return res;
}

export async function loginFaculty(payload: {
  name: string;
  passcode: string;
}): Promise<{ user: AuthUser; token: string }> {
  const res = await apiRequest<{ user: AuthUser; token: string }>('/api/auth/faculty-login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setInMemoryAuthToken(res.token);
  return res;
}

export function updateMyProfile(payload: {
  name: string;
  academicYear: string;
  bio: string;
  avatarUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  interests: string[];
  skills: string[];
}): Promise<{ profile: StudentProfile }> {
  return apiRequest<{ profile: StudentProfile }>('/api/profile/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function fetchMyBlogs(): Promise<{ blogs: Article[] }> {
  return apiRequest<{ blogs: Article[] }>('/api/blogs/mine');
}

export interface BlogDraftPayload {
  title: string;
  category: ArticleCategory;
  excerpt: string;
  pullQuote: string;
  image?: string;
  imageCaption?: string;
  tags: string[];
  blocks: BlogBlock[];
  status: BlogStatus;
  scheduledAt?: string | null;
}

export function createBlog(payload: BlogDraftPayload): Promise<{ blog: Article }> {
  return apiRequest<{ blog: Article }>('/api/blogs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBlog(id: string, payload: Partial<BlogDraftPayload>): Promise<{ blog: Article }> {
  return apiRequest<{ blog: Article }>(`/api/blogs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBlog(id: string): Promise<{ deletedId: string }> {
  return apiRequest<{ deletedId: string }>(`/api/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function recordBlogView(id: string): Promise<{ views: number }> {
  return apiRequest<{ views: number }>(`/api/blogs/${encodeURIComponent(id)}/view`, {
    method: 'POST',
  });
}

export function toggleBlogLike(id: string): Promise<{ liked: boolean; likesCount: number }> {
  return apiRequest<{ liked: boolean; likesCount: number }>(`/api/blogs/${encodeURIComponent(id)}/like`, {
    method: 'POST',
  });
}

export function toggleBlogBookmark(
  id: string,
): Promise<{ bookmarked: boolean; bookmarksCount: number }> {
  return apiRequest<{ bookmarked: boolean; bookmarksCount: number }>(
    `/api/blogs/${encodeURIComponent(id)}/bookmark`,
    { method: 'POST' },
  );
}

export function fetchBlogComments(id: string): Promise<{ comments: BlogComment[] }> {
  return apiRequest<{ comments: BlogComment[] }>(`/api/blogs/${encodeURIComponent(id)}/comments`);
}

export function postBlogComment(
  id: string,
  payload: { body: string; parentCommentId: string | null },
): Promise<{ comment: BlogComment; commentsCount: number }> {
  return apiRequest<{ comment: BlogComment; commentsCount: number }>(
    `/api/blogs/${encodeURIComponent(id)}/comments`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function toggleFollowAuthor(
  authorId: string,
): Promise<{ following: boolean; followersCount: number }> {
  return apiRequest<{ following: boolean; followersCount: number }>(
    `/api/authors/${encodeURIComponent(authorId)}/follow`,
    { method: 'POST' },
  );
}

export function submitContentReport(payload: {
  targetType: 'blog' | 'comment';
  targetId: string;
  reason: string;
}): Promise<{ report: ContentReport }> {
  return apiRequest<{ report: ContentReport }>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitAchievement(payload: {
  title: string;
  organization: string;
  category: AchievementCategory;
  dateLabel: string;
  description: string;
  evidenceUrl: string;
}): Promise<{ achievement: StudentAchievement }> {
  return apiRequest<{ achievement: StudentAchievement }>('/api/achievements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchNotifications(): Promise<{ notifications: AppNotification[] }> {
  return apiRequest<{ notifications: AppNotification[] }>('/api/notifications');
}

export function markNotificationRead(id: string): Promise<{ notification: AppNotification }> {
  return apiRequest<{ notification: AppNotification }>(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { method: 'POST' },
  );
}

export function markAllNotificationsRead(): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' });
}

export interface FacultyDashboardData {
  analytics: {
    totalStudents: number;
    totalPublishedBlogs: number;
    pendingApprovals: number;
    rejectedBlogs: number;
    totalViews: number;
    totalComments: number;
    openReports: number;
    monthlyStats: Array<{ label: string; count: number }>;
    categoryStats: Array<{ category: string; count: number }>;
  };
  blogs: Article[];
  students: StudentProfile[];
  reports: ContentReport[];
  achievements: StudentAchievement[];
  announcements: DepartmentAnnouncement[];
  auditLogs: AuditLogEntry[];
}

export function fetchFacultyDashboard(): Promise<FacultyDashboardData> {
  return apiRequest<FacultyDashboardData>('/api/faculty/dashboard');
}

export function moderateBlog(
  id: string,
  payload: {
    action: 'approve' | 'publish' | 'reject' | 'request_changes' | 'archive';
    note?: string;
  },
): Promise<{ blog: Article }> {
  return apiRequest<{ blog: Article }>(`/api/faculty/blogs/${encodeURIComponent(id)}/moderate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function resolveReport(
  id: string,
  payload: { resolution: 'dismiss' | 'archive_target'; note?: string },
): Promise<{ report: ContentReport }> {
  return apiRequest<{ report: ContentReport }>(
    `/api/faculty/reports/${encodeURIComponent(id)}/resolve`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function verifyAchievement(
  id: string,
  status: 'Verified' | 'Rejected',
): Promise<{ achievement: StudentAchievement }> {
  return apiRequest<{ achievement: StudentAchievement }>(
    `/api/faculty/achievements/${encodeURIComponent(id)}/verify`,
    {
      method: 'POST',
      body: JSON.stringify({ status }),
    },
  );
}

export function createAnnouncement(payload: {
  title: string;
  kind: AnnouncementKind;
  dateLabel: string;
  eventDateISO: string;
  venue: string;
  registrationUrl: string;
  summary: string;
  status: 'Upcoming' | 'Archived';
}): Promise<{ announcement: DepartmentAnnouncement }> {
  return apiRequest<{ announcement: DepartmentAnnouncement }>('/api/faculty/announcements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteAnnouncement(id: string): Promise<{ deletedId: string }> {
  return apiRequest<{ deletedId: string }>(
    `/api/faculty/announcements/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export function semanticSearchArticles(payload: {
  query: string;
  category: string;
}): Promise<{ mode: 'ai' | 'lexical'; results: Article[]; aiSummary: string | null }> {
  return apiRequest<{ mode: 'ai' | 'lexical'; results: Article[]; aiSummary: string | null }>(
    '/api/search/semantic',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function subscribeNewsletter(payload: {
  email: string;
  name: string;
  frequency: 'Weekly Digest' | 'Instant Updates';
}): Promise<{ subscribed: boolean; subscriberCount: number }> {
  return apiRequest<{ subscribed: boolean; subscriberCount: number }>('/api/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function unsubscribeNewsletter(email: string): Promise<{
  unsubscribed: boolean;
  subscriberCount: number;
}> {
  return apiRequest<{ unsubscribed: boolean; subscriberCount: number }>(
    '/api/newsletter/unsubscribe',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    },
  );
}

export function broadcastNewsletterDigest(payload: {
  subject: string;
  summary: string;
  highlights: string[];
}): Promise<{ issue: NewsletterIssue }> {
  return apiRequest<{ issue: NewsletterIssue }>('/api/faculty/newsletter/broadcast', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitCommunityReview(
  payload: ReviewInput,
): Promise<{ review: Review; ratingSummary: RatingSummary }> {
  return apiRequest<{ review: Review; ratingSummary: RatingSummary }>('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function toggleReviewHelpfulServer(
  id: string,
  increment: boolean,
): Promise<{ helpfulCount: number }> {
  return apiRequest<{ helpfulCount: number }>(`/api/reviews/${encodeURIComponent(id)}/helpful`, {
    method: 'POST',
    body: JSON.stringify({ increment }),
  });
}
