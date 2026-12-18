import { Calendar, ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { DepartmentAnnouncement } from '../types/editorial';
import { sanitizeExternalUrl } from '../utils/platform';

interface DepartmentNewsSectionProps {
  announcements: DepartmentAnnouncement[];
}

export function DepartmentNewsSection({ announcements }: DepartmentNewsSectionProps) {
  const [statusTab, setStatusTab] = useState<'Upcoming' | 'Archived'>('Upcoming');
  const filtered = announcements.filter((a) => a.status === statusTab);

  return (
    <section
      id="department-news"
      aria-labelledby="dept-news-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col gap-4 border-b border-[#E8E5DF] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Department Circulars &amp; Calendar
          </p>
          <h2
            id="dept-news-title"
            className="mt-1 font-serif text-2xl font-normal text-[#171717] sm:text-3xl"
          >
            News, Workshops &amp; Symposia
          </h2>
        </div>

        <div role="group" aria-label="Filter announcements" className="flex gap-2">
          {(['Upcoming', 'Archived'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              aria-pressed={statusTab === tab}
              className={`min-h-[40px] border px-4 py-1.5 text-xs font-medium tracking-[0.06em] transition-colors ${
                statusTab === tab
                  ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                  : 'border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-[#666666]">No {statusTab.toLowerCase()} announcements.</p>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((item) => {
            const safeRegUrl = sanitizeExternalUrl(item.registrationUrl);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-[#E8E5DF] bg-[#FBF9F5] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[#C9C3B8] hover:shadow-[0_10px_26px_rgba(23,23,23,0.05)] sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                    <span className="text-[#0E7490]">{item.kind}</span>
                    <span className="font-mono tabular-nums">{item.dateLabel}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-normal text-[#171717]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">{item.summary}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E5DF] pt-4 text-xs text-[#666666]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.venue}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.eventDateISO}</span>
                    </span>
                  </div>

                  {safeRegUrl && item.status === 'Upcoming' && (
                    <a
                      href={safeRegUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 border-b border-[#171717] pb-0.5 font-medium text-[#171717] hover:opacity-70"
                    >
                      <span>Register</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
