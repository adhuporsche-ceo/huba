import { ArrowUpRight, Award, Info } from 'lucide-react';
import { useState } from 'react';
import type { Article, DeveloperRanking, StudentProfile } from '../types/editorial';

interface DeveloperOfMonthSectionProps {
  rankings: DeveloperRanking[];
  authors: StudentProfile[];
  articles: Article[];
  onOpenAuthor: (author: StudentProfile) => void;
  onSelectArticle: (article: Article) => void;
}

export function DeveloperOfMonthSection({
  rankings,
  authors,
  articles,
  onOpenAuthor,
  onSelectArticle,
}: DeveloperOfMonthSectionProps) {
  const [showCriteria, setShowCriteria] = useState(false);

  const leader = rankings[0];
  const maxScore = Math.max(1, ...rankings.slice(0, 4).map((r) => r.score));
  const leaderProfile = authors.find((a) => a.id === leader?.authorId);
  const mostReadArticle = [...articles]
    .filter((a) => !a.status || a.status === 'Published')
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];

  if (!leader) return null;

  return (
    <section
      id="developer-spotlight"
      aria-labelledby="developer-spotlight-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col gap-3 border-b border-[#E8E5DF] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Department Recognition
          </p>
          <h2
            id="developer-spotlight-title"
            className="mt-1 font-serif text-2xl font-normal text-[#171717] sm:text-3xl"
          >
            Developer of the Month &amp; Contributors
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowCriteria((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#D8D3C8] px-3 py-1.5 text-xs text-[#525252] hover:border-[#171717] hover:text-[#171717]"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showCriteria ? 'Hide Ranking Criteria' : 'Transparent Scoring Formula'}</span>
        </button>
      </div>

      {showCriteria && (
        <div className="mt-4 border border-[#E8E5DF] bg-[#FBF9F5] p-4 text-xs leading-relaxed text-[#525252]">
          <strong className="text-[#171717]">Anti-Manipulation Ranking Formula:</strong> Score =
          (Published Articles × 15) + (Unique Authenticated Likes × 4) + (Faculty-Verified
          Achievements × 12) + (Unique Article Views capped at 2,000 × 0.15). Duplicate views and
          unverified submissions are excluded automatically.
        </div>
      )}

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Highlighted Leader Card */}
        <article className="flex flex-col justify-between border border-[#171717] bg-[#FBF9F5] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-[#B45309]">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>#01 Spotlight · {leader.badgeTitle}</span>
              </span>
              <span className="font-mono tabular-nums text-[#171717]">{leader.score} pts</span>
            </div>

            <h3 className="mt-4 font-serif text-3xl font-normal text-[#171717]">{leader.name}</h3>
            <p className="mt-1 font-mono text-xs text-[#666666]">
              {leader.rollNo} · {leader.academicYear}
            </p>
            <p className="mt-3 text-sm text-[#525252]">
              Notable publication: <span className="italic text-[#171717]">{leader.topArticleTitle}</span>
            </p>
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-3 gap-3 border-y border-[#E8E5DF] py-3 text-center">
              <div>
                <span className="block font-serif text-xl tabular-nums text-[#171717]">
                  {leader.publishedCount}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#666666]">
                  Articles
                </span>
              </div>
              <div>
                <span className="block font-serif text-xl tabular-nums text-[#171717]">
                  {leader.totalLikes}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#666666]">
                  Likes
                </span>
              </div>
              <div>
                <span className="block font-serif text-xl tabular-nums text-[#171717]">
                  {leader.verifiedAchievements}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#666666]">
                  Verified Honors
                </span>
              </div>
            </div>

            {leaderProfile && (
              <button
                type="button"
                onClick={() => onOpenAuthor(leaderProfile)}
                className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 border border-[#171717] bg-[#171717] px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] transition-colors duration-150 hover:bg-transparent hover:text-[#171717]"
              >
                <span>View Author Portfolio</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </article>

        {/* Contributor Leaderboard + Most Read */}
        <div className="flex flex-col justify-between gap-5 lg:col-span-7">
          <div className="border border-[#E8E5DF] bg-[#FFFEFA]">
            <div className="border-b border-[#E8E5DF] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
              Top Departmental Contributors
            </div>
            <div className="divide-y divide-[#E8E5DF]">
              {rankings.slice(0, 4).map((entry, idx) => {
                const profile = authors.find((a) => a.id === entry.authorId);
                const barWidth = Math.max(8, Math.round((entry.score / maxScore) * 100));
                return (
                  <div
                    key={entry.authorId}
                    className="px-5 py-3.5 transition-colors duration-150 hover:bg-[#FBF9F5]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs tabular-nums text-[#666666]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          {profile ? (
                            <button
                              type="button"
                              onClick={() => onOpenAuthor(profile)}
                              className="text-left font-serif text-base text-[#171717] underline decoration-[#D8D3C8] underline-offset-4 hover:decoration-[#171717]"
                            >
                              {entry.name}
                            </button>
                          ) : (
                            <p className="font-serif text-base text-[#171717]">{entry.name}</p>
                          )}
                          <p className="font-mono text-[11px] tabular-nums text-[#666666]">
                            {entry.rollNo} · {entry.publishedCount} articles · {entry.totalViews} views
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-medium tabular-nums text-[#171717]">
                        {entry.score} pts
                      </span>
                    </div>
                    <div className="mt-2.5 h-[2px] w-full bg-[#E8E5DF]" aria-hidden="true">
                      <div
                        className="h-full bg-[#171717] transition-[width] duration-300"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {mostReadArticle && (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E8E5DF] bg-[#F7F4EE] p-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666] tabular-nums">
                  Most Read Article This Month · {mostReadArticle.views ?? 0} views
                </p>
                <p className="mt-1 font-serif text-lg text-[#171717]">{mostReadArticle.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectArticle(mostReadArticle)}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-[#171717] px-4 py-2 text-xs font-medium text-[#171717] transition-colors duration-150 hover:bg-[#171717] hover:text-[#FFFEFA]"
              >
                <span>Read</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
