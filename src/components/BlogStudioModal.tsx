import { Eye, History, Plus, Save, Send, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  Article,
  ArticleCategory,
  AuthUser,
  BlogBlock,
  BlogBlockType,
  BlogStatus,
} from '../types/editorial';
import {
  ALL_BLOG_CATEGORIES,
  calculateReadingTimeMinutes,
  getThumbnailForCategory,
} from '../utils/platform';
import { createBlog, updateBlog } from '../services/api';
import { FullSizeImageLink } from './FullSizeImageLink';

interface BlogStudioModalProps {
  isOpen: boolean;
  editingArticle: Article | null;
  currentUser: AuthUser | null;
  onClose: () => void;
  onSaved: (blog: Article) => void;
}

const AUTOSAVE_KEY = 'inkline_studio_draft_autosave_v1';

function createEmptyBlock(type: BlogBlockType): BlogBlock {
  return {
    id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    text: '',
    language: type === 'code' ? 'typescript' : undefined,
    caption: undefined,
    url: undefined,
  };
}

export function BlogStudioModal({
  isOpen,
  editingArticle,
  currentUser,
  onClose,
  onSaved,
}: BlogStudioModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('Technology');
  const [tagsText, setTagsText] = useState('Systems, KCT CSE');
  const [excerpt, setExcerpt] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [customImage, setCustomImage] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [blocks, setBlocks] = useState<BlogBlock[]>([
    createEmptyBlock('heading'),
    createEmptyBlock('paragraph'),
  ]);

  const [previewMode, setPreviewMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPreviewMode(false);
    setShowHistory(false);
    setErrorMessage('');
    if (editingArticle) {
      setTitle(editingArticle.title);
      setCategory(editingArticle.category);
      setTagsText((editingArticle.tags ?? []).join(', '));
      setExcerpt(editingArticle.excerpt);
      setPullQuote(editingArticle.pullQuote);
      setCustomImage(editingArticle.image);
      setImageCaption(editingArticle.imageCaption);
      setScheduledAt(editingArticle.scheduledAt ?? '');
      setBlocks(
        editingArticle.blocks && editingArticle.blocks.length > 0
          ? editingArticle.blocks
          : editingArticle.paragraphs.map((p, idx) => ({
              id: `legacy-${idx}`,
              type: 'paragraph' as const,
              text: p,
            })),
      );
      setAutosaveStatus('');
    } else {
      try {
        const raw = window.localStorage.getItem(AUTOSAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            title?: string;
            category?: ArticleCategory;
            tagsText?: string;
            excerpt?: string;
            pullQuote?: string;
            customImage?: string;
            imageCaption?: string;
            scheduledAt?: string;
            blocks?: BlogBlock[];
          };
          setTitle(parsed.title ?? '');
          setCategory(parsed.category ?? 'Technology');
          setTagsText(parsed.tagsText ?? 'CSE, Engineering');
          setExcerpt(parsed.excerpt ?? '');
          setPullQuote(parsed.pullQuote ?? '');
          setCustomImage(parsed.customImage ?? '');
          setImageCaption(parsed.imageCaption ?? '');
          setScheduledAt(parsed.scheduledAt ?? '');
          setBlocks(
            parsed.blocks && parsed.blocks.length > 0
              ? parsed.blocks
              : [createEmptyBlock('heading'), createEmptyBlock('paragraph')],
          );
          setAutosaveStatus('Restored local draft autosave.');
        } else {
          setTitle('');
          setCategory('Technology');
          setTagsText('CSE, Systems');
          setExcerpt('');
          setPullQuote('');
          setCustomImage('');
          setImageCaption('');
          setScheduledAt('');
          setBlocks([createEmptyBlock('heading'), createEmptyBlock('paragraph')]);
          setAutosaveStatus('');
        }
      } catch {
        setBlocks([createEmptyBlock('heading'), createEmptyBlock('paragraph')]);
      }
    }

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
  }, [isOpen, editingArticle, onClose]);

  // Draft autosave for new articles
  useEffect(() => {
    if (!isOpen || editingArticle) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          AUTOSAVE_KEY,
          JSON.stringify({
            title,
            category,
            tagsText,
            excerpt,
            pullQuote,
            customImage,
            imageCaption,
            scheduledAt,
            blocks,
          }),
        );
        if (title.trim() || excerpt.trim()) {
          setAutosaveStatus(`Autosaved locally at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
        }
      } catch {
        // Ignore storage error
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    editingArticle,
    title,
    category,
    tagsText,
    excerpt,
    pullQuote,
    customImage,
    imageCaption,
    scheduledAt,
    blocks,
  ]);

  if (!isOpen || !currentUser) return null;

  const estimatedMinutes = calculateReadingTimeMinutes(title, blocks);
  const resolvedThumbnail = getThumbnailForCategory(category, customImage);
  const parsedTags = tagsText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 8);

  const updateBlock = (id: string, patch: Partial<BlogBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => (prev.length > 1 ? prev.filter((b) => b.id !== id) : prev));
  };

  const handlePersist = async (targetStatus: BlogStatus) => {
    setErrorMessage('');
    setSaving(true);
    try {
      const cleanBlocks = blocks.filter((b) =>
        b.type === 'image' ? Boolean(b.url?.trim()) : Boolean(b.text.trim()),
      );
      const payload = {
        title,
        category,
        excerpt,
        pullQuote: pullQuote || excerpt,
        image: resolvedThumbnail,
        imageCaption: imageCaption || `Editorial figure — ${category}`,
        tags: parsedTags,
        blocks: cleanBlocks,
        status: targetStatus,
        scheduledAt: scheduledAt || null,
      };

      const res = editingArticle
        ? await updateBlog(editingArticle.id, payload)
        : await createBlog(payload);

      if (!editingArticle) {
        try {
          window.localStorage.removeItem(AUTOSAVE_KEY);
        } catch {
          // Ignore
        }
      }
      onSaved(res.blog);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#171717]/75 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-modal-title"
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#E8E5DF] bg-[#FFFEFA] text-[#171717] shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E5DF] bg-[#FFFEFA]/95 px-5 py-4 backdrop-blur-sm sm:px-8">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
              Smart Blog Studio · Est. {estimatedMinutes} min read
            </p>
            <h2 id="studio-modal-title" className="font-serif text-2xl font-normal text-[#171717]">
              {editingArticle ? 'Edit Article' : 'Compose New Article'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {editingArticle?.versionHistory && editingArticle.versionHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D3C8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Versions ({editingArticle.versionHistory.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPreviewMode((prev) => !prev)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                previewMode
                  ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                  : 'border-[#D8D3C8] text-[#171717] hover:border-[#171717]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{previewMode ? 'Back to Editor' : 'Live Preview'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close blog studio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E5DF] text-[#171717] hover:border-[#171717]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {autosaveStatus && (
            <p className="mb-3 font-mono text-[11px] text-[#666666]">{autosaveStatus}</p>
          )}
          {errorMessage && (
            <p
              role="alert"
              className="mb-4 border border-[#991B1B]/40 bg-[#FBF9F5] px-3.5 py-2.5 text-xs text-[#991B1B]"
            >
              {errorMessage}
            </p>
          )}

          {showHistory && editingArticle?.versionHistory && (
            <div className="mb-6 border border-[#E8E5DF] bg-[#FBF9F5] p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                Version History
              </p>
              <div className="mt-2 divide-y divide-[#E8E5DF]">
                {editingArticle.versionHistory.map((snap) => (
                  <div key={snap.version} className="flex items-center justify-between gap-4 py-2">
                    <div>
                      <p className="text-xs font-medium text-[#171717]">
                        Version {snap.version} · {snap.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#666666]">
                        Saved {new Date(snap.savedAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTitle(snap.title);
                        setExcerpt(snap.summary);
                        setBlocks(snap.blocks);
                        setShowHistory(false);
                      }}
                      className="border border-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA]"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {previewMode ? (
            <div className="mx-auto max-w-prose border border-[#E8E5DF] bg-[#FBF9F5] p-6 sm:p-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                {category} · {estimatedMinutes} min read · Preview
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-[#171717]">
                {title || 'Untitled Article Draft'}
              </h3>
              <p className="mt-2 text-xs text-[#666666]">
                By {currentUser.name} · {currentUser.academicYear}
              </p>
              <FullSizeImageLink
                src={resolvedThumbnail}
                alt="Article thumbnail preview"
                className="mt-5 h-auto max-h-[70vh] w-full border border-[#E8E5DF] object-contain"
              />
              <p className="mt-4 text-sm italic text-[#525252]">{excerpt}</p>
              <div className="mt-6 space-y-4">
                {blocks.map((blk) => {
                  if (blk.type === 'heading') {
                    return (
                      <h4 key={blk.id} className="pt-2 font-serif text-xl text-[#171717]">
                        {blk.text}
                      </h4>
                    );
                  }
                  if (blk.type === 'code') {
                    return (
                      <pre
                        key={blk.id}
                        className="overflow-x-auto border border-[#D8D3C8] bg-[#F5F2EA] p-3.5 font-mono text-xs"
                      >
                        <code>{blk.text}</code>
                      </pre>
                    );
                  }
                  if (blk.type === 'quote') {
                    return (
                      <blockquote
                        key={blk.id}
                        className="border-y border-[#E8E5DF] py-3 font-serif text-lg italic"
                      >
                        &ldquo;{blk.text}&rdquo;
                      </blockquote>
                    );
                  }
                  if (blk.type === 'image' && blk.url) {
                    return (
                      <FullSizeImageLink
                        key={blk.id}
                        src={blk.url}
                        alt={blk.caption || 'Inline figure'}
                        className="h-auto max-h-[70vh] w-full border border-[#E8E5DF] object-contain"
                      />
                    );
                  }
                  return (
                    <p key={blk.id} className="text-sm leading-relaxed text-[#262626]">
                      {blk.text}
                    </p>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="studio-title"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Article Title
                  </label>
                  <input
                    id="studio-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Zero-Copy Ring Buffers in Rust & Go Telemetry"
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studio-category"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Category
                  </label>
                  <select
                    id="studio-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  >
                    {ALL_BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="studio-tags"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Tags (comma separated)
                  </label>
                  <input
                    id="studio-tags"
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Distributed Systems, Benchmarking, Rust"
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studio-schedule"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Schedule Publication (Optional)
                  </label>
                  <input
                    id="studio-schedule"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="studio-excerpt"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Editorial Abstract / Excerpt
                </label>
                <textarea
                  id="studio-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise two-sentence summary shown on article cards..."
                  className="mt-1.5 w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="studio-quote"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Pull Quote (Optional)
                  </label>
                  <input
                    id="studio-quote"
                    type="text"
                    value={pullQuote}
                    onChange={(e) => setPullQuote(e.target.value)}
                    placeholder="Key takeaway highlighted mid-article"
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studio-thumbnail"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                  >
                    Cover Thumbnail URL (Auto-assigned if blank)
                  </label>
                  <input
                    id="studio-thumbnail"
                    type="url"
                    value={customImage}
                    onChange={(e) => setCustomImage(e.target.value)}
                    placeholder="Leave blank for automatic CSE category cover"
                    className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>

              {/* Structured Blocks */}
              <div className="border-t border-[#E8E5DF] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#171717]">
                    Article Sections &amp; Technical Blocks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { type: 'heading', label: '+ Heading' },
                        { type: 'paragraph', label: '+ Paragraph' },
                        { type: 'code', label: '+ Code Snippet' },
                        { type: 'quote', label: '+ Quote' },
                        { type: 'image', label: '+ Image' },
                      ] as Array<{ type: BlogBlockType; label: string }>
                    ).map((btn) => (
                      <button
                        key={btn.type}
                        type="button"
                        onClick={() => setBlocks((prev) => [...prev, createEmptyBlock(btn.type)])}
                        className="inline-flex items-center gap-1 border border-[#D8D3C8] bg-[#FBF9F5] px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:border-[#171717]"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>{btn.label.replace('+ ', '')}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {blocks.map((block, index) => (
                    <div
                      key={block.id}
                      className="border border-[#E8E5DF] bg-[#FBF9F5] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2">
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#666666]">
                          Block {index + 1} · {block.type}
                        </span>
                        <div className="flex items-center gap-2">
                          {block.type === 'code' && (
                            <select
                              value={block.language || 'typescript'}
                              onChange={(e) => updateBlock(block.id, { language: e.target.value })}
                              aria-label="Code language"
                              className="border border-[#D8D3C8] bg-[#FFFEFA] px-2 py-0.5 font-mono text-[11px]"
                            >
                              <option value="typescript">typescript</option>
                              <option value="python">python</option>
                              <option value="cpp">cpp</option>
                              <option value="rust">rust</option>
                              <option value="bash">bash</option>
                              <option value="sql">sql</option>
                            </select>
                          )}
                          <button
                            type="button"
                            onClick={() => removeBlock(block.id)}
                            aria-label="Remove block"
                            className="text-[#666666] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {block.type === 'image' ? (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="url"
                            value={block.url ?? ''}
                            onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                            placeholder="https://... or /src/assets/images/..."
                            className="border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={block.caption ?? ''}
                            onChange={(e) => updateBlock(block.id, { caption: e.target.value })}
                            placeholder="Figure caption"
                            className="border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs"
                          />
                        </div>
                      ) : block.type === 'heading' ? (
                        <input
                          type="text"
                          value={block.text}
                          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                          placeholder="Section heading..."
                          className="w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 font-serif text-base"
                        />
                      ) : (
                        <textarea
                          rows={block.type === 'code' ? 5 : 3}
                          value={block.text}
                          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                          placeholder={
                            block.type === 'code'
                              ? 'Paste reproducible code snippet...'
                              : block.type === 'quote'
                                ? 'Highlight quote...'
                                : 'Write paragraph prose...'
                          }
                          className={`w-full border border-[#D8D3C8] bg-[#FFFEFA] p-2.5 text-sm ${
                            block.type === 'code' ? 'font-mono text-xs' : ''
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-[#E8E5DF] pt-5">
            <button
              type="button"
              disabled={saving}
              onClick={() => handlePersist('Draft')}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#171717] bg-transparent px-5 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                handlePersist(currentUser.role === 'faculty' ? 'Published' : 'Pending Approval')
              }
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#171717] bg-[#171717] px-5 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {currentUser.role === 'faculty' ? 'Publish Immediately' : 'Submit for Approval'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
