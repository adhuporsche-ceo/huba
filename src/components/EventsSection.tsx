import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import type { EventFilterCategory, EventReport } from '../types/editorial';
import { filterEventsByCategory } from '../utils/contentFilters';
import { EditorialImage } from './EditorialImage';

interface EventsSectionProps {
  events: EventReport[];
  onSelectEvent: (event: EventReport) => void;
}

const EVENT_FILTERS: EventFilterCategory[] = [
  'All',
  'Cybersecurity',
  'Academic Excellence',
  'Algorithms',
  'Student Engagement',
  'Faculty Engagement',
];

export function EventsSection({ events, onSelectEvent }: EventsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<EventFilterCategory>('All');
  const filteredEvents = filterEventsByCategory(events, activeFilter);

  return (
    <section
      id="event-reports"
      aria-labelledby="event-reports-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] bg-transparent px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Department Highlights
          </p>
          <h2
            id="event-reports-title"
            className="mt-2 text-balance font-serif text-3xl font-normal leading-tight text-[#171717] sm:text-4xl"
          >
            Events &amp; Experiences
          </h2>
        </div>

        <div className="flex items-baseline gap-2.5 sm:text-right">
          <strong className="font-serif text-3xl font-normal tabular-nums text-[#171717] sm:text-4xl">
            {String(filteredEvents.length).padStart(2, '0')}
          </strong>
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
            Featured Events
          </span>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div
        role="group"
        aria-label="Filter events by topic"
        className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E8E5DF] pb-5"
      >
        {EVENT_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              aria-pressed={isActive}
              className={`min-h-[40px] shrink-0 whitespace-nowrap border px-4 py-2 text-xs font-medium tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
                isActive
                  ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                  : 'border-[#E8E5DF] bg-transparent text-[#525252] hover:border-[#171717] hover:text-[#171717]'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <div
        data-testid="events-grid"
        className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6"
      >
        {filteredEvents.map((event) => (
          <article
            key={event.id}
            className="group relative flex flex-col overflow-hidden border border-[#E8E5DF] bg-[#FBF9F5]/85 p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#C9C3B8] hover:shadow-[0_14px_34px_rgba(23,23,23,0.06)] sm:p-7"
          >
            <div
              className="absolute inset-x-0 top-0 h-[2px] opacity-85 transition-opacity duration-200 group-hover:opacity-100"
              style={{ backgroundColor: event.accent }}
              aria-hidden="true"
            />
            <div className="flex items-center justify-between gap-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
              <span className="font-mono tabular-nums">
                {event.number} / {String(events.length).padStart(2, '0')}
              </span>
              <span className="text-right" style={{ color: event.accent }}>
                {event.category}
              </span>
            </div>

            {event.images?.[0] && (
              <EditorialImage
                src={event.images[0].src}
                alt={event.images[0].caption}
                fallbackTitle={event.title}
                aspectClass="mt-5 aspect-[3/2]"
                fit="contain"
              />
            )}

            <div
              className="my-5 flex h-12 w-12 items-center justify-center rounded-full border font-serif text-xl transition-transform duration-200 group-hover:scale-105"
              style={{
                color: event.accent,
                borderColor: `${event.accent}44`,
              }}
              aria-hidden="true"
            >
              {event.symbol}
            </div>

            <div className="flex-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                Event on {event.headingDate}
              </p>
              <h3 className="mt-2 font-serif text-2xl font-normal leading-snug text-[#171717]">
                {event.title}
              </h3>
              <p className="mt-1 text-sm font-medium" style={{ color: event.accent }}>
                {event.subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">{event.description}</p>

              {/* Zero-pill static metadata */}
              <p className="mt-4 text-xs leading-relaxed text-[#666666]">
                {event.tags.join(' · ')}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E8E5DF] pt-5">
              <div>
                <strong className="block font-serif text-2xl font-normal tabular-nums text-[#171717]">
                  {event.participants ?? '—'}
                </strong>
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#666666]">
                  Participants
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectEvent(event)}
                className="group/btn inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border border-[#171717] bg-transparent px-4 py-2 text-xs font-medium tracking-[0.06em] text-[#171717] transition-colors duration-150 hover:bg-[#171717] hover:text-[#FFFEFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
              >
                <span>Explore Report</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E5DF] pt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
        <span>Knowledge · Innovation · Experience</span>
        <span>KCT / CSE</span>
      </div>
    </section>
  );
}
