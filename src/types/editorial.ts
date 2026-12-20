export type ArticleCategory =
  | 'Campus'
  | 'DAA'
  | 'Lateral Immersion'
  | 'Technology'
  | 'Perspectives'
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Cybersecurity'
  | 'Data Structures and Algorithms'
  | 'Web Development'
  | 'Cloud Computing'
  | 'Internet of Things'
  | 'Blockchain'
  | 'Data Science'
  | 'Software Engineering';

export type BlogStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Published'
  | 'Rejected'
  | 'Archived';

export type UserRole = 'student' | 'faculty';

export type EventFilterCategory =
  | 'All'
  | 'Cybersecurity'
  | 'Academic Excellence'
  | 'Algorithms'
  | 'Student Engagement'
  | 'Faculty Engagement';

export type ReviewCategory =
  | 'Event Experience'
  | 'Content Quality'
  | 'Visual Experience'
  | 'Department Content';

export interface EventImage {
  src: string;
  caption: string;
}

export interface EventSection {
  heading: string;
  body: string;
}

export interface EventReport {
  id: string;
  number: string;
  category: string;
  filterGroup: Exclude<EventFilterCategory, 'All'>;
  headingDate: string;
  eventDate: string;
  title: string;
  subtitle: string;
  speaker: string;
  designation: string;
  participants: number | null;
  audience: string;
  location: string;
  accent: string;
  symbol: string;
  tags: string[];
  description: string;
  images?: EventImage[];
  sections: EventSection[];
}

export type BlogBlockType = 'heading' | 'paragraph' | 'code' | 'image' | 'quote';

export interface BlogBlock {
  id: string;
  type: BlogBlockType;
  text: string;
  language?: string;
  caption?: string;
  url?: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface BlogVersionSnapshot {
  version: number;
  savedAt: string;
  title: string;
  summary: string;
  blocks: BlogBlock[];
}

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  tags?: string[];
  readTime: string;
  readingTimeMinutes?: number;
  publishedDate: string;
  scheduledAt?: string | null;
  status?: BlogStatus;
  author: string;
  authorId?: string;
  authorRollNo?: string;
  authorRole: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  pullQuote: string;
  paragraphs: string[];
  blocks?: BlogBlock[];
  featured?: boolean;
  trending?: boolean;
  views?: number;
  likesCount?: number;
  commentsCount?: number;
  bookmarksCount?: number;
  moderationNote?: string;
  versionHistory?: BlogVersionSnapshot[];
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  rollNo: string;
  department: string;
  academicYear: string;
  avatarUrl: string;
  interests: string[];
  skills: string[];
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  followersCount: number;
  followingIds: string[];
  totalViews: number;
  totalLikes: number;
  publishedCount: number;
  achievementsCount: number;
  role: UserRole;
  designation?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  rollNo: string;
  department: string;
  academicYear: string;
  designation?: string;
}

export interface BlogComment {
  id: string;
  blogId: string;
  parentCommentId: string | null;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorRollNo: string;
  body: string;
  createdAt: string;
  reportCount: number;
}

export interface ContentReport {
  id: string;
  targetType: 'blog' | 'comment';
  targetId: string;
  targetTitle: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
  resolvedBy?: string;
  resolvedNote?: string;
}

export type AnnouncementKind =
  | 'Announcement'
  | 'Workshop'
  | 'Hackathon'
  | 'Symposium'
  | 'Guest Lecture';

export interface DepartmentAnnouncement {
  id: string;
  title: string;
  kind: AnnouncementKind;
  dateLabel: string;
  eventDateISO: string;
  venue: string;
  registrationUrl: string;
  summary: string;
  status: 'Upcoming' | 'Archived';
  authorName: string;
  createdAt: string;
}

export type AchievementCategory =
  | 'Hackathon'
  | 'Research'
  | 'Certification'
  | 'Internship'
  | 'Project'
  | 'Competition'
  | 'Open Source';

export interface StudentAchievement {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  category: AchievementCategory;
  title: string;
  organization: string;
  dateLabel: string;
  description: string;
  evidenceUrl: string;
  verificationStatus: 'Pending' | 'Verified' | 'Rejected';
  verifiedBy?: string;
  createdAt: string;
}

export interface DeveloperRanking {
  authorId: string;
  name: string;
  rollNo: string;
  academicYear: string;
  avatarUrl: string;
  publishedCount: number;
  totalViews: number;
  totalLikes: number;
  verifiedAchievements: number;
  score: number;
  badgeTitle: string;
  topArticleTitle: string;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  type:
    | 'approval'
    | 'rejection'
    | 'changes_requested'
    | 'comment'
    | 'like'
    | 'follow'
    | 'announcement'
    | 'moderation'
    | 'achievement';
  title: string;
  message: string;
  read: boolean;
  targetId?: string;
  createdAt: string;
}

export interface NewsletterIssue {
  id: string;
  subject: string;
  summary: string;
  highlights: string[];
  publishedBy: string;
  publishedAt: string;
  recipientCount: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  roll: string;
  rating: number;
  category: ReviewCategory;
  message: string;
  helpfulCount: number;
  isHelpfulVoted?: boolean;
  createdAt: string;
}

export interface ReviewInput {
  name: string;
  roll: string;
  rating: number;
  category: string;
  message: string;
}

export interface ReviewValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ReviewInput, string>>;
}

export interface RatingSummary {
  average: string;
  count: number;
}

export interface PlatformBootstrapPayload {
  blogs: Article[];
  authors: StudentProfile[];
  announcements: DepartmentAnnouncement[];
  achievements: StudentAchievement[];
  developerRankings: DeveloperRanking[];
  newsletterIssues: NewsletterIssue[];
  newsletterSubscriberCount: number;
  trendingTopics: string[];
  reviews: Review[];
  ratingSummary: RatingSummary;
  facultyConfigured: boolean;
  userInteractions: {
    likedBlogIds: string[];
    bookmarkedBlogIds: string[];
    followingAuthorIds: string[];
  };
}
