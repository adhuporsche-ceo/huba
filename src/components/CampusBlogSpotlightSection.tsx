import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Article } from '../types/editorial';
import { EditorialImage } from './EditorialImage';
import './CampusBlogSpotlightSection.css';

interface CampusBlogSpotlightSectionProps {
  articles: Article[];
  onReadArticle: (article: Article) => void;
}

const pageTurnVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    rotateY: direction > 0 ? -82 : 82,
    x: direction > 0 ? 20 : -20,
    scale: 0.985,
  }),
  center: { opacity: 1, rotateY: 0, x: 0, scale: 1 },
  exit: (direction: number) => ({
    opacity: 0,
    rotateY: direction > 0 ? 82 : -82,
    x: direction > 0 ? -20 : 20,
    scale: 0.985,
  }),
};

const copyTurnVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 22 : -22,
    y: 12,
    rotateX: direction > 0 ? -2 : 2,
  }),
  center: { opacity: 1, x: 0, y: 0, rotateX: 0 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -14 : 14,
    y: -8,
    rotateX: direction > 0 ? 1 : -1,
  }),
};

export function CampusBlogSpotlightSection({
  articles,
  onReadArticle,
}: CampusBlogSpotlightSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const storyButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrollChapterRef = useRef<number | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState(0);
  const [turnDirection, setTurnDirection] = useState(1);
  const visibleArticles = articles.slice(0, 4);
  const swipeProgress = useMotionValue(0);
  const swipeX = useTransform(swipeProgress, [-1, 0, 1], [-44, 0, 44]);
  const swipeRotateY = useTransform(swipeProgress, [-1, 0, 1], [9, 0, -9]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: chapterScrollProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  useMotionValueEvent(chapterScrollProgress, 'change', (progress) => {
    if (
      visibleArticles.length === 0 ||
      typeof window === 'undefined' ||
      !window.matchMedia('(min-width: 901px)').matches
    ) {
      return;
    }

    const chapter = Math.min(
      Math.floor(progress * visibleArticles.length),
      visibleArticles.length - 1,
    );
    if (chapter === scrollChapterRef.current) return;

    const direction = scrollChapterRef.current === null || chapter > scrollChapterRef.current ? 1 : -1;
    scrollChapterRef.current = chapter;
    setTurnDirection(direction);
    setActiveIndex(chapter);
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [46, -42]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.93, 1.04, 0.95]);
  const imageRotate = useTransform(scrollYProgress, [0, 0.5, 1], [2.4, 0, -1.8]);
  const imageOpacity = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0.72, 1, 1, 0.82]);
  const textureY = useTransform(scrollYProgress, [0, 1], [42, -58]);
  const outerOrbitRotate = useTransform(scrollYProgress, [0, 1], [-12, 14]);
  const innerOrbitRotate = useTransform(scrollYProgress, [0, 1], [17, -11]);
  const storyY = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const marginY = useTransform(scrollYProgress, [0, 1], [88, -76]);
  const noteY = useTransform(scrollYProgress, [0, 1], [-40, 62]);
  const selectedIndex = visibleArticles.length
    ? Math.min(activeIndex, visibleArticles.length - 1)
    : 0;
  const selectedArticle = visibleArticles[selectedIndex];

  const selectStory = (nextIndex: number, direction = nextIndex >= selectedIndex ? 1 : -1) => {
    if (nextIndex === selectedIndex) return;
    setTurnDirection(direction);
    setActiveIndex(nextIndex);
  };

  const moveSelection = (direction: number) => {
    selectStory((selectedIndex + direction + visibleArticles.length) % visibleArticles.length, direction);
  };

  const handleSwipeStart = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSwipeMove = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null || shouldReduceMotion) return;
    const distance = event.clientX - swipeStartX.current;
    swipeProgress.set(Math.max(-1, Math.min(1, distance / 120)));
  };

  const handleSwipeEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const distance = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(distance) > 55) moveSelection(distance < 0 ? 1 : -1);
    animate(swipeProgress, 0, {
      duration: shouldReduceMotion ? 0 : 0.26,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  const handleSwipeCancel = () => {
    swipeStartX.current = null;
    animate(swipeProgress, 0, {
      duration: shouldReduceMotion ? 0 : 0.2,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  const selectWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % visibleArticles.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + visibleArticles.length) % visibleArticles.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = visibleArticles.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
      ? -1
      : event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : nextIndex >= index ? 1 : -1;
    selectStory(nextIndex, direction);
    storyButtonRefs.current[nextIndex]?.focus();
  };

  if (!selectedArticle) return null;

  return (
    <section
      ref={sectionRef}
      className="campus-blog-spotlight"
      aria-labelledby="campus-blog-spotlight-title"
      style={{ '--campus-story-count': visibleArticles.length } as CSSProperties}
    >
      <div className="campus-blog-spotlight__scroll-track" aria-hidden="true">
        {visibleArticles.map((article, index) => (
          <div className="campus-blog-spotlight__scroll-step" key={article.id}>
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>
        ))}
      </div>
      <div className="campus-blog-spotlight__stage">
        <motion.div
          className="campus-blog-spotlight__paper-texture"
          style={{ y: shouldReduceMotion ? 0 : textureY }}
          aria-hidden="true"
        />
        <div className="campus-blog-spotlight__inner">
        <div className="campus-blog-spotlight__visual">
          <motion.div
            className="campus-blog-spotlight__ring-orbit"
            style={{ rotate: shouldReduceMotion ? 0 : outerOrbitRotate }}
            aria-hidden="true"
          >
            <div className="campus-blog-spotlight__ring campus-blog-spotlight__ring--outer" />
          </motion.div>
          <motion.div
            className="campus-blog-spotlight__ring-orbit"
            style={{ rotate: shouldReduceMotion ? 0 : innerOrbitRotate }}
            aria-hidden="true"
          >
            <div className="campus-blog-spotlight__ring campus-blog-spotlight__ring--inner" />
          </motion.div>

          <motion.div
            className="campus-blog-spotlight__image-wrap"
            style={{
              y: shouldReduceMotion ? 0 : imageY,
              scale: shouldReduceMotion ? 1 : imageScale,
              rotateZ: shouldReduceMotion ? 0 : imageRotate,
              opacity: shouldReduceMotion ? 1 : imageOpacity,
            }}
          >
            <motion.div
              className="campus-blog-spotlight__swipe-layer"
              style={{ x: shouldReduceMotion ? 0 : swipeX, rotateY: shouldReduceMotion ? 0 : swipeRotateY }}
              onPointerDown={handleSwipeStart}
              onPointerMove={handleSwipeMove}
              onPointerUp={handleSwipeEnd}
              onPointerCancel={handleSwipeCancel}
              onDragStart={(event) => event.preventDefault()}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selectedArticle.id}
                  className="campus-blog-spotlight__image-page"
                  custom={turnDirection}
                  variants={pageTurnVariants}
                  initial={shouldReduceMotion ? false : 'enter'}
                  animate="center"
                  exit={shouldReduceMotion ? undefined : 'exit'}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.82,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ transformOrigin: turnDirection > 0 ? 'left center' : 'right center' }}
                >
                  <EditorialImage
                    src={selectedArticle.image}
                    alt={selectedArticle.imageAlt}
                    fallbackTitle={selectedArticle.title}
                    aspectClass="aspect-[4/3]"
                    className="campus-blog-spotlight__image"
                    draggable={false}
                  />
                  <span className="campus-blog-spotlight__drag-hint" aria-hidden="true">
                    SWIPE / DRAG TO TURN
                  </span>
                  <div className="campus-blog-spotlight__image-caption">
                    <span>{selectedArticle.category} / STUDENT JOURNAL</span>
                    <span>
                      {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                      {String(visibleArticles.length).padStart(2, '0')}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>

          <motion.div
            className="campus-blog-spotlight__margin-note"
            style={{ y: shouldReduceMotion ? 0 : marginY }}
            aria-hidden="true"
          >
            <span>FIELD NOTES</span>
            <span className="campus-blog-spotlight__margin-number">
              {String(selectedIndex + 1).padStart(2, '0')}
            </span>
          </motion.div>

          <motion.div
            className="campus-blog-spotlight__paper-tab"
            style={{ y: shouldReduceMotion ? 0 : noteY }}
            aria-hidden="true"
          >
            <span>IDEAS</span>
            <span>IN MOTION</span>
          </motion.div>

          <span className="campus-blog-spotlight__visual-caption" aria-hidden="true">
            FROM THE CAMPUS, IN THEIR OWN WORDS
          </span>
        </div>

        <motion.div
          className="campus-blog-spotlight__story"
          style={{ y: shouldReduceMotion ? 0 : storyY }}
        >
          <motion.p
            className="campus-blog-spotlight__eyebrow"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          >
            The Inkline · Campus journal
          </motion.p>

          <motion.h2
            id="campus-blog-spotlight-title"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.76, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            Stories from
            <br />
            our campus.
          </motion.h2>

          <motion.p
            className="campus-blog-spotlight__intro"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            Student voices, fresh ideas, and discoveries from the people learning and building here.
          </motion.p>

          <div className="campus-blog-spotlight__story-rule">
            <span />
            <span>SELECTED ARTICLE</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedArticle.id}
              className="campus-blog-spotlight__article-copy"
              aria-live="polite"
              custom={turnDirection}
              variants={copyTurnVariants}
              initial={shouldReduceMotion ? false : 'enter'}
              animate="center"
              exit={shouldReduceMotion ? undefined : 'exit'}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.48,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <motion.p
                className="campus-blog-spotlight__meta"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.32, delay: shouldReduceMotion ? 0 : 0.08 }}
              >
                {selectedArticle.category} <i>·</i> {selectedArticle.readTime} <i>·</i>{' '}
                {selectedArticle.publishedDate}
              </motion.p>
              <h3 aria-label={selectedArticle.title}>
                {selectedArticle.title.split(/(\s+)/).map((segment, index) => (
                  segment.trim() ? (
                    <motion.span
                      key={`${index}-${segment}`}
                      aria-hidden="true"
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 18, rotateX: -38 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.44,
                        delay: shouldReduceMotion ? 0 : Math.min(index * 0.035, 0.42),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {segment}
                    </motion.span>
                  ) : segment
                ))}
              </h3>
              <motion.div
                className="campus-blog-spotlight__excerpt"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.42, delay: shouldReduceMotion ? 0 : 0.16 }}
              >
                <motion.span
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.6, rotate: -18 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.2 }}
                >
                  <Quote aria-hidden="true" size={21} strokeWidth={1.3} />
                </motion.span>
                <p>{selectedArticle.excerpt}</p>
              </motion.div>
              <motion.p
                className="campus-blog-spotlight__byline"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.34, delay: shouldReduceMotion ? 0 : 0.22 }}
              >
                By <strong>{selectedArticle.author}</strong>
                {selectedArticle.authorRole ? ` · ${selectedArticle.authorRole}` : ''}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <div className="campus-blog-spotlight__actions">
            <button type="button" onClick={() => onReadArticle(selectedArticle)}>
              Read the story <ArrowRight aria-hidden="true" size={16} />
            </button>
            <a href="#articles">
              Browse all articles <ArrowDownRight aria-hidden="true" size={15} />
            </a>
          </div>

          <div className="campus-blog-spotlight__picker-header">
            <span>Explore the journal</span>
            <div
              className="campus-blog-spotlight__picker-controls"
              role="group"
              aria-label="Story navigation"
            >
              <button
                type="button"
                aria-label="Previous story"
                onClick={() => moveSelection(-1)}
              >
                <ArrowLeft aria-hidden="true" size={14} />
              </button>
              <button
                type="button"
                aria-label="Next story"
                onClick={() => moveSelection(1)}
              >
                <ArrowRight aria-hidden="true" size={14} />
              </button>
            </div>
          </div>
          <div
            className="campus-blog-spotlight__progress-track"
            role="progressbar"
            aria-label="Story selection progress"
            aria-valuemin={1}
            aria-valuemax={visibleArticles.length}
            aria-valuenow={selectedIndex + 1}
            aria-valuetext={`Story ${selectedIndex + 1} of ${visibleArticles.length}`}
          >
            <motion.span
              animate={{ scaleX: (selectedIndex + 1) / visibleArticles.length }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
          <div
            className="campus-blog-spotlight__story-picker"
            role="group"
            aria-label="Choose a campus story"
          >
            {visibleArticles.map((article, index) => (
              <button
                key={article.id}
                ref={(element) => {
                  storyButtonRefs.current[index] = element;
                }}
                type="button"
                aria-label={`Show story: ${article.title}`}
                aria-pressed={selectedIndex === index}
                className={`campus-blog-spotlight__story-option${selectedIndex === index ? ' is-active' : ''}`}
                onClick={() => selectStory(index)}
                onKeyDown={(event) => selectWithKeyboard(event, index)}
              >
                <span className="campus-blog-spotlight__story-thumb">
                  {article.image ? (
                    <img
                      src={article.image}
                      alt=""
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <span aria-hidden="true">{article.category.slice(0, 1)}</span>
                  )}
                </span>
                <span className="campus-blog-spotlight__story-label">
                  <span className="campus-blog-spotlight__story-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="campus-blog-spotlight__story-category">{article.category}</span>
                  <span className="campus-blog-spotlight__story-title">{article.title}</span>
                </span>
              </button>
            ))}
          </div>
          <span className="campus-blog-spotlight__story-index">
            {visibleArticles.length > 1 ? (
              <>
                <span className="campus-blog-spotlight__desktop-scroll-cue">SCROLL TO TURN</span>
                <span className="campus-blog-spotlight__mobile-scroll-cue">SWIPE TO TURN</span>
                <i>·</i>
              </>
            ) : (
              <span>THE INKLINE ARCHIVE</span>
            )}
            {String(selectedIndex + 1).padStart(2, '0')} /{' '}
            {String(visibleArticles.length).padStart(2, '0')}
          </span>
        </motion.div>
      </div>
      </div>
    </section>
  );
}
