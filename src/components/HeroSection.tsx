import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  publishedCount?: number;
  eventsCount?: number;
  honorsCount?: number;
  averageRating?: number | string;
}

export function HeroSection({
  publishedCount = 4,
  eventsCount = 4,
  honorsCount = 0,
  averageRating = 0,
}: HeroSectionProps) {
  const numericRating = Number(averageRating);
  return (
    <section
      id="home"
      className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-10 pt-10 text-center sm:px-6 sm:pb-14 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-16"
    >
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <span className="hidden h-px w-10 bg-[#D8D3C8] sm:inline-block" aria-hidden="true" />
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#666666]">
          The Inkline Editorial · CSE — KCT
        </p>
        <span className="hidden h-px w-10 bg-[#D8D3C8] sm:inline-block" aria-hidden="true" />
      </div>

      <h1 className="mx-auto mt-4 max-w-3xl text-balance font-serif text-4xl font-normal leading-[1.12] tracking-[-0.01em] text-[#171717] sm:text-5xl lg:text-[3.5rem]">
        Ideas worth sharing. Stories worth reading.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#595959] sm:mt-5 sm:text-[1.0625rem]">
        A space for student voices, thoughtful essays, campus stories, and engineering
        perspectives from the Department of Computer Science and Engineering.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <a
          href="#event-reports"
          className="group inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#171717] bg-[#171717] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors duration-150 hover:bg-transparent hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
        >
          <span>Explore Event Reports</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
        <a
          href="#featured-story"
          className="inline-flex min-h-[44px] items-center justify-center border border-[#D8D3C8] bg-transparent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#171717] transition-colors duration-150 hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
        >
          Read Featured Story
        </a>
      </div>

      <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 divide-x divide-y divide-[#E8E5DF] border border-[#E8E5DF] bg-[#FBF9F5]/75 sm:mt-12 sm:grid-cols-4 sm:divide-y-0">
        <div className="px-4 py-3.5 text-center">
          <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#666666]">
            Published Essays
          </dt>
          <dd className="mt-1 font-serif text-xl tabular-nums text-[#171717] sm:text-2xl">
            {String(publishedCount).padStart(2, '0')}
          </dd>
        </div>
        <div className="px-4 py-3.5 text-center">
          <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#666666]">
            Event Reports
          </dt>
          <dd className="mt-1 font-serif text-xl tabular-nums text-[#171717] sm:text-2xl">
            {String(eventsCount).padStart(2, '0')}
          </dd>
        </div>
        <div className="px-4 py-3.5 text-center">
          <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#666666]">
            Verified Honors
          </dt>
          <dd className="mt-1 font-serif text-xl tabular-nums text-[#171717] sm:text-2xl">
            {String(honorsCount).padStart(2, '0')}
          </dd>
        </div>
        <div className="px-4 py-3.5 text-center">
          <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#666666]">
            Community Rating
          </dt>
          <dd className="mt-1 font-serif text-xl tabular-nums text-[#171717] sm:text-2xl">
            {Number.isFinite(numericRating) && numericRating > 0
              ? `${numericRating.toFixed(1)} ★`
              : '—'}
          </dd>
        </div>
      </dl>
    </section>
  );
}
