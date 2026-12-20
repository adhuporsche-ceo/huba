import { useCallback, useEffect, useRef, useState } from 'react';
import { AchievementsSection } from './components/AchievementsSection';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { ArticlesSection } from './components/ArticlesSection';
import { AuthModal } from './components/AuthModal';
import { AuthorProfileModal } from './components/AuthorProfileModal';
import { BlogStudioModal } from './components/BlogStudioModal';
import { CampusBlogSpotlightSection } from './components/CampusBlogSpotlightSection';
import { DepartmentNewsSection } from './components/DepartmentNewsSection';
import { DeveloperOfMonthSection } from './components/DeveloperOfMonthSection';
import { EventReportModal } from './components/EventReportModal';
import { EventsSection } from './components/EventsSection';
import { FacultyDashboardView } from './components/FacultyDashboardView';
import { FeaturedStory } from './components/FeaturedStory';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { NewsletterSection } from './components/NewsletterSection';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { ReviewsSection } from './components/ReviewsSection';
import { SmartSearchModal } from './components/SmartSearchModal';
import { StudentDashboardView } from './components/StudentDashboardView';
import { EVENT_REPORTS, FEATURED_STORY, INITIAL_REVIEWS, LATEST_ARTICLES } from './data/editorialData';
import type {
  AppNotification,
  Article,
  AuthUser,
  DepartmentAnnouncement,
  DeveloperRanking,
  EventReport,
  NewsletterIssue,
  RatingSummary,
  Review,
  ReviewInput,
  StudentAchievement,
  StudentProfile,
} from './types/editorial';
import {
  calculateRatingSummary,
  createReview,
  toggleHelpfulVote,
} from './utils/reviews';
import {
  BACKEND_ENABLED,
  fetchBootstrap,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  recordBlogView,
  setInMemoryAuthToken,
  submitCommunityReview,
  toggleBlogBookmark,
  toggleBlogLike,
  toggleFollowAuthor,
  toggleReviewHelpfulServer,
} from './services/api';

const RECENTLY_VIEWED_KEY = 'inkline_recently_viewed_v1';
const SHOW_REVIEWS_SECTION = false;

function loadRecentlyViewed(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as string[]).slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [activeView, setActiveView] = useState<'editorial' | 'student-desk' | 'faculty-console'>(
    'editorial',
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [facultyConfigured, setFacultyConfigured] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  const [blogs, setBlogs] = useState<Article[]>([FEATURED_STORY, ...LATEST_ARTICLES]);
  const [authors, setAuthors] = useState<StudentProfile[]>([]);
  const [announcements, setAnnouncements] = useState<DepartmentAnnouncement[]>([]);
  const [achievements, setAchievements] = useState<StudentAchievement[]>([]);
  const [developerRankings, setDeveloperRankings] = useState<DeveloperRanking[]>([]);
  const [newsletterIssues, setNewsletterIssues] = useState<NewsletterIssue[]>([]);
  const [newsletterSubscriberCount, setNewsletterSubscriberCount] = useState(0);
  const [trendingTopics, setTrendingTopics] = useState<string[]>([
    'Systems Design',
    'Cybersecurity',
    'Artificial Intelligence',
    'Algorithms',
  ]);

  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>(() =>
    calculateRatingSummary(INITIAL_REVIEWS),
  );

  const [likedBlogIds, setLikedBlogIds] = useState<string[]>([]);
  const [bookmarkedBlogIds, setBookmarkedBlogIds] = useState<string[]>([]);
  const [followingAuthorIds, setFollowingAuthorIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => loadRecentlyViewed());
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [selectedEvent, setSelectedEvent] = useState<EventReport | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<StudentProfile | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  const reviewNameRef = useRef<HTMLInputElement>(null);

  const loadPlatformData = useCallback(async () => {
    try {
      const payload = await fetchBootstrap();
      setBlogs(payload.blogs);
      setAuthors(payload.authors);
      setAnnouncements(payload.announcements);
      setAchievements(payload.achievements);
      setDeveloperRankings(payload.developerRankings);
      setNewsletterIssues(payload.newsletterIssues);
      setNewsletterSubscriberCount(payload.newsletterSubscriberCount);
      setTrendingTopics(payload.trendingTopics);
      setReviews(payload.reviews);
      setRatingSummary(payload.ratingSummary);
      setFacultyConfigured(payload.facultyConfigured);
      setLikedBlogIds(payload.userInteractions.likedBlogIds);
      setBookmarkedBlogIds(payload.userInteractions.bookmarkedBlogIds);
      setFollowingAuthorIds(payload.userInteractions.followingAuthorIds);
      setDataVersion((v) => v + 1);
    } catch {
      // Keep optimistic initial editorial data cleanly if backend is restarting
    }
  }, []);

  const loadUserNotifications = useCallback(async (user: AuthUser | null) => {
    if (!user || !BACKEND_ENABLED) {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetchNotifications();
      setNotifications(res.notifications);
    } catch {
      setNotifications([]);
    }
  }, []);

  useEffect(() => {
    if (BACKEND_ENABLED) {
      void loadPlatformData();
    }
  }, [loadPlatformData]);

  useEffect(() => {
    loadUserNotifications(currentUser);
  }, [currentUser, loadUserNotifications]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenArticle = async (article: Article) => {
    setSelectedArticle(article);
    const nextRecent = [article.id, ...recentlyViewedIds.filter((id) => id !== article.id)].slice(
      0,
      6,
    );
    setRecentlyViewedIds(nextRecent);
    try {
      window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(nextRecent));
    } catch {
      // Ignore storage error
    }

    if (BACKEND_ENABLED && (!article.status || article.status === 'Published')) {
      try {
        const res = await recordBlogView(article.id);
        setBlogs((prev) =>
          prev.map((b) => (b.id === article.id ? { ...b, views: res.views } : b)),
        );
        setSelectedArticle((prev) =>
          prev && prev.id === article.id ? { ...prev, views: res.views } : prev,
        );
      } catch {
        // Ignore transient view error
      }
    }
  };

  const handleToggleLike = async (articleId: string) => {
    try {
      const res = await toggleBlogLike(articleId);
      setLikedBlogIds((prev) =>
        res.liked ? [...new Set([...prev, articleId])] : prev.filter((id) => id !== articleId),
      );
      setBlogs((prev) =>
        prev.map((b) => (b.id === articleId ? { ...b, likesCount: res.likesCount } : b)),
      );
      setSelectedArticle((prev) =>
        prev && prev.id === articleId ? { ...prev, likesCount: res.likesCount } : prev,
      );
    } catch {
      // Ignore
    }
  };

  const handleToggleBookmark = async (articleId: string) => {
    try {
      const res = await toggleBlogBookmark(articleId);
      setBookmarkedBlogIds((prev) =>
        res.bookmarked ? [...new Set([...prev, articleId])] : prev.filter((id) => id !== articleId),
      );
    } catch {
      // Ignore
    }
  };

  const handleToggleFollow = async (authorId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await toggleFollowAuthor(authorId);
      setFollowingAuthorIds((prev) =>
        res.following ? [...new Set([...prev, authorId])] : prev.filter((id) => id !== authorId),
      );
      setAuthors((prev) =>
        prev.map((a) => (a.id === authorId ? { ...a, followersCount: res.followersCount } : a)),
      );
      setSelectedAuthor((prev) =>
        prev && prev.id === authorId ? { ...prev, followersCount: res.followersCount } : prev,
      );
    } catch {
      // Ignore
    }
  };

  const handleAddReview = async (input: ReviewInput) => {
    try {
      const res = await submitCommunityReview(input);
      setReviews((prev) => [res.review, ...prev]);
      setRatingSummary(res.ratingSummary);
    } catch {
      const fallbackReview = createReview(input);
      setReviews((prev) => {
        const next = [fallbackReview, ...prev];
        setRatingSummary(calculateRatingSummary(next));
        return next;
      });
    }
  };

  const handleToggleHelpful = async (reviewId: string) => {
    const existing = reviews.find((r) => r.id === reviewId);
    const increment = !existing?.isHelpfulVoted;
    setReviews((prev) => toggleHelpfulVote(prev, reviewId));
    try {
      const res = await toggleReviewHelpfulServer(reviewId, increment);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: res.helpfulCount } : r)),
      );
    } catch {
      // Keep local optimistic vote
    }
  };

  const handleWriteReviewClick = () => {
    window.setTimeout(() => {
      const reviewsEl = document.getElementById('reviews');
      reviewsEl?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        reviewNameRef.current?.focus();
      }, 300);
    }, 50);
  };

  const handleAuthenticated = async (user: AuthUser, newProfile?: StudentProfile) => {
    setCurrentUser(user);
    if (newProfile) {
      setAuthors((prev) => [...prev, newProfile]);
    }
    await loadPlatformData();
    if (user.role === 'faculty') {
      setActiveView('faculty-console');
    } else {
      setActiveView('student-desk');
    }
  };

  const handleSignOut = () => {
    setInMemoryAuthToken(null);
    setCurrentUser(null);
    setLikedBlogIds([]);
    setBookmarkedBlogIds([]);
    setFollowingAuthorIds([]);
    setNotifications([]);
    setActiveView('editorial');
  };

  const featuredArticle =
    blogs.find((b) => b.id === FEATURED_STORY.id || b.featured) ?? blogs[0] ?? FEATURED_STORY;
  const latestSectionArticles = blogs.filter((b) => b.id !== featuredArticle.id);
  const currentStudentProfile = currentUser
    ? authors.find((a) => a.id === currentUser.id) ?? null
    : null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#FFFEFA]/80 text-[#171717]">
      <Header
        currentUser={currentUser}
        activeView={activeView}
        backendEnabled={BACKEND_ENABLED}
        showReviews={SHOW_REVIEWS_SECTION}
        unreadNotifications={unreadCount}
        onSelectView={setActiveView}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
        onOpenStudio={() => {
          setEditingArticle(null);
          setStudioOpen(true);
        }}
        onWriteReviewClick={handleWriteReviewClick}
      />

      <main>
        {activeView === 'student-desk' && currentUser?.role === 'student' ? (
          <StudentDashboardView
            currentUser={currentUser}
            profile={currentStudentProfile}
            allArticles={blogs}
            bookmarkedBlogIds={bookmarkedBlogIds}
            recentlyViewedIds={recentlyViewedIds}
            achievements={achievements}
            refreshVersion={dataVersion}
            onBackToEditorial={() => setActiveView('editorial')}
            onOpenStudio={(art) => {
              setEditingArticle(art);
              setStudioOpen(true);
            }}
            onOpenArticle={handleOpenArticle}
            onProfileUpdated={(updated) => {
              setAuthors((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
              loadPlatformData();
            }}
            onDataChanged={loadPlatformData}
          />
        ) : activeView === 'faculty-console' && currentUser?.role === 'faculty' ? (
          <FacultyDashboardView
            currentUser={currentUser}
            onBackToEditorial={() => setActiveView('editorial')}
            onOpenArticlePreview={handleOpenArticle}
            onDataChanged={() => {
              loadPlatformData();
              loadUserNotifications(currentUser);
            }}
          />
        ) : (
          <>
            <HeroSection
              publishedCount={blogs.length}
              eventsCount={EVENT_REPORTS.length}
              honorsCount={achievements.length}
              averageRating={ratingSummary.average}
            />
            <CampusBlogSpotlightSection
              articles={[featuredArticle, ...latestSectionArticles]}
              onReadArticle={handleOpenArticle}
            />
            <EventsSection events={EVENT_REPORTS} onSelectEvent={setSelectedEvent} />
            <FeaturedStory
              article={featuredArticle}
              authors={authors}
              onReadArticle={handleOpenArticle}
              onOpenAuthor={setSelectedAuthor}
            />
            <ArticlesSection
              articles={latestSectionArticles}
              authors={authors}
              onReadArticle={handleOpenArticle}
              onOpenAuthor={setSelectedAuthor}
            />
            {BACKEND_ENABLED && <DepartmentNewsSection announcements={announcements} />}
            <DeveloperOfMonthSection
              rankings={developerRankings}
              authors={authors}
              articles={blogs}
              onOpenAuthor={setSelectedAuthor}
              onSelectArticle={handleOpenArticle}
            />
            {BACKEND_ENABLED && (
              <AchievementsSection
                achievements={achievements}
                currentUser={currentUser}
                onAchievementAdded={(ach) => {
                  setAchievements((prev) => [ach, ...prev]);
                  loadPlatformData();
                }}
                onRequireAuth={() => setAuthModalOpen(true)}
              />
            )}
            {BACKEND_ENABLED && (
              <NewsletterSection
                issues={newsletterIssues}
                subscriberCount={newsletterSubscriberCount}
                onSubscriberCountChange={setNewsletterSubscriberCount}
              />
            )}
            {SHOW_REVIEWS_SECTION && (
              <ReviewsSection
                reviews={reviews}
                ratingSummary={ratingSummary}
                onAddReview={handleAddReview}
                onToggleHelpful={handleToggleHelpful}
                nameInputRef={reviewNameRef}
              />
            )}
          </>
        )}
      </main>

      <Footer showReviews={SHOW_REVIEWS_SECTION} backendEnabled={BACKEND_ENABLED} />

      <EventReportModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />

      <ArticleReaderModal
        article={selectedArticle}
        allArticles={blogs}
        authors={authors}
        currentUser={currentUser}
        isLiked={Boolean(selectedArticle && likedBlogIds.includes(selectedArticle.id))}
        isBookmarked={Boolean(selectedArticle && bookmarkedBlogIds.includes(selectedArticle.id))}
        followingAuthorIds={followingAuthorIds}
        backendEnabled={BACKEND_ENABLED}
        onClose={() => setSelectedArticle(null)}
        onSelectArticle={handleOpenArticle}
        onToggleLike={handleToggleLike}
        onToggleBookmark={handleToggleBookmark}
        onToggleFollow={handleToggleFollow}
        onOpenAuthor={setSelectedAuthor}
        onRequireAuth={() => setAuthModalOpen(true)}
      />

      <AuthorProfileModal
        author={selectedAuthor}
        articles={blogs}
        achievements={achievements}
        currentUser={currentUser}
        isFollowing={Boolean(selectedAuthor && followingAuthorIds.includes(selectedAuthor.id))}
        onToggleFollow={handleToggleFollow}
        onSelectArticle={handleOpenArticle}
        onClose={() => setSelectedAuthor(null)}
      />

      <SmartSearchModal
        isOpen={searchModalOpen}
        articles={blogs}
        trendingTopics={trendingTopics}
        backendEnabled={BACKEND_ENABLED}
        onClose={() => setSearchModalOpen(false)}
        onSelectArticle={handleOpenArticle}
      />

      <AuthModal
        isOpen={authModalOpen}
        facultyConfigured={facultyConfigured}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onFacultyConfiguredChange={setFacultyConfigured}
      />

      <BlogStudioModal
        isOpen={studioOpen}
        editingArticle={editingArticle}
        currentUser={currentUser}
        onClose={() => {
          setStudioOpen(false);
          setEditingArticle(null);
        }}
        onSaved={() => {
          loadPlatformData();
          loadUserNotifications(currentUser);
        }}
      />

      <NotificationsDrawer
        isOpen={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={async (id) => {
          await markNotificationRead(id).catch(() => null);
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
          );
        }}
        onMarkAllRead={async () => {
          await markAllNotificationsRead().catch(() => null);
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }}
      />
    </div>
  );
}

export default App;
