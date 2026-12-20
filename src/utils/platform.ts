import type {
  Article,
  ArticleCategory,
  BlogBlock,
  BlogStatus,
  DeveloperRanking,
  StudentAchievement,
  StudentProfile,
} from '../types/editorial';

export const ALL_BLOG_CATEGORIES: ArticleCategory[] = [
  'Campus',
  'Lateral Immersion',
  'Technology',
  'Perspectives',
  'Artificial Intelligence',
  'Machine Learning',
  'Cybersecurity',
  'Data Structures and Algorithms',
  'Web Development',
  'Cloud Computing',
  'Internet of Things',
  'Blockchain',
  'Data Science',
  'Software Engineering',
];

export const DEFAULT_THUMBNAILS: Record<string, string> = {
  Campus: '/src/assets/images/featured_campus_story_1797523463735.jpg',
  Technology: '/src/assets/images/article_tech_world_1797523466975.jpg',
  Perspectives: '/src/assets/images/article_perspectives_1797523466981.jpg',
  'Artificial Intelligence': '/src/assets/images/event_cyber_ai_1797523467777.jpg',
  'Machine Learning': '/src/assets/images/event_cyber_ai_1797523467777.jpg',
  Cybersecurity: '/src/assets/images/event_wireless_lab_1797523468020.jpg',
  'Data Structures and Algorithms': '/src/assets/images/article_tech_world_1797523466975.jpg',
  'Web Development': '/src/assets/images/article_campus_life_1797523465714.jpg',
  'Cloud Computing': '/src/assets/images/article_tech_world_1797523466975.jpg',
  'Internet of Things': '/src/assets/images/event_wireless_lab_1797523468020.jpg',
  Blockchain: '/src/assets/images/article_tech_world_1797523466975.jpg',
  'Data Science': '/src/assets/images/article_tech_world_1797523466975.jpg',
  'Software Engineering': '/src/assets/images/article_campus_life_1797523465714.jpg',
};

export function getThumbnailForCategory(category: ArticleCategory, customImage?: string): string {
  const safeCustom = sanitizeMediaUrl(customImage ?? '');
  if (safeCustom) return safeCustom;
  return DEFAULT_THUMBNAILS[category] ?? '/src/assets/images/article_tech_world_1797523466975.jpg';
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeMediaUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

export function calculateReadingTimeMinutes(
  title: string,
  blocks: BlogBlock[],
  paragraphs?: string[],
): number {
  const blockWords = blocks
    .map((b) => `${b.text} ${b.caption ?? ''}`)
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const fallbackWords = (paragraphs ?? [])
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const titleWords = title.trim().split(/\s+/).filter(Boolean).length;
  const totalWords = titleWords + Math.max(blockWords, fallbackWords);
  return Math.max(1, Math.ceil(totalWords / 180));
}

export interface TocItem {
  id: string;
  text: string;
}

export function extractTableOfContents(article: Article): TocItem[] {
  if (article.blocks && article.blocks.length > 0) {
    return article.blocks
      .filter((block) => block.type === 'heading' && block.text.trim().length > 0)
      .map((block, index) => ({
        id: `section-${block.id || index}`,
        text: block.text.trim(),
      }));
  }
  return [
    { id: 'article-overview', text: 'Overview' },
    { id: 'article-reflection', text: 'Editorial Reflection' },
  ];
}

export function rankArticlesLexical(
  articles: Article[],
  queryText: string,
  categoryFilter?: string,
): Article[] {
  const normalized = queryText.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter((t) => t.length >= 2);

  return articles
    .filter((article) => {
      if (categoryFilter && categoryFilter !== 'All' && article.category !== categoryFilter) {
        return false;
      }
      if (!normalized) return true;
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        article.author,
        article.authorRollNo ?? '',
        ...(article.tags ?? []),
        ...article.paragraphs,
        ...(article.blocks ?? []).map((b) => b.text),
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(normalized)) return true;
      return tokens.some((token) => haystack.includes(token));
    })
    .map((article) => {
      if (!normalized) return { article, score: article.views ?? 0 };
      let score = 0;
      const titleLower = article.title.toLowerCase();
      const authorLower = article.author.toLowerCase();
      const tagsLower = (article.tags ?? []).map((t) => t.toLowerCase());
      const categoryLower = article.category.toLowerCase();

      if (titleLower.includes(normalized)) score += 25;
      if (authorLower.includes(normalized)) score += 15;
      if (categoryLower.includes(normalized)) score += 14;
      if (tagsLower.some((tag) => tag.includes(normalized))) score += 12;

      for (const token of tokens) {
        if (titleLower.includes(token)) score += 8;
        if (tagsLower.some((tag) => tag.includes(token))) score += 5;
        if (article.excerpt.toLowerCase().includes(token)) score += 4;
        if (authorLower.includes(token)) score += 4;
      }
      return { article, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((item) => item.article);
}

export function getRelatedArticles(
  current: Article,
  allArticles: Article[],
  limitCount = 3,
): Article[] {
  const currentTags = new Set((current.tags ?? []).map((t) => t.toLowerCase()));
  return allArticles
    .filter((candidate) => candidate.id !== current.id && (!candidate.status || candidate.status === 'Published'))
    .map((candidate) => {
      let score = 0;
      if (candidate.category === current.category) score += 10;
      for (const tag of candidate.tags ?? []) {
        if (currentTags.has(tag.toLowerCase())) score += 5;
      }
      if (candidate.authorId && candidate.authorId === current.authorId) score += 3;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || (b.candidate.views ?? 0) - (a.candidate.views ?? 0))
    .slice(0, limitCount)
    .map((entry) => entry.candidate);
}

export function computeDeveloperLeaderboard(
  authors: StudentProfile[],
  blogs: Article[],
  achievements: StudentAchievement[],
): DeveloperRanking[] {
  const publishedBlogs = blogs.filter((b) => !b.status || b.status === 'Published');
  return authors
    .filter((author) => author.role === 'student')
    .map((author) => {
      const authorBlogs = publishedBlogs.filter(
        (b) => b.authorId === author.id || b.author === author.name,
      );
      const totalViews = authorBlogs.reduce((sum, b) => sum + (b.views ?? 0), 0);
      const totalLikes = authorBlogs.reduce((sum, b) => sum + (b.likesCount ?? 0), 0);
      const verifiedAchievements = achievements.filter(
        (ach) =>
          (ach.studentId === author.id || ach.rollNo === author.rollNo) &&
          ach.verificationStatus === 'Verified',
      ).length;

      // Transparent anti-manipulation weighted score:
      // Consistency (15 pts/article) + Unique Likes (4 pts) + Verified Achievements (12 pts) + Capped Views (0.15 pts)
      const score = Math.round(
        authorBlogs.length * 15 +
          totalLikes * 4 +
          verifiedAchievements * 12 +
          Math.min(totalViews, 2000) * 0.15,
      );

      const topArticle = [...authorBlogs].sort(
        (a, b) => (b.likesCount ?? 0) * 3 + (b.views ?? 0) - ((a.likesCount ?? 0) * 3 + (a.views ?? 0)),
      )[0];

      return {
        authorId: author.id,
        name: author.name,
        rollNo: author.rollNo,
        academicYear: author.academicYear,
        avatarUrl: author.avatarUrl,
        publishedCount: authorBlogs.length,
        totalViews,
        totalLikes,
        verifiedAchievements,
        score,
        badgeTitle:
          score >= 120
            ? 'Lead Technical Contributor'
            : score >= 75
              ? 'Consistent CSE Author'
              : 'Rising Campus Writer',
        topArticleTitle: topArticle?.title ?? 'Departmental Contributor',
      };
    })
    .sort((a, b) => b.score - a.score || b.totalLikes - a.totalLikes);
}

export function canTransitionBlogStatus(
  fromStatus: BlogStatus,
  toStatus: BlogStatus,
  role: 'student' | 'faculty',
): boolean {
  if (fromStatus === toStatus) return true;
  if (role === 'student') {
    const allowedFromStudent: Record<BlogStatus, BlogStatus[]> = {
      Draft: ['Pending Approval'],
      'Pending Approval': ['Draft'],
      Rejected: ['Draft', 'Pending Approval'],
      Approved: [],
      Published: [],
      Archived: [],
    };
    return allowedFromStudent[fromStatus]?.includes(toStatus) ?? false;
  }
  // Faculty moderation can approve, publish, request modifications (Rejected/Draft), or archive
  const allowedFromFaculty: Record<BlogStatus, BlogStatus[]> = {
    Draft: ['Pending Approval', 'Published', 'Archived'],
    'Pending Approval': ['Approved', 'Published', 'Rejected', 'Archived'],
    Approved: ['Published', 'Rejected', 'Archived'],
    Published: ['Archived', 'Draft'],
    Rejected: ['Pending Approval', 'Approved', 'Published', 'Archived'],
    Archived: ['Draft', 'Published'],
  };
  return allowedFromFaculty[fromStatus]?.includes(toStatus) ?? false;
}
