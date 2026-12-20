import { ArrowRight, Clock, Search, Sparkles, TrendingUp, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Article } from '../types/editorial';
import { ALL_BLOG_CATEGORIES, rankArticlesLexical } from '../utils/platform';
import { semanticSearchArticles } from '../services/api';

interface SmartSearchModalProps {
  isOpen: boolean;
  articles: Article[];
  trendingTopics: string[];
  backendEnabled: boolean;
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
}

const RECENT_SEARCH_KEY = 'inkline_recent_searches_v1';

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as string[]).slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function SmartSearchModal({
  isOpen,
  articles,
  trendingTopics,
  backendEnabled,
  onClose,
  onSelectArticle,
}: SmartSearchModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [results, setResults] = useState<Article[]>(articles);
  const [searchMode, setSearchMode] = useState<'lexical' | 'ai'>('lexical');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return trendingTopics.slice(0, 6);
    const pool = new Set<string>();
    for (const a of articles) {
      if (a.title.toLowerCase().includes(trimmed)) pool.add(a.title);
      for (const tag of a.tags ?? []) {
        if (tag.toLowerCase().includes(trimmed)) pool.add(tag);
      }
      if (a.author.toLowerCase().includes(trimmed)) pool.add(a.author);
    }
    return [...pool].slice(0, 5);
  }, [articles, query, trendingTopics]);

  useEffect(() => {
    if (!isOpen) return;
    const immediate = rankArticlesLexical(articles, query, category);
    setResults(immediate);
    setAiSummary(null);
    setSearchMode('lexical');

    const trimmed = query.trim();
    if (!backendEnabled || trimmed.length < 3) return;

    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await semanticSearchArticles({ query: trimmed, category });
        setResults(res.results);
        setSearchMode(res.mode);
        setAiSummary(res.aiSummary);
      } catch {
        // Keep immediate lexical results on failure
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [isOpen, articles, query, category, backendEnabled]);

  if (!isOpen) return null;

  const persistSearchTerm = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    const next = [clean, ...recentSearches.filter((s) => s !== clean)].slice(0, 6);
    setRecentSearches(next);
    try {
      window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#171717]/75 p-3 pt-10 backdrop-blur-sm sm:p-6 sm:pt-14"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="smart-search-title"
        className="inkline-modal-enter w-full max-w-4xl border border-[#E8E5DF] bg-[#FFFEFA] text-[#171717] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E8E5DF] px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              {backendEnabled ? 'Smart Archive Discovery' : 'Local Archive Search'}
            </p>
            <h2 id="smart-search-title" className="font-serif text-xl font-normal text-[#171717]">
              Search Articles, Authors &amp; CSE Topics
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E5DF] text-[#171717] hover:border-[#171717]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#E8E5DF] bg-[#FBF9F5] p-5 sm:px-7">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') persistSearchTerm(query);
                }}
                placeholder="Try 'Raft consensus', 'wireless WPA3', 'Rohan', or 'AI governance'..."
                aria-label="Search articles by title, keywords, author, or tags"
                className="min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] pl-10 pr-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter search by category"
              className="min-h-[44px] border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none sm:w-56"
            >
              <option value="All">All CSE Categories</option>
              {ALL_BLOG_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Category Buttons */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['All', 'Artificial Intelligence', 'Cybersecurity', 'Cloud Computing', 'Data Structures and Algorithms', 'Web Development'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    category === cat
                      ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                      : 'border-[#E8E5DF] bg-[#FFFEFA] text-[#525252] hover:border-[#171717]'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          {/* Trending Topics & Recent Searches */}
          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E8E5DF] pt-3 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{query.trim() ? 'Suggestions' : 'Trending Topics'}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestions.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setQuery(topic);
                      persistSearchTerm(topic);
                    }}
                    className="border-b border-[#D8D3C8] pb-0.5 text-xs text-[#171717] hover:border-[#171717]"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {recentSearches.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recent Searches</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setQuery(item)}
                      className="border border-[#E8E5DF] bg-[#FFFEFA] px-2 py-0.5 text-xs text-[#525252] hover:border-[#171717] hover:text-[#171717]"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[54vh] overflow-y-auto p-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-xs text-[#666666]">
            <span>
              {searching
                ? 'Analyzing technical relevance...'
                : `${results.length} ${results.length === 1 ? 'article' : 'articles'} matched`}
            </span>
            {searchMode === 'ai' && (
              <span className="inline-flex items-center gap-1.5 text-[#6D28D9]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Semantic Match Active</span>
              </span>
            )}
          </div>

          {aiSummary && (
            <p className="mb-4 border border-[#E8E5DF] bg-[#FBF9F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#525252]">
              {aiSummary}
            </p>
          )}

          {results.length === 0 ? (
            <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-6 text-center text-sm text-[#525252]">
              No matching articles found. Try clearing your category filter or searching a broader
              CSE keyword.
            </div>
          ) : (
            <div className="divide-y divide-[#E8E5DF] border-t border-[#E8E5DF]">
              {results.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                      {article.category} · {article.readTime} · {article.author}
                    </p>
                    <h3 className="mt-1 font-serif text-lg font-normal text-[#171717]">
                      {article.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525252]">
                      {article.excerpt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      persistSearchTerm(query);
                      onSelectArticle(article);
                      onClose();
                    }}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-[#171717] px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#171717] hover:text-[#FFFEFA]"
                  >
                    <span>Read</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
