import {
  Bookmark,
  Check,
  Copy,
  Flag,
  Heart,
  MessageSquare,
  Reply,
  Share2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { Article, AuthUser, BlogComment, StudentProfile } from '../types/editorial';
import { extractTableOfContents, getRelatedArticles } from '../utils/platform';
import { fetchBlogComments, postBlogComment, submitContentReport } from '../services/api';
import { EditorialImage } from './EditorialImage';
import { FullSizeImageLink } from './FullSizeImageLink';

interface ArticleReaderModalProps {
  article: Article | null;
  allArticles: Article[];
  authors: StudentProfile[];
  currentUser: AuthUser | null;
  backendEnabled: boolean;
  isLiked: boolean;
  isBookmarked: boolean;
  followingAuthorIds: string[];
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
  onToggleLike: (articleId: string) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenAuthor: (author: StudentProfile) => void;
  onRequireAuth: () => void;
}

type FontSizePreset = 'small' | 'default' | 'large';

export function ArticleReaderModal({
  article,
  allArticles,
  authors,
  currentUser,
  backendEnabled,
  isLiked,
  isBookmarked,
  followingAuthorIds,
  onClose,
  onSelectArticle,
  onToggleLike,
  onToggleBookmark,
  onToggleFollow,
  onOpenAuthor,
  onRequireAuth,
}: ArticleReaderModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLElement>(null);

  const [readProgress, setReadProgress] = useState(0);
  const [fontSize, setFontSize] = useState<FontSizePreset>('default');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState('');

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [replyingTo, setReplyingTo] = useState<BlogComment | null>(null);
  const [commentStatus, setCommentStatus] = useState('');

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ type: 'blog' | 'comment'; id: string }>({
    type: 'blog',
    id: '',
  });
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState('');

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    setShareStatus('');
    setShowReportForm(false);
    setReportReason('');
    setReportStatus('');
    setReplyingTo(null);
    setCommentStatus('');

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    scrollRef.current?.scrollTo({ top: 0 });

    if (backendEnabled) {
      fetchBlogComments(article.id)
        .then((res) => setComments(res.comments))
        .catch(() => setComments([]));
    } else {
      setComments([]);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [article, backendEnabled, onClose]);

  const toc = useMemo(() => (article ? extractTableOfContents(article) : []), [article]);
  const relatedArticles = useMemo(
    () => (article ? getRelatedArticles(article, allArticles, 3) : []),
    [article, allArticles],
  );

  if (!article) return null;

  const authorProfile = authors.find(
    (a) => a.id === article.authorId || a.name === article.author,
  );
  const isFollowingAuthor = Boolean(
    authorProfile && followingAuthorIds.includes(authorProfile.id),
  );

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  const handleCopyCode = async (blockId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeId(blockId);
      window.setTimeout(() => setCopiedCodeId(null), 1800);
    } catch {
      setCopiedCodeId(blockId);
    }
  };

  const handleShare = async () => {
    const shareText = `${article.title} — The Inkline Editorial (KCT CSE)`;
    try {
      await navigator.clipboard.writeText(`${shareText} · ${window.location.href}`);
      setShareStatus('Link copied to clipboard.');
    } catch {
      setShareStatus('Ready to share.');
    }
    window.setTimeout(() => setShareStatus(''), 2500);
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setCommentStatus('');
    try {
      const res = await postBlogComment(article.id, {
        body: commentBody,
        parentCommentId: replyingTo?.id ?? null,
      });
      setComments((prev) => [...prev, res.comment]);
      setCommentBody('');
      setReplyingTo(null);
      setCommentStatus('Comment published.');
    } catch (err) {
      setCommentStatus(err instanceof Error ? err.message : 'Unable to post comment.');
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      await submitContentReport({
        targetType: reportTarget.type,
        targetId: reportTarget.id || article.id,
        reason: reportReason,
      });
      setReportStatus('Thank you — this report has been queued for faculty review.');
      setReportReason('');
      setShowReportForm(false);
    } catch (err) {
      setReportStatus(err instanceof Error ? err.message : 'Unable to submit report.');
    }
  };

  const bodySizeClass =
    fontSize === 'small'
      ? 'text-[0.9375rem] leading-[1.7]'
      : fontSize === 'large'
        ? 'text-[1.125rem] leading-[1.85]'
        : 'text-base leading-[1.8]';

  const topComments = comments.filter((c) => !c.parentCommentId);
  const repliesByParent = new Map<string, BlogComment[]>();
  for (const c of comments) {
    if (c.parentCommentId) {
      const list = repliesByParent.get(c.parentCommentId) ?? [];
      list.push(c);
      repliesByParent.set(c.parentCommentId, list);
    }
  }

  return (
    <div
      className="inkline-blog-reader-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#171717]/75 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article
        ref={scrollRef}
        onScroll={handleScroll}
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-modal-title"
        className="inkline-blog-reader-page inkline-modal-enter relative max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#E8E5DF] bg-[#FFFEFA] p-5 text-[#171717] shadow-2xl sm:p-10"
      >
        <div className="sticky -top-5 z-10 -mx-5 -mt-5 border-b border-[#E8E5DF] bg-[#FFFEFA]/95 backdrop-blur-sm sm:-top-10 sm:-mx-10 sm:-mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-10 sm:py-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
              {article.category} · {article.readTime} · {article.publishedDate}
            </p>

            <div className="flex items-center gap-2.5">
              <span className="hidden font-mono text-[11px] tabular-nums text-[#666666] sm:inline">
                {readProgress}% read
              </span>
              <div
                role="group"
                aria-label="Reading font size"
                className="hidden items-center border border-[#E8E5DF] sm:flex"
              >
                {(['small', 'default', 'large'] as FontSizePreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFontSize(preset)}
                    aria-pressed={fontSize === preset}
                    className={`px-2 py-1 text-[10px] font-medium uppercase tracking-[0.08em] ${
                      fontSize === preset
                        ? 'bg-[#171717] text-[#FFFEFA]'
                        : 'text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    {preset === 'small' ? 'A-' : preset === 'large' ? 'A+' : 'A'}
                  </button>
                ))}
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close article"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8E5DF] bg-[#FFFEFA] text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Reading Progress Indicator */}
          <div className="h-[2px] w-full bg-[#E8E5DF]" aria-hidden="true">
            <div
              className="h-full bg-[#171717] transition-all duration-150"
              style={{ width: `${readProgress}%` }}
            />
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-prose">
          <h2
            id="article-modal-title"
            className="text-balance font-serif text-3xl font-normal leading-tight text-[#171717] sm:text-4xl"
          >
            {article.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#666666]">
              By{' '}
              {authorProfile ? (
                <button
                  type="button"
                  onClick={() => onOpenAuthor(authorProfile)}
                  className="font-medium text-[#171717] underline decoration-[#D8D3C8] underline-offset-4 hover:decoration-[#171717]"
                >
                  {article.author}
                </button>
              ) : (
                <span className="font-medium text-[#171717]">{article.author}</span>
              )}{' '}
              · {article.authorRole}
              {typeof article.views === 'number' && ` · ${article.views} views`}
            </p>

            {backendEnabled && authorProfile && currentUser?.id !== authorProfile.id && (
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    onRequireAuth();
                    return;
                  }
                  onToggleFollow(authorProfile.id);
                }}
                className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1 text-xs font-medium transition-colors ${
                  isFollowingAuthor
                    ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                    : 'border-[#D8D3C8] text-[#171717] hover:border-[#171717]'
                }`}
              >
                {isFollowingAuthor ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Following</span>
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

          {/* Tags as clean plain-text metadata */}
          {article.tags && article.tags.length > 0 && (
            <p className="mt-2 font-mono text-[11px] text-[#666666]">
              Topics: {article.tags.join(' · ')}
            </p>
          )}

          {/* Engagement Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-[#E8E5DF] py-3">
            {backendEnabled && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) {
                      onRequireAuth();
                      return;
                    }
                    onToggleLike(article.id);
                  }}
                  aria-pressed={isLiked}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isLiked
                      ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                      : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">Like · {article.likesCount ?? 0}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) {
                      onRequireAuth();
                      return;
                    }
                    onToggleBookmark(article.id);
                  }}
                  aria-pressed={isBookmarked}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isBookmarked
                      ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                      : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReportTarget({ type: 'blog', id: article.id });
                    setShowReportForm((prev) => !prev);
                  }}
                  className="ml-auto inline-flex min-h-[38px] items-center gap-1.5 border border-[#E8E5DF] px-3 py-1.5 text-xs text-[#666666] hover:border-[#991B1B] hover:text-[#991B1B]"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Report</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E8E5DF] px-3 py-1.5 text-xs font-medium text-[#525252] hover:border-[#171717] hover:text-[#171717]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>
          </div>

          {shareStatus && (
            <p className="mt-2 text-xs text-[#4D5E3C]" role="status">
              {shareStatus}
            </p>
          )}
          {backendEnabled && reportStatus && (
            <p className="mt-2 text-xs text-[#4D5E3C]" role="status">
              {reportStatus}
            </p>
          )}

          {backendEnabled && showReportForm && (
            <form
              onSubmit={handleReportSubmit}
              className="mt-4 border border-[#E8E5DF] bg-[#FBF9F5] p-4"
            >
              <label
                htmlFor="report-reason"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Flag {reportTarget.type === 'comment' ? 'Comment' : 'Article'} for Faculty Review
              </label>
              <textarea
                id="report-reason"
                rows={2}
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Describe technical inaccuracy, plagiarism, or policy concern..."
                className="mt-2 w-full border border-[#D8D3C8] bg-[#FFFEFA] p-2.5 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="border border-[#D8D3C8] px-3 py-1.5 text-xs text-[#525252]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="border border-[#991B1B] bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#FFFEFA]"
                >
                  Submit Flag
                </button>
              </div>
            </form>
          )}

          {/* Table of Contents */}
          {toc.length > 0 && (
            <nav
              aria-label="Article table of contents"
              className="mt-6 border border-[#E8E5DF] bg-[#FBF9F5] p-4"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                In This Article
              </p>
              <ol
                className={`mt-2.5 text-xs text-[#525252] ${
                  toc.length >= 3
                    ? 'grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2'
                    : 'space-y-1.5'
                }`}
              >
                {toc.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        const target = document.getElementById(item.id);
                        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="text-left underline decoration-[#D8D3C8] underline-offset-4 hover:text-[#171717] hover:decoration-[#171717]"
                    >
                      <span className="font-mono tabular-nums text-[#666666]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>{' '}
                      {item.text}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <figure className="mt-6 border border-[#E8E5DF] bg-[#F5F2EA]">
            <EditorialImage
              src={article.image}
              alt={article.imageAlt}
              fallbackTitle={article.title}
              aspectClass="aspect-[4/3]"
            />
            <figcaption className="border-t border-[#E8E5DF] px-3 py-2 font-serif text-xs italic text-[#595959]">
              {article.imageCaption}
            </figcaption>
          </figure>

          {/* Rich Structured Blocks OR Fallback Paragraphs */}
          <div className={`mt-8 space-y-5 text-[#262626] ${bodySizeClass}`}>
            {article.blocks && article.blocks.length > 0 ? (
              article.blocks.map((block, index) => {
                if (block.type === 'heading') {
                  return (
                    <h3
                      key={block.id || index}
                      id={`section-${block.id || index}`}
                      className="scroll-mt-20 pt-3 font-serif text-2xl font-normal text-[#171717]"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'code') {
                  const copied = copiedCodeId === block.id;
                  return (
                    <div
                      key={block.id || index}
                      className="border border-[#D8D3C8] bg-[#F5F2EA] text-[#171717]"
                    >
                      <div className="flex items-center justify-between border-b border-[#D8D3C8] px-3.5 py-2">
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#525252]">
                          {block.language || 'code'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(block.id, block.text)}
                          className="inline-flex items-center gap-1 border border-[#D8D3C8] bg-[#FFFEFA] px-2.5 py-1 font-sans text-[11px] font-medium text-[#171717] hover:border-[#171717]"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-[#4D5E3C]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#171717]">
                        <code>{block.text}</code>
                      </pre>
                    </div>
                  );
                }
                if (block.type === 'image' && block.url) {
                  return (
                    <figure key={block.id || index} className="border border-[#E8E5DF] bg-[#F5F2EA]">
                      <FullSizeImageLink
                        src={block.url}
                        alt={block.caption || article.title}
                        className="h-auto max-h-[75vh] w-full object-contain"
                      />
                      {block.caption && (
                        <figcaption className="border-t border-[#E8E5DF] px-3 py-2 font-serif text-xs italic text-[#595959]">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                if (block.type === 'quote') {
                  return (
                    <blockquote
                      key={block.id || index}
                      className="border-y border-[#E8E5DF] py-4 font-serif text-lg italic text-[#171717]"
                    >
                      &ldquo;{block.text}&rdquo;
                    </blockquote>
                  );
                }
                return (
                  <p
                    key={block.id || index}
                    className={
                      index === 0 || (index === 1 && article.blocks?.[0]?.type === 'heading')
                        ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:leading-none first-letter:text-[#171717]'
                        : ''
                    }
                  >
                    {block.text}
                  </p>
                );
              })
            ) : (
              article.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:leading-none first-letter:text-[#171717]'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              ))
            )}
          </div>

          <blockquote className="my-8 border-y border-[#E8E5DF] py-6 text-center font-serif text-xl italic leading-relaxed text-[#171717] sm:text-2xl">
            &ldquo;{article.pullQuote}&rdquo;
          </blockquote>

          {/* Nested Discussion Thread */}
          {backendEnabled && <section aria-labelledby="comments-heading" className="mt-10 border-t border-[#E8E5DF] pt-7">
            <div className="flex items-center justify-between gap-2">
              <h3
                id="comments-heading"
                className="flex items-center gap-2 font-serif text-2xl font-normal text-[#171717]"
              >
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
                <span>Discussion ({comments.length})</span>
              </h3>
            </div>

            <form onSubmit={handleCommentSubmit} className="mt-4 border border-[#E8E5DF] bg-[#FBF9F5] p-4">
              {replyingTo && (
                <div className="mb-2 flex items-center justify-between border-b border-[#E8E5DF] pb-2 text-xs text-[#525252]">
                  <span>
                    Replying to <strong>{replyingTo.authorName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="underline text-[#171717]"
                  >
                    Cancel reply
                  </button>
                </div>
              )}
              <textarea
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder={
                  currentUser
                    ? 'Contribute a technical note, follow-up question, or peer feedback...'
                    : 'Sign in as a student or faculty member to join the discussion...'
                }
                aria-label="Write a comment"
                className="w-full border border-[#D8D3C8] bg-[#FFFEFA] p-3 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#525252]">{commentStatus}</span>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center justify-center border border-[#171717] bg-[#171717] px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717]"
                >
                  {replyingTo ? 'Post Reply' : 'Post Comment'}
                </button>
              </div>
            </form>

            <div className="mt-5 divide-y divide-[#E8E5DF]">
              {topComments.length === 0 ? (
                <p className="py-4 text-xs text-[#666666]">
                  No comments yet. Start the discussion above.
                </p>
              ) : (
                topComments.map((comment) => {
                  const replies = repliesByParent.get(comment.id) ?? [];
                  return (
                    <div key={comment.id} className="py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-[#171717]">
                          {comment.authorName}{' '}
                          <span className="font-mono text-xs font-normal text-[#666666]">
                            ({comment.authorRollNo} ·{' '}
                            {comment.authorRole === 'faculty' ? 'Faculty' : 'Student'})
                          </span>
                        </p>
                        <span className="text-[11px] text-[#666666]">
                          {new Date(comment.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#262626]">{comment.body}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => setReplyingTo(comment)}
                          className="inline-flex items-center gap-1 text-[#525252] hover:text-[#171717]"
                        >
                          <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reply</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReportTarget({ type: 'comment', id: comment.id });
                            setShowReportForm(true);
                          }}
                          className="text-[#666666] hover:text-[#991B1B]"
                        >
                          Report
                        </button>
                      </div>

                      {replies.length > 0 && (
                        <div className="mt-3 space-y-3 border-t border-[#E8E5DF] bg-[#FBF9F5] p-3.5 sm:ml-6">
                          {replies.map((reply) => (
                            <div key={reply.id}>
                              <p className="text-xs font-medium text-[#171717]">
                                {reply.authorName}{' '}
                                <span className="font-mono font-normal text-[#666666]">
                                  ({reply.authorRollNo})
                                </span>
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#262626]">
                                {reply.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>}

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <section className="mt-10 border-t border-[#E8E5DF] pt-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                Continue Reading
              </p>
              <h3 className="mt-1 font-serif text-xl font-normal text-[#171717]">
                Related Department Articles
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectArticle(rel)}
                    className="border border-[#E8E5DF] bg-[#FBF9F5] p-3.5 text-left transition-colors hover:border-[#171717]"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                      {rel.category} · {rel.readTime}
                    </p>
                    <p className="mt-1.5 font-serif text-base leading-snug text-[#171717]">
                      {rel.title}
                    </p>
                    <p className="mt-2 text-[11px] text-[#525252]">By {rel.author}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center border border-[#171717] bg-[#171717] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors hover:bg-transparent hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
            >
              Back to Editorial
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
