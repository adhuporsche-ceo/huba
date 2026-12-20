import { Bell, LogOut, Menu, PenSquare, Search, ShieldCheck, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuthUser } from '../types/editorial';

interface HeaderProps {
  currentUser: AuthUser | null;
  activeView: 'editorial' | 'student-desk' | 'faculty-console';
  backendEnabled: boolean;
  showReviews: boolean;
  unreadNotifications: number;
  onSelectView: (view: 'editorial' | 'student-desk' | 'faculty-console') => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenStudio: () => void;
  onWriteReviewClick: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#event-reports', label: 'Events' },
  { href: '#featured-story', label: 'Featured' },
  { href: '#articles', label: 'Articles' },
  { href: '#department-news', label: 'Department' },
  { href: '#reviews', label: 'Reviews' },
];

export function Header({
  currentUser,
  activeView,
  backendEnabled,
  showReviews,
  unreadNotifications,
  onSelectView,
  onOpenSearch,
  onOpenNotifications,
  onOpenAuth,
  onSignOut,
  onOpenStudio,
  onWriteReviewClick,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, [activeView]);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
    if (activeView !== 'editorial') {
      onSelectView('editorial');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E5DF] bg-[#FFFEFA]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Site brand */}
        <a
          href="#home"
          onClick={() => onSelectView('editorial')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
          aria-label="The Inkline home"
        >
          <img
            src="/inkline-mark.svg"
            alt=""
            aria-hidden="true"
            className="h-9 w-9 shrink-0 object-contain"
          />
          <span className="font-serif text-lg font-medium tracking-[0.14em] uppercase sm:text-[1.25rem]">
            The Inkline
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links (Desktop / Laptop) */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {NAV_LINKS.filter(
            (link) =>
              (showReviews || link.href !== '#reviews') &&
              (backendEnabled || link.href !== '#department-news'),
          ).map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick}
              className="shrink-0 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252] transition-colors duration-150 hover:text-[#171717] hover:underline hover:underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Search, Workspace, Account, Share Review + Mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search articles"
            title="Search articles (Ctrl+K)"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#E8E5DF] text-[#171717] transition-colors duration-150 hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          {backendEnabled && currentUser && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Notifications, ${unreadNotifications} unread`}
              className="relative inline-flex h-10 w-10 items-center justify-center border border-[#E8E5DF] text-[#171717] transition-colors hover:border-[#171717]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center bg-[#171717] px-1 font-mono text-[10px] text-[#FFFEFA]">
                  {unreadNotifications}
                </span>
              )}
            </button>
          )}

          {backendEnabled && currentUser ? (
            <div className="hidden items-center gap-2 md:flex">
              {currentUser.role === 'student' && (
                <>
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#D8D3C8] px-3 text-xs font-medium text-[#171717] hover:border-[#171717]"
                  >
                    <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Write</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectView(activeView === 'student-desk' ? 'editorial' : 'student-desk')
                    }
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 text-xs font-medium ${
                      activeView === 'student-desk'
                        ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                        : 'border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA]'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Student Desk</span>
                  </button>
                </>
              )}

              {currentUser.role === 'faculty' && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectView(
                      activeView === 'faculty-console' ? 'editorial' : 'faculty-console',
                    )
                  }
                  className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 text-xs font-medium ${
                    activeView === 'faculty-console'
                      ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                      : 'border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#FFFEFA]'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Faculty Console</span>
                </button>
              )}

              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#E8E5DF] text-[#525252] hover:border-[#171717] hover:text-[#171717]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : backendEnabled ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden h-10 shrink-0 items-center whitespace-nowrap border border-[#D8D3C8] px-3.5 text-xs font-medium tracking-[0.06em] text-[#171717] transition-colors hover:border-[#171717] md:inline-flex"
            >
              Sign In
            </button>
          ) : null}

          {showReviews && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (activeView !== 'editorial') onSelectView('editorial');
                onWriteReviewClick();
              }}
              className="hidden h-10 shrink-0 whitespace-nowrap border border-[#171717] bg-[#171717] px-3.5 text-xs font-medium tracking-[0.06em] text-[#FFFEFA] transition-colors duration-150 hover:bg-transparent hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] sm:inline-flex sm:items-center"
            >
              Share Review
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#E8E5DF] text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-panel"
          className="border-t border-[#E8E5DF] bg-[#FFFEFA] px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#E8E5DF]">
            {NAV_LINKS.filter(
              (link) =>
                (showReviews || link.href !== '#reviews') &&
                (backendEnabled || link.href !== '#department-news'),
            ).map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="flex min-h-[44px] items-center justify-between py-2.5 text-sm font-medium uppercase tracking-[0.12em] text-[#171717]"
              >
                <span>{link.label}</span>
                <span aria-hidden="true" className="text-[#737373]">
                  ↗
                </span>
              </a>
            ))}
          </nav>

          {backendEnabled && (
            <div className="mt-4 space-y-2 border-t border-[#E8E5DF] pt-4">
              {currentUser ? (
                <>
                  {currentUser.role === 'student' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenStudio();
                        }}
                        className="min-h-[44px] border border-[#D8D3C8] px-3 text-xs font-medium text-[#171717]"
                      >
                        Write Article
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onSelectView('student-desk');
                        }}
                        className="min-h-[44px] border border-[#171717] px-3 text-xs font-medium text-[#171717]"
                      >
                        Student Desk
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSelectView('faculty-console');
                      }}
                      className="min-h-[44px] w-full border border-[#171717] px-4 text-xs font-medium text-[#171717]"
                    >
                      Open Faculty Console
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignOut();
                    }}
                    className="min-h-[44px] w-full border border-[#E8E5DF] px-4 text-xs font-medium text-[#525252]"
                  >
                    Sign Out ({currentUser.name})
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="min-h-[44px] w-full border border-[#171717] px-4 text-xs font-medium uppercase tracking-[0.1em] text-[#171717]"
                >
                  Student / Faculty Sign In
                </button>
              )}

              {showReviews && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSelectView('editorial');
                    onWriteReviewClick();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center border border-[#171717] bg-[#171717] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] sm:hidden"
                >
                  Share Review
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {activeView === 'editorial' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-transparent"
        >
          <div
            className="h-full bg-[#171717] transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}
    </header>
  );
}
