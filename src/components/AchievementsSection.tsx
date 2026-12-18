import { Award, CheckCircle2, ExternalLink, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AchievementCategory, AuthUser, StudentAchievement } from '../types/editorial';
import { sanitizeExternalUrl } from '../utils/platform';
import { submitAchievement } from '../services/api';

interface AchievementsSectionProps {
  achievements: StudentAchievement[];
  currentUser: AuthUser | null;
  onAchievementAdded: (achievement: StudentAchievement) => void;
  onRequireAuth: () => void;
}

const CATEGORIES: AchievementCategory[] = [
  'Hackathon',
  'Research',
  'Certification',
  'Internship',
  'Project',
  'Competition',
  'Open Source',
];

export function AchievementsSection({
  achievements,
  currentUser,
  onAchievementAdded,
  onRequireAuth,
}: AchievementsSectionProps) {
  const [filterCat, setFilterCat] = useState<'All' | AchievementCategory>('All');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState<AchievementCategory>('Hackathon');
  const [dateLabel, setDateLabel] = useState('October 2026');
  const [description, setDescription] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const verifiedList = achievements.filter(
    (a) => a.verificationStatus === 'Verified' && (filterCat === 'All' || a.category === filterCat),
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setStatusMsg('');
    try {
      const res = await submitAchievement({
        title,
        organization,
        category,
        dateLabel,
        description,
        evidenceUrl,
      });
      onAchievementAdded(res.achievement);
      setTitle('');
      setOrganization('');
      setDescription('');
      setEvidenceUrl('');
      setShowForm(false);
      setStatusMsg(
        res.achievement.verificationStatus === 'Verified'
          ? 'Achievement verified and published.'
          : 'Achievement submitted for faculty verification.',
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to submit achievement.');
    }
  };

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col gap-4 border-b border-[#E8E5DF] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Faculty-Verified Honors ·{' '}
            <span className="font-mono tabular-nums text-[#525252]">
              {verifiedList.length} verified
            </span>
          </p>
          <h2
            id="achievements-title"
            className="mt-1 font-serif text-2xl font-normal text-[#171717] sm:text-3xl"
          >
            Student Achievement Showcase
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              onRequireAuth();
              return;
            }
            setShowForm((prev) => !prev);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 border border-[#171717] bg-transparent px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showForm ? 'Close Form' : 'Submit Achievement'}</span>
        </button>
      </div>

      {statusMsg && (
        <p role="status" className="mt-4 text-xs text-[#4D5E3C]">
          {statusMsg}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 border border-[#E8E5DF] bg-[#FBF9F5] p-5 sm:p-6"
        >
          <h3 className="font-serif text-xl font-normal text-[#171717]">
            Submit Achievement for Verification
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ach-title"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Achievement Title
              </label>
              <input
                id="ach-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Finalist — ACM ICPC Regional"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="ach-org"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Issuing Organization / Conference
              </label>
              <input
                id="ach-org"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. ACM India / IEEE"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="ach-cat"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Category
              </label>
              <select
                id="ach-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as AchievementCategory)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ach-date"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Month &amp; Year
              </label>
              <input
                id="ach-date"
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="ach-desc"
              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
            >
              Summary &amp; Technical Impact
            </label>
            <textarea
              id="ach-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full border border-[#D8D3C8] bg-[#FFFEFA] p-3 text-sm"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="ach-url"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Certificate / Repository Proof URL
              </label>
              <input
                id="ach-url"
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] border border-[#171717] bg-[#171717] px-5 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717]"
            >
              Submit Record
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`min-h-[36px] border px-3 py-1 text-xs font-medium transition-colors ${
              filterCat === cat
                ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {verifiedList.map((ach) => {
          const safeLink = sanitizeExternalUrl(ach.evidenceUrl);
          return (
            <article
              key={ach.id}
              className="flex flex-col justify-between border border-[#E8E5DF] bg-[#FFFEFA] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[#C9C3B8] hover:shadow-[0_10px_26px_rgba(23,23,23,0.05)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.12em]">
                  <span className="text-[#B45309]">{ach.category}</span>
                  <span className="inline-flex items-center gap-1 text-[#4D5E3C]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-normal text-[#171717]">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs text-[#666666]">
                  {ach.studentName} ({ach.rollNo}) · {ach.organization}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#525252]">{ach.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E8E5DF] pt-3 text-[11px] text-[#666666]">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Award className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                  <span>{ach.dateLabel}</span>
                </span>
                {safeLink && (
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[#171717] pb-0.5 text-[#171717]"
                  >
                    <span>Credential</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
