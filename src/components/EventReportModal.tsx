import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { EventReport } from '../types/editorial';
import { EditorialImage } from './EditorialImage';

interface EventReportModalProps {
  event: EventReport | null;
  onClose: () => void;
}

export function EventReportModal({ event, onClose }: EventReportModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!event) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#FFFEFA]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255, 254, 250, 0.78), rgba(255, 254, 250, 0.78)), url('/src/assets/images/back1.png')",
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        backgroundSize: 'cover',
      }}
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className="inkline-modal-enter relative min-h-screen w-full bg-transparent p-5 text-[#171717] sm:p-8 lg:p-12"
      >
        <div className="sticky top-0 z-10 -mx-5 -mt-5 flex items-center justify-between gap-4 border-b border-[#E8E5DF] bg-[#FFFEFA]/95 px-5 py-4 backdrop-blur-sm sm:-mx-8 sm:-mt-8 sm:px-8 sm:py-5 lg:-mx-12 lg:-mt-12 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
            {event.category} · Event {event.number}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close report"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8E5DF] bg-[#FFFEFA] text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6">
          <div
            className="font-serif text-4xl leading-none"
            style={{ color: event.accent }}
            aria-hidden="true"
          >
            {event.symbol}
          </div>
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-[#666666]">
            {event.eventDate}
          </p>
          <h2
            id="event-modal-title"
            className="mt-2 text-balance font-serif text-3xl font-normal leading-tight text-[#171717] sm:text-4xl"
          >
            {event.title}
          </h2>
          <p className="mt-1.5 text-base font-medium" style={{ color: event.accent }}>
            {event.subtitle}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
              <strong className="block font-serif text-2xl font-normal tabular-nums text-[#171717]">
                {event.participants ?? 'Not specified'}
              </strong>
              <span className="text-xs text-[#666666]">Participants</span>
            </div>
            <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-4">
              <strong className="block font-serif text-lg font-normal text-[#171717] sm:text-xl">
                {event.audience}
              </strong>
              <span className="text-xs text-[#666666]">Audience</span>
            </div>
          </div>

          <dl className="mt-5 space-y-2 border border-[#E8E5DF] bg-[#F7F4EE] p-4 text-sm text-[#525252]">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="font-semibold text-[#171717]">Resource person:</dt>
              <dd>{event.speaker}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="font-semibold text-[#171717]">Designation:</dt>
              <dd>{event.designation}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="font-semibold text-[#171717]">Venue:</dt>
              <dd>{event.location}</dd>
            </div>
          </dl>

          <p className="mt-5 text-base leading-relaxed text-[#525252]">{event.description}</p>

          {event.images && event.images.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-4">
              {event.images.map((image) => (
                <figure key={image.src} className="border border-[#E8E5DF] bg-[#F5F2EA]">
                  <EditorialImage
                    src={image.src}
                    alt={image.caption}
                    fallbackTitle={event.title}
                    aspectClass="aspect-[16/9]"
                    fit="contain"
                  />
                  <figcaption className="border-t border-[#E8E5DF] px-3 py-2 font-serif text-xs italic text-[#595959]">
                    {image.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <div className="mt-6 divide-y divide-[#E8E5DF] border-t border-[#E8E5DF]">
            {event.sections.map((section, idx) => (
              <section key={section.heading} className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[40px_1fr] sm:gap-4">
                <span
                  className="font-mono text-xs font-medium tabular-nums"
                  style={{ color: event.accent }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-serif text-lg font-normal text-[#171717]">
                    {section.heading}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525252]">{section.body}</p>
                </div>
              </section>
            ))}
          </div>

          <p className="mt-4 border-t border-[#E8E5DF] pt-4 text-xs text-[#666666]">
            Topics: {event.tags.join(' · ')}
          </p>

          <div className="mt-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center border border-[#171717] bg-[#171717] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors hover:bg-transparent hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
            >
              Close Report
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
