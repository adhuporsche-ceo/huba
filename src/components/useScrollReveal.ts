import { useEffect, type RefObject } from 'react';

export function useScrollReveal(
  rootRef: RefObject<HTMLElement | null>,
  refreshKey?: string,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const items = root.querySelectorAll<HTMLElement>('[data-blog-reveal]');
    root.dataset.motionReady = 'true';

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return () => {
        delete root.dataset.motionReady;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );

    items.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      delete root.dataset.motionReady;
    };
  }, [rootRef, refreshKey]);
}
