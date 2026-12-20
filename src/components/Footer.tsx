import { ArrowUp } from 'lucide-react';

interface FooterProps {
  showReviews: boolean;
  backendEnabled: boolean;
}

export function Footer({ showReviews, backendEnabled }: FooterProps) {
  return (
    <footer
      id="about"
      className="border-t border-[#E8E5DF] bg-[#FBF9F5] py-12 text-xs text-[#666666]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 border-b border-[#E8E5DF] pb-8 text-center md:flex-row md:text-left">
          <div>
            <p className="font-serif text-lg tracking-[0.18em] text-[#171717]">THE INKLINE</p>
            <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#525252]">
              Editorial — CSE · Kumaraguru College of Technology
            </p>
            <p className="mt-2 max-w-md text-[#666666]">
              Stories, ideas and perspectives from our student and faculty community.
            </p>
          </div>

          <nav
            aria-label="Footer quick links"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
          >
            <a href="#event-reports" className="transition-colors hover:text-[#171717]">
              Events
            </a>
            <a href="#featured-story" className="transition-colors hover:text-[#171717]">
              Featured
            </a>
            <a href="#articles" className="transition-colors hover:text-[#171717]">
              Articles
            </a>
            {backendEnabled && (
              <>
                <a href="#department-news" className="transition-colors hover:text-[#171717]">
                  Circulars
                </a>
                <a href="#achievements" className="transition-colors hover:text-[#171717]">
                  Honors
                </a>
              </>
            )}
            {showReviews && (
              <a href="#reviews" className="transition-colors hover:text-[#171717]">
                Reviews
              </a>
            )}
          </nav>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-[11px] text-[#666666] sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <span>Department of Computer Science and Engineering · Student &amp; Faculty Desk</span>
            <span>Developed by Distrobytez</span>
          </div>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 border border-[#D8D3C8] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#171717] transition-colors hover:border-[#171717]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
