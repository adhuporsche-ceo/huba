import {
  ArrowLeft,
  Check,
  Eye,
  FileCheck,
  Megaphone,
  RotateCcw,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { AnnouncementKind, Article, AuthUser } from '../types/editorial';
import {
  broadcastNewsletterDigest,
  createAnnouncement,
  deleteAnnouncement,
  fetchFacultyDashboard,
  moderateBlog,
  resolveReport,
  verifyAchievement,
  type FacultyDashboardData,
} from '../services/api';

interface FacultyDashboardViewProps {
  currentUser: AuthUser;
  onBackToEditorial: () => void;
  onOpenArticlePreview: (article: Article) => void;
  onDataChanged: () => void;
}

type FacultyTab =
  | 'overview'
  | 'moderation'
  | 'students'
  | 'reports'
  | 'achievements'
  | 'communications'
  | 'audit';

export function FacultyDashboardView({
  currentUser,
  onBackToEditorial,
  onOpenArticlePreview,
  onDataChanged,
}: FacultyDashboardViewProps) {
  const [tab, setTab] = useState<FacultyTab>('overview');
  const [data, setData] = useState<FacultyDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFeedback, setStatusFeedback] = useState('');

  // Blog Moderation filters & note
  const [blogStatusFilter, setBlogStatusFilter] = useState('Pending Approval');
  const [activeModerationId, setActiveModerationId] = useState<string | null>(null);
  const [moderationNote, setModerationNote] = useState('');

  // Student Activity Search/Filter/Sort/Pagination
  const [studentQuery, setStudentQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'views' | 'published' | 'likes' | 'followers'>('views');
  const [studentPage, setStudentPage] = useState(1);
  const PAGE_SIZE = 5;

  // Announcement & Digest forms
  const [annTitle, setAnnTitle] = useState('');
  const [annKind, setAnnKind] = useState<AnnouncementKind>('Workshop');
  const [annDateLabel, setAnnDateLabel] = useState('30 November 2026');
  const [annDateISO, setAnnDateISO] = useState('2026-11-30');
  const [annVenue, setAnnVenue] = useState('CSE Seminar Hall, KCT');
  const [annUrl, setAnnUrl] = useState('https://kct.ac.in');
  const [annSummary, setAnnSummary] = useState('');

  const [nlSubject, setNlSubject] = useState('');
  const [nlSummary, setNlSummary] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetchFacultyDashboard();
      setData(res);
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Unable to load faculty console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const filteredBlogs = useMemo(() => {
    if (!data) return [];
    if (blogStatusFilter === 'All') return data.blogs;
    return data.blogs.filter((b) => (b.status ?? 'Published') === blogStatusFilter);
  }, [data, blogStatusFilter]);

  const filteredStudents = useMemo(() => {
    if (!data) return [];
    const q = studentQuery.trim().toLowerCase();
    return data.students
      .filter((s) => {
        if (yearFilter !== 'All' && s.academicYear !== yearFilter) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q) ||
          s.skills.some((sk) => sk.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'published') return b.publishedCount - a.publishedCount;
        if (sortBy === 'likes') return b.totalLikes - a.totalLikes;
        if (sortBy === 'followers') return b.followersCount - a.followersCount;
        return b.totalViews - a.totalViews;
      });
  }, [data, studentQuery, yearFilter, sortBy]);

  const totalStudentPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const pagedStudents = filteredStudents.slice(
    (studentPage - 1) * PAGE_SIZE,
    studentPage * PAGE_SIZE,
  );

  if (currentUser.role !== 'faculty') {
    return null;
  }

  const handleModerate = async (
    blogId: string,
    action: 'approve' | 'publish' | 'reject' | 'request_changes' | 'archive',
    requireNote = false,
  ) => {
    if (requireNote && moderationNote.trim().length < 5) {
      setStatusFeedback('Please enter a brief explanation for the author before continuing.');
      return;
    }
    setStatusFeedback('');
    try {
      await moderateBlog(blogId, { action, note: moderationNote.trim() });
      setActiveModerationId(null);
      setModerationNote('');
      await loadDashboard();
      onDataChanged();
      setStatusFeedback(`Updated article moderation status (${action.replace('_', ' ')}).`);
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Moderation action failed.');
    }
  };

  const handleCreateAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setStatusFeedback('');
    try {
      await createAnnouncement({
        title: annTitle,
        kind: annKind,
        dateLabel: annDateLabel,
        eventDateISO: annDateISO,
        venue: annVenue,
        registrationUrl: annUrl,
        summary: annSummary,
        status: 'Upcoming',
      });
      setAnnTitle('');
      setAnnSummary('');
      await loadDashboard();
      onDataChanged();
      setStatusFeedback('Department circular published and broadcast to notifications.');
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Could not create announcement.');
    }
  };

  const handleBroadcastDigest = async (e: FormEvent) => {
    e.preventDefault();
    setStatusFeedback('');
    try {
      await broadcastNewsletterDigest({
        subject: nlSubject,
        summary: nlSummary,
        highlights: [],
      });
      setNlSubject('');
      setNlSummary('');
      await loadDashboard();
      onDataChanged();
      setStatusFeedback('Weekly digest issue published.');
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Digest broadcast failed.');
    }
  };

  return (
    <section
      aria-labelledby="faculty-console-title"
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
            id="faculty-console-title"
            className="mt-2 font-serif text-3xl font-normal text-[#171717]"
          >
            Faculty Editorial &amp; Governance Console
          </h1>
          <p className="mt-1 font-mono text-xs text-[#666666]">
            Signed in as {currentUser.name} · {currentUser.designation}
          </p>
        </div>
      </div>

      {/* Console Sub-Navigation */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E8E5DF] pb-4">
        {(
          [
            { id: 'overview', label: 'Analytics Overview' },
            {
              id: 'moderation',
              label: `Blog Approvals (${data?.analytics.pendingApprovals ?? 0})`,
            },
            { id: 'students', label: 'Student Activity' },
            { id: 'reports', label: `Reports (${data?.analytics.openReports ?? 0})` },
            { id: 'achievements', label: 'Verify Achievements' },
            { id: 'communications', label: 'Circulars & Digest' },
            { id: 'audit', label: 'Audit Logs' },
          ] as Array<{ id: FacultyTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] border px-3.5 py-2 text-xs font-medium transition-colors ${
              tab === item.id
                ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {statusFeedback && (
        <p role="status" className="mt-4 border border-[#E8E5DF] bg-[#FBF9F5] px-4 py-2.5 text-xs text-[#171717]">
          {statusFeedback}
        </p>
      )}

      {loading || !data ? (
        <p className="mt-8 text-sm text-[#666666]">Loading departmental analytics...</p>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                    Students
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.totalStudents}
                  </strong>
                </div>
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                    Published
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.totalPublishedBlogs}
                  </strong>
                </div>
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#B45309]">
                    Pending
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.pendingApprovals}
                  </strong>
                </div>
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#991B1B]">
                    Rejected
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.rejectedBlogs}
                  </strong>
                </div>
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                    Total Views
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.totalViews}
                  </strong>
                </div>
                <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                    Comments
                  </span>
                  <strong className="mt-1 block font-serif text-3xl font-normal tabular-nums">
                    {data.analytics.totalComments}
                  </strong>
                </div>
              </div>

              {/* SVG Analytics Charts */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="border border-[#E8E5DF] bg-[#FFFEFA] p-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                    Monthly Publishing Volume
                  </p>
                  <svg
                    viewBox="0 0 360 140"
                    className="mt-4 h-40 w-full"
                    role="img"
                    aria-label="Monthly publishing volume chart"
                  >
                    {data.analytics.monthlyStats.map((item, idx) => {
                      const maxCount = Math.max(1, ...data.analytics.monthlyStats.map((m) => m.count));
                      const barHeight = Math.round((item.count / maxCount) * 84);
                      const x = 24 + idx * 56;
                      const y = 104 - barHeight;
                      return (
                        <g key={item.label}>
                          <rect x={x} y={y} width={30} height={barHeight} fill="#171717" />
                          <text
                            x={x + 15}
                            y={y - 6}
                            textAnchor="middle"
                            fontSize="11"
                            fill="#525252"
                          >
                            {item.count}
                          </text>
                          <text
                            x={x + 15}
                            y={124}
                            textAnchor="middle"
                            fontSize="11"
                            fill="#666666"
                          >
                            {item.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="border border-[#E8E5DF] bg-[#FFFEFA] p-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                    Trending CSE Categories
                  </p>
                  <div className="mt-4 space-y-3">
                    {data.analytics.categoryStats.map((cat) => {
                      const maxCat = Math.max(
                        1,
                        ...data.analytics.categoryStats.map((c) => c.count),
                      );
                      const pct = Math.round((cat.count / maxCat) * 100);
                      return (
                        <div key={cat.category} className="grid grid-cols-12 items-center gap-3 text-xs">
                          <span className="col-span-5 truncate text-[#171717]">{cat.category}</span>
                          <div className="col-span-5 h-3 bg-[#E8E5DF]">
                            <div className="h-full bg-[#0E7490]" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="col-span-2 text-right font-mono text-[#525252]">
                            {cat.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'moderation' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    'Pending Approval',
                    'Approved',
                    'Published',
                    'Rejected',
                    'Draft',
                    'Archived',
                    'All',
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBlogStatusFilter(st)}
                    className={`min-h-[36px] border px-3 py-1 text-xs font-medium ${
                      blogStatusFilter === st
                        ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                        : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {filteredBlogs.length === 0 ? (
                <p className="border border-[#E8E5DF] bg-[#FBF9F5] p-6 text-sm text-[#666666]">
                  No articles currently in &ldquo;{blogStatusFilter}&rdquo;.
                </p>
              ) : (
                <div className="divide-y divide-[#E8E5DF] border border-[#E8E5DF] bg-[#FFFEFA]">
                  {filteredBlogs.map((blog) => (
                    <div key={blog.id} className="p-5">
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#666666]">
                            {blog.status ?? 'Published'} · {blog.category} · {blog.author} (
                            {blog.authorRollNo})
                          </p>
                          <h2 className="mt-1 font-serif text-xl text-[#171717]">{blog.title}</h2>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                            {blog.excerpt}
                          </p>
                          {blog.scheduledAt && (
                            <p className="mt-1 font-mono text-[11px] text-[#0E7490]">
                              Requested schedule: {new Date(blog.scheduledAt).toLocaleString()}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenArticlePreview(blog)}
                            className="inline-flex min-h-[38px] items-center gap-1 border border-[#D8D3C8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </button>

                          {blog.status !== 'Published' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(blog.id, 'publish')}
                              className="inline-flex min-h-[38px] items-center gap-1 border border-[#4D5E3C] bg-[#4D5E3C] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Publish</span>
                            </button>
                          )}

                          {blog.status === 'Pending Approval' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(blog.id, 'approve')}
                              className="inline-flex min-h-[38px] items-center gap-1 border border-[#0E7490] px-3 py-1.5 text-xs font-medium text-[#0E7490]"
                            >
                              <FileCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Approve</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setActiveModerationId(activeModerationId === blog.id ? null : blog.id)
                            }
                            className="inline-flex min-h-[38px] items-center gap-1 border border-[#D8D3C8] px-3 py-1.5 text-xs text-[#525252] hover:border-[#171717]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Review Actions</span>
                          </button>
                        </div>
                      </div>

                      {activeModerationId === blog.id && (
                        <div className="mt-4 border-t border-[#E8E5DF] bg-[#FBF9F5] p-4">
                          <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                            Editorial Explanation / Feedback Note
                          </label>
                          <textarea
                            rows={2}
                            value={moderationNote}
                            onChange={(e) => setModerationNote(e.target.value)}
                            placeholder="Explain required revisions or reason for rejection/archiving..."
                            className="mt-1.5 w-full border border-[#D8D3C8] bg-[#FFFEFA] p-2.5 text-xs"
                          />
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleModerate(blog.id, 'request_changes', true)}
                              className="border border-[#B45309] px-3 py-1.5 text-xs font-medium text-[#B45309]"
                            >
                              Request Modifications
                            </button>
                            <button
                              type="button"
                              onClick={() => handleModerate(blog.id, 'reject', true)}
                              className="inline-flex items-center gap-1 border border-[#991B1B] bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reject with Note</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleModerate(blog.id, 'archive')}
                              className="border border-[#525252] px-3 py-1.5 text-xs font-medium text-[#525252]"
                            >
                              Archive
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'students' && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="search"
                  value={studentQuery}
                  onChange={(e) => {
                    setStudentQuery(e.target.value);
                    setStudentPage(1);
                  }}
                  placeholder="Search student name, roll number, or skill..."
                  className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                />
                <select
                  value={yearFilter}
                  onChange={(e) => {
                    setYearFilter(e.target.value);
                    setStudentPage(1);
                  }}
                  className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                >
                  <option value="All">All Academic Years</option>
                  <option value="I Year CSE">I Year CSE</option>
                  <option value="II Year CSE">II Year CSE</option>
                  <option value="III Year CSE">III Year CSE</option>
                  <option value="IV Year CSE">IV Year CSE</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'views' | 'published' | 'likes' | 'followers')
                  }
                  className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                >
                  <option value="views">Sort by Total Views</option>
                  <option value="published">Sort by Published Articles</option>
                  <option value="likes">Sort by Total Likes</option>
                  <option value="followers">Sort by Followers</option>
                </select>
              </div>

              <div className="overflow-x-auto border border-[#E8E5DF] bg-[#FFFEFA]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E8E5DF] bg-[#FBF9F5] text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Student</th>
                      <th className="px-4 py-3 font-medium">Roll No</th>
                      <th className="px-4 py-3 font-medium">Year</th>
                      <th className="px-4 py-3 font-medium">Published</th>
                      <th className="px-4 py-3 font-medium">Views</th>
                      <th className="px-4 py-3 font-medium">Likes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5DF]">
                    {pagedStudents.map((st) => (
                      <tr key={st.id}>
                        <td className="px-4 py-3 font-medium text-[#171717]">{st.name}</td>
                        <td className="px-4 py-3 font-mono text-[#525252]">{st.rollNo}</td>
                        <td className="px-4 py-3 text-[#525252]">{st.academicYear}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">{st.publishedCount}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">{st.totalViews}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">{st.totalLikes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span>
                  Page {studentPage} of {totalStudentPages} ({filteredStudents.length} students)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={studentPage <= 1}
                    onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                    className="border border-[#D8D3C8] px-3 py-1 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={studentPage >= totalStudentPages}
                    onClick={() => setStudentPage((p) => Math.min(totalStudentPages, p + 1))}
                    className="border border-[#D8D3C8] px-3 py-1 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="mt-6 divide-y divide-[#E8E5DF] border border-[#E8E5DF] bg-[#FFFEFA]">
              {data.reports.length === 0 ? (
                <p className="p-6 text-sm text-[#666666]">No content reports filed.</p>
              ) : (
                data.reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#991B1B]">
                        <ShieldAlert className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                        {rep.targetType} · {rep.status} · Flagged by {rep.reporterName}
                      </p>
                      <p className="mt-1 font-serif text-lg text-[#171717]">{rep.targetTitle}</p>
                      <p className="mt-1 text-xs text-[#525252]">Reason: {rep.reason}</p>
                    </div>
                    {rep.status === 'Open' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await resolveReport(rep.id, { resolution: 'dismiss' });
                            await loadDashboard();
                            onDataChanged();
                          }}
                          className="border border-[#D8D3C8] px-3 py-1.5 text-xs text-[#525252]"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await resolveReport(rep.id, { resolution: 'archive_target' });
                            await loadDashboard();
                            onDataChanged();
                          }}
                          className="border border-[#991B1B] bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                        >
                          Archive Target
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'achievements' && (
            <div className="mt-6 divide-y divide-[#E8E5DF] border border-[#E8E5DF] bg-[#FFFEFA]">
              {data.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                      {ach.category} · {ach.verificationStatus} · {ach.studentName} ({ach.rollNo})
                    </p>
                    <p className="mt-1 font-serif text-lg text-[#171717]">{ach.title}</p>
                    <p className="mt-1 text-xs text-[#525252]">
                      {ach.organization} — {ach.description}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {ach.verificationStatus !== 'Verified' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await verifyAchievement(ach.id, 'Verified');
                          await loadDashboard();
                          onDataChanged();
                        }}
                        className="border border-[#4D5E3C] bg-[#4D5E3C] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                      >
                        Verify
                      </button>
                    )}
                    {ach.verificationStatus !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await verifyAchievement(ach.id, 'Rejected');
                          await loadDashboard();
                          onDataChanged();
                        }}
                        className="border border-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#991B1B]"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'communications' && (
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
              <form
                onSubmit={handleCreateAnnouncement}
                className="space-y-4 border border-[#E8E5DF] bg-[#FBF9F5] p-5"
              >
                <h2 className="flex items-center gap-2 font-serif text-xl text-[#171717]">
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Department Circular</span>
                </h2>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Circular or workshop title"
                  className="min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={annKind}
                    onChange={(e) => setAnnKind(e.target.value as AnnouncementKind)}
                    className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Symposium">Symposium</option>
                    <option value="Guest Lecture">Guest Lecture</option>
                    <option value="Announcement">Announcement</option>
                  </select>
                  <input
                    type="date"
                    value={annDateISO}
                    onChange={(e) => {
                      setAnnDateISO(e.target.value);
                      setAnnDateLabel(e.target.value);
                    }}
                    className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={annVenue}
                    onChange={(e) => setAnnVenue(e.target.value)}
                    placeholder="Venue"
                    className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                  />
                  <input
                    type="url"
                    value={annUrl}
                    onChange={(e) => setAnnUrl(e.target.value)}
                    placeholder="Registration URL"
                    className="min-h-[42px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={annSummary}
                  onChange={(e) => setAnnSummary(e.target.value)}
                  placeholder="Summary and participation instructions..."
                  className="w-full border border-[#D8D3C8] bg-[#FFFEFA] p-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="min-h-[42px] border border-[#171717] bg-[#171717] px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA]"
                >
                  Publish Circular
                </button>

                <div className="mt-4 divide-y divide-[#E8E5DF] border-t border-[#E8E5DF] pt-3">
                  {data.announcements.slice(0, 4).map((ann) => (
                    <div key={ann.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <span className="truncate text-[#171717]">{ann.title}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAnnouncement(ann.id);
                          await loadDashboard();
                          onDataChanged();
                        }}
                        aria-label={`Delete ${ann.title}`}
                        className="text-[#666666] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </form>

              <form
                onSubmit={handleBroadcastDigest}
                className="space-y-4 border border-[#E8E5DF] bg-[#FBF9F5] p-5"
              >
                <h2 className="font-serif text-xl text-[#171717]">
                  Broadcast Weekly Newsletter Digest
                </h2>
                <input
                  type="text"
                  required
                  value={nlSubject}
                  onChange={(e) => setNlSubject(e.target.value)}
                  placeholder="Digest Subject (e.g. Issue 15 — Distributed Systems Notes)"
                  className="min-h-[42px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                />
                <textarea
                  rows={4}
                  required
                  value={nlSummary}
                  onChange={(e) => setNlSummary(e.target.value)}
                  placeholder="Editorial summary for subscribed students and faculty..."
                  className="w-full border border-[#D8D3C8] bg-[#FFFEFA] p-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="min-h-[42px] border border-[#171717] bg-[#171717] px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA]"
                >
                  Publish Digest Issue
                </button>
              </form>
            </div>
          )}

          {tab === 'audit' && (
            <div className="mt-6 overflow-x-auto border border-[#E8E5DF] bg-[#FFFEFA]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E5DF] bg-[#FBF9F5] text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Timestamp</th>
                    <th className="px-4 py-3 font-medium">Actor</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5DF]">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#666666]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#171717]">
                        {log.actorName} ({log.actorRole})
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px]">{log.action}</td>
                      <td className="px-4 py-3 text-[#525252]">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
