import { ArrowRight, Award, ExternalLink, UserCheck, UserPlus, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Article, AuthUser, StudentAchievement, StudentProfile } from '../types/editorial';
import { sanitizeExternalUrl } from '../utils/platform';
import { FullSizeImageLink } from './FullSizeImageLink';

interface AuthorProfileModalProps {
  author: StudentProfile | null;
  articles: Article[];
  achievements: StudentAchievement[];
  currentUser: AuthUser | null;
  isFollowing: boolean;
  onToggleFollow: (authorId: string) => void;
  onSelectArticle: (article: Article) => void;
  onClose: () => void;
}

export function AuthorProfileModal({
  author,
  articles,
  achievements,
  currentUser,
  isFollowing,
  onToggleFollow,
  onSelectArticle,
  onClose,
}: AuthorProfileModalProps) {
  useEffect(() => {
    if (!author) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [author, onClose]);

  if (!author) return null;

  const authorArticles = articles.filter(
    (a) => (a.authorId === author.id || a.author === author.name) && (!a.status || a.status === 'Published'),
  );
  const authorAchievements = achievements.filter(
    (a) =>
      (a.studentId === author.id || a.rollNo === author.rollNo) &&
      a.verificationStatus === 'Verified',
  );
  const githubHref = sanitizeExternalUrl(author.githubUrl);
  const linkedinHref = sanitizeExternalUrl(author.linkedinUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#171717]/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="author-profile-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#E8E5DF] bg-[#FFFEFA] p-6 text-[#171717] shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E5DF] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#D8D3C8] bg-[#F5F2EA] font-serif text-2xl text-[#171717]">
              {author.avatarUrl ? (
                <FullSizeImageLink
                  src={author.avatarUrl}
                  alt={author.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                author.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <div>
              <p className="font-mono text-xs text-[#666666]">
                {author.rollNo} · {author.academicYear} · {author.department}
              </p>
              <h2 id="author-profile-title" className="mt-1 font-serif text-3xl font-normal text-[#171717]">
                {author.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close author profile"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E5DF] text-[#171717] hover:border-[#171717]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#525252]">{author.bio}</p>

        {/* Stats & Follow Row */}
        <div className="mt-6 grid grid-cols-2 gap-3 border border-[#E8E5DF] bg-[#FBF9F5] p-4 sm:grid-cols-4">
          <div>
            <span className="block font-serif text-2xl tabular-nums text-[#171717]">
              {authorArticles.length}
            </span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">Published</span>
          </div>
          <div>
            <span className="block font-serif text-2xl tabular-nums text-[#171717]">
              {author.totalViews}
            </span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">Total Views</span>
          </div>
          <div>
            <span className="block font-serif text-2xl tabular-nums text-[#171717]">
              {author.totalLikes}
            </span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">Total Likes</span>
          </div>
          <div>
            <span className="block font-serif text-2xl tabular-nums text-[#171717]">
              {author.followersCount}
            </span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">Followers</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E5DF] pb-5">
          <div className="flex flex-wrap gap-3 text-xs">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border-b border-[#171717] pb-0.5 text-[#171717] hover:opacity-70"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border-b border-[#171717] pb-0.5 text-[#171717] hover:opacity-70"
              >
                <span>LinkedIn</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {currentUser?.id !== author.id && (
            <button
              type="button"
              onClick={() => onToggleFollow(author.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 text-xs font-medium transition-colors ${
                isFollowing
                  ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                  : 'border-[#171717] bg-transparent text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA]'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Following Author</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Follow Author</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Skills & Technical Interests */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
              Technical Skills
            </p>
            <p className="mt-1.5 text-sm text-[#171717]">
              {author.skills.length > 0 ? author.skills.join(' · ') : 'CSE Core'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
              Research &amp; Interests
            </p>
            <p className="mt-1.5 text-sm text-[#171717]">
              {author.interests.length > 0 ? author.interests.join(' · ') : 'Software Systems'}
            </p>
          </div>
        </div>

        {/* Verified Achievements */}
        {authorAchievements.length > 0 && (
          <div className="mt-6 border-t border-[#E8E5DF] pt-5">
            <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[#171717]">
              <Award className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              <span>Verified Achievements</span>
            </h3>
            <div className="mt-3 space-y-2.5">
              {authorAchievements.map((ach) => (
                <div key={ach.id} className="border border-[#E8E5DF] bg-[#FBF9F5] p-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4D5E3C]">
                    {ach.category} · Verified · {ach.dateLabel}
                  </p>
                  <p className="mt-1 font-serif text-base text-[#171717]">{ach.title}</p>
                  <p className="mt-1 text-xs text-[#525252]">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Published Articles */}
        <div className="mt-6 border-t border-[#E8E5DF] pt-5">
          <h3 className="font-serif text-lg font-normal text-[#171717]">Published Articles</h3>
          <div className="mt-3 divide-y divide-[#E8E5DF] border-t border-[#E8E5DF]">
            {authorArticles.map((art) => (
              <div key={art.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#666666]">
                    {art.category} · {art.readTime}
                  </p>
                  <p className="font-serif text-base text-[#171717]">{art.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectArticle(art);
                    onClose();
                  }}
                  className="inline-flex shrink-0 items-center gap-1 border-b border-[#171717] pb-0.5 text-xs font-medium text-[#171717]"
                >
                  <span>Read</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
