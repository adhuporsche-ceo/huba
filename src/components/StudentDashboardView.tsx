import { ArrowLeft, Bookmark, Clock, Edit3, Plus, Send, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Article, AuthUser, StudentAchievement, StudentProfile } from '../types/editorial';
import { deleteBlog, fetchMyBlogs, updateBlog, updateMyProfile } from '../services/api';

interface StudentDashboardViewProps {
  currentUser: AuthUser;
  profile: StudentProfile | null;
  allArticles: Article[];
  bookmarkedBlogIds: string[];
  recentlyViewedIds: string[];
  achievements: StudentAchievement[];
  refreshVersion?: number;
  onBackToEditorial: () => void;
  onOpenStudio: (article: Article | null) => void;
  onOpenArticle: (article: Article) => void;
  onProfileUpdated: (profile: StudentProfile) => void;
  onDataChanged: () => void;
}

const STATUS_STYLE: Record<string, string> = {
  Draft: 'text-[#525252] border-[#D8D3C8]',
  'Pending Approval': 'text-[#B45309] border-[#B45309]/40',
  Approved: 'text-[#0E7490] border-[#0E7490]/40',
  Published: 'text-[#4D5E3C] border-[#4D5E3C]/40',
  Rejected: 'text-[#991B1B] border-[#991B1B]/40',
  Archived: 'text-[#666666] border-[#C9C3B8]',
};

export function StudentDashboardView({
  currentUser,
  profile,
  allArticles,
  bookmarkedBlogIds,
  recentlyViewedIds,
  achievements,
  refreshVersion = 0,
  onBackToEditorial,
  onOpenStudio,
  onOpenArticle,
  onProfileUpdated,
  onDataChanged,
}: StudentDashboardViewProps) {
  const [tab, setTab] = useState<'articles' | 'bookmarks' | 'profile'>('articles');
  const [myBlogs, setMyBlogs] = useState<Article[]>([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');

  // Profile editor fields
  const [name, setName] = useState(profile?.name ?? currentUser.name);
  const [academicYear, setAcademicYear] = useState(
    profile?.academicYear ?? currentUser.academicYear,
  );
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl ?? '');
  const [skillsText, setSkillsText] = useState((profile?.skills ?? []).join(', '));
  const [interestsText, setInterestsText] = useState((profile?.interests ?? []).join(', '));
  const [savingProfile, setSavingProfile] = useState(false);

  const loadMine = async () => {
    setLoadingBlogs(true);
    try {
      const res = await fetchMyBlogs();
      setMyBlogs(res.blogs);
    } catch {
      setMyBlogs([]);
    } finally {
      setLoadingBlogs(false);
    }
  };

  useEffect(() => {
    loadMine();
  }, [refreshVersion]);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setAcademicYear(profile.academicYear);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setGithubUrl(profile.githubUrl);
    setLinkedinUrl(profile.linkedinUrl);
    setSkillsText(profile.skills.join(', '));
    setInterestsText(profile.interests.join(', '));
  }, [profile]);

  const bookmarkedArticles = allArticles.filter((a) => bookmarkedBlogIds.includes(a.id));
  const recentArticles = recentlyViewedIds
    .map((id) => allArticles.find((a) => a.id === id))
    .filter((a): a is Article => Boolean(a));
  const myAchievements = achievements.filter(
    (a) => a.studentId === currentUser.id || a.rollNo === currentUser.rollNo,
  );

  const handleSubmitForApproval = async (blog: Article) => {
    setActionMessage('');
    try {
      await updateBlog(blog.id, { status: 'Pending Approval' });
      await loadMine();
      onDataChanged();
      setActionMessage(`"${blog.title}" submitted for faculty review.`);
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Unable to submit article.');
    }
  };

  const handleDelete = async (id: string) => {
    setActionMessage('');
    try {
      await deleteBlog(id);
      setConfirmDeleteId(null);
      await loadMine();
      onDataChanged();
      setActionMessage('Article deleted.');
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Unable to delete article.');
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setActionMessage('');
    try {
      const res = await updateMyProfile({
        name,
        academicYear,
        bio,
        avatarUrl,
        githubUrl,
        linkedinUrl,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interests: interestsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onProfileUpdated(res.profile);
      setActionMessage('Author profile updated.');
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const maxViews = Math.max(1, ...myBlogs.map((b) => b.views ?? 0));

  return (
    <section
      aria-labelledby="student-desk-title"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <button
            type="button"
            onClick={onBackToEditorial}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Editorial</span>
          </button>
          <h1
            id="student-desk-title"
            className="mt-2 font-serif text-3xl font-normal text-[#171717]"
          >
            Student Author Desk — {currentUser.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#666666]">
            {currentUser.rollNo} · {currentUser.academicYear} · {currentUser.department}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenStudio(null)}
          className="inline-flex min-h-[44px] items-center gap-2 border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Article</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">My Articles</span>
          <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums text-[#171717]">
            {myBlogs.length}
          </strong>
        </div>
        <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Total Views</span>
          <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums text-[#171717]">
            {myBlogs.reduce((s, b) => s + (b.views ?? 0), 0)}
          </strong>
        </div>
        <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Total Likes</span>
          <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums text-[#171717]">
            {myBlogs.reduce((s, b) => s + (b.likesCount ?? 0), 0)}
          </strong>
        </div>
        <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">Followers</span>
          <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums text-[#171717]">
            {profile?.followersCount ?? 0}
          </strong>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E8E5DF] pb-4">
        {(
          [
            { id: 'articles', label: 'My Blogs & Performance' },
            { id: 'bookmarks', label: `Saved & Reading (${bookmarkedArticles.length})` },
            { id: 'profile', label: 'Author Profile & Honors' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] border px-4 py-2 text-xs font-medium transition-colors ${
              tab === item.id
                ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionMessage && (
        <p role="status" className="mt-4 border border-[#E8E5DF] bg-[#FBF9F5] px-4 py-2.5 text-xs text-[#171717]">
          {actionMessage}
        </p>
      )}

      {tab === 'articles' && (
        <div className="mt-6 space-y-6">
          {loadingBlogs ? (
            <p className="text-sm text-[#666666]">Loading your articles...</p>
          ) : myBlogs.length === 0 ? (
            <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-8 text-center">
              <p className="font-serif text-xl text-[#171717]">You haven&apos;t drafted an article yet.</p>
              <p className="mt-2 text-xs text-[#525252]">
                Share technical write-ups, lab findings, or project architecture notes with KCT CSE.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio(null)}
                className="mt-4 border border-[#171717] bg-[#171717] px-5 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA]"
              >
                Start Writing
              </button>
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#E8E5DF] border border-[#E8E5DF] bg-[#FFFEFA]">
                {myBlogs.map((blog) => {
                  const status = blog.status ?? 'Draft';
                  return (
                    <div
                      key={blog.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em]">
                          <span className={`border px-2 py-0.5 ${STATUS_STYLE[status] ?? ''}`}>
                            {status}
                          </span>
                          <span className="text-[#666666]">
                            {blog.category} · {blog.readTime}
                          </span>
                          {blog.scheduledAt && (
                            <span className="font-mono text-[#0E7490]">
                              Scheduled: {new Date(blog.scheduledAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-2 font-serif text-xl text-[#171717]">{blog.title}</h2>
                        <p className="mt-1 font-mono text-xs text-[#666666]">
                          {blog.views ?? 0} views · {blog.likesCount ?? 0} likes ·{' '}
                          {blog.commentsCount ?? 0} comments
                        </p>
                        {blog.moderationNote && (
                          <p className="mt-2 border border-[#E8E5DF] bg-[#FBF9F5] px-3 py-2 text-xs text-[#991B1B]">
                            Editorial note: {blog.moderationNote}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {status === 'Published' && (
                          <button
                            type="button"
                            onClick={() => onOpenArticle(blog)}
                            className="min-h-[38px] border border-[#D8D3C8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                          >
                            View
                          </button>
                        )}
                        {(status === 'Draft' || status === 'Rejected') && (
                          <button
                            type="button"
                            onClick={() => handleSubmitForApproval(blog)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#171717] bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                          >
                            <Send className="h-3 w-3" aria-hidden="true" />
                            <span>Submit</span>
                          </button>
                        )}
                        {(status === 'Draft' || status === 'Pending Approval' || status === 'Rejected') && (
                          <button
                            type="button"
                            onClick={() => onOpenStudio(blog)}
                            className="inline-flex min-h-[38px] items-center gap-1 border border-[#D8D3C8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                          >
                            <Edit3 className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}
                        {confirmDeleteId === blog.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(blog.id)}
                              className="min-h-[38px] border border-[#991B1B] bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[38px] border border-[#D8D3C8] px-2.5 py-1.5 text-xs text-[#525252]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(blog.id)}
                            aria-label={`Delete ${blog.title}`}
                            className="inline-flex min-h-[38px] items-center gap-1 border border-[#E8E5DF] px-3 py-1.5 text-xs text-[#666666] hover:border-[#991B1B] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean SVG Performance Chart */}
              <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                  Article Reach (Views per Publication)
                </p>
                <div className="mt-4 space-y-2.5">
                  {myBlogs.slice(0, 5).map((b) => {
                    const widthPct = Math.max(4, Math.round(((b.views ?? 0) / maxViews) * 100));
                    return (
                      <div key={b.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                        <span className="col-span-5 truncate text-[#171717]">{b.title}</span>
                        <div className="col-span-5 h-3 bg-[#E8E5DF]">
                          <div className="h-full bg-[#171717]" style={{ width: `${widthPct}%` }} />
                        </div>
                        <span className="col-span-2 text-right font-mono text-[#525252]">
                          {b.views ?? 0}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'bookmarks' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="border border-[#E8E5DF] bg-[#FFFEFA] p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl text-[#171717]">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span>Bookmarked Articles</span>
            </h2>
            <div className="mt-4 divide-y divide-[#E8E5DF]">
              {bookmarkedArticles.length === 0 ? (
                <p className="py-4 text-xs text-[#666666]">
                  Bookmark any technical article in the reader to save it here.
                </p>
              ) : (
                bookmarkedArticles.map((art) => (
                  <div key={art.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-serif text-base text-[#171717]">{art.title}</p>
                      <p className="text-xs text-[#666666]">
                        {art.category} · {art.author}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art)}
                      className="border-b border-[#171717] text-xs font-medium text-[#171717]"
                    >
                      Read
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border border-[#E8E5DF] bg-[#FFFEFA] p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl text-[#171717]">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Continue Reading</span>
            </h2>
            <div className="mt-4 divide-y divide-[#E8E5DF]">
              {recentArticles.length === 0 ? (
                <p className="py-4 text-xs text-[#666666]">No recently viewed articles yet.</p>
              ) : (
                recentArticles.map((art) => (
                  <div key={art.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-serif text-base text-[#171717]">{art.title}</p>
                      <p className="text-xs text-[#666666]">
                        {art.category} · {art.readTime}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art)}
                      className="border-b border-[#171717] text-xs font-medium text-[#171717]"
                    >
                      Resume
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 border border-[#E8E5DF] bg-[#FBF9F5] p-6 lg:col-span-7"
          >
            <h2 className="font-serif text-2xl font-normal text-[#171717]">Edit Author Profile</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  Academic Year
                </label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                Short Biography
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D3C8] bg-[#FFFEFA] p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  Technical Interests
                </label>
                <input
                  type="text"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                Profile Image URL (Optional)
              </label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="min-h-[44px] border border-[#171717] bg-[#171717] px-6 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717]"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <div className="border border-[#E8E5DF] bg-[#FFFEFA] p-6 lg:col-span-5">
            <h2 className="font-serif text-xl font-normal text-[#171717]">My Achievement Records</h2>
            <div className="mt-4 divide-y divide-[#E8E5DF]">
              {myAchievements.length === 0 ? (
                <p className="py-4 text-xs text-[#666666]">
                  Submit your hackathons, papers, or certifications in the Achievement Showcase section.
                </p>
              ) : (
                myAchievements.map((ach) => (
                  <div key={ach.id} className="py-3">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                      {ach.category} ·{' '}
                      <span
                        className={
                          ach.verificationStatus === 'Verified'
                            ? 'text-[#4D5E3C]'
                            : ach.verificationStatus === 'Rejected'
                              ? 'text-[#991B1B]'
                              : 'text-[#B45309]'
                        }
                      >
                        {ach.verificationStatus}
                      </span>
                    </p>
                    <p className="mt-1 font-serif text-base text-[#171717]">{ach.title}</p>
                    <p className="text-xs text-[#525252]">{ach.organization}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
