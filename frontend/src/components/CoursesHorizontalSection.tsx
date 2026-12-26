import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  enrichCourseMeta,
  formatCoursePrice,
  getCoursePrice,
  hasYogaFeeOption,
  isEnquiryCourse,
  isMonthlyCourseFee,
} from '../data/nonMedicalCourseMeta';
import { ServiceItem } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface CoursesHorizontalSectionProps {
  courseServices: ServiceItem[];
  totalCourseCount: number;
}

const SHORT_TITLES_BY_SLUG: Record<string, string> = {
  'ayurveda-for-bams-students': 'BAMS Case-Taking',
  'dinacharya-gut-health-metabolism': 'Gut Health & Metabolism',
  'dinacharya-better-skin-health': 'Better Skin Health',
};

function getShortTitle(course: ServiceItem): string {
  if (SHORT_TITLES_BY_SLUG[course.slug]) return SHORT_TITLES_BY_SLUG[course.slug];
  return course.title.trim().split(/\s+/).slice(0, 4).join(' ');
}

function getOneLineDesc(text: string, maxWords = 12): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(' ')}…`;
}

export function CoursesHorizontalSection({
  courseServices,
  totalCourseCount,
}: CoursesHorizontalSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  const totalSlides = courseServices.length;
  const safeIdx = totalSlides > 0 ? Math.min(activeIdx, totalSlides - 1) : 0;
  const activeCourse = courseServices[safeIdx];

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || totalSlides <= 1 || prefersReduced) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        triggerRef.current = ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          refreshPriority: -1,
          snap: {
            snapTo: [0, 0.5, 1],
            duration: { min: 0.2, max: 0.5 },
            ease: 'power1.inOut',
          },
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            const nextIdx =
              p < 0.33 ? 0 : p < 0.66 ? Math.min(1, totalSlides - 1) : Math.min(2, totalSlides - 1);
            setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));

            if (progressBarRef.current) {
              const barScale = (1 + p * (totalSlides - 1)) / totalSlides;
              progressBarRef.current.style.transform = `scaleX(${barScale})`;
            }
          },
        });
      });
    }, sectionEl);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      triggerRef.current = null;
      ctx.revert();
    };
  }, [totalSlides, prefersReduced]);

  const jumpToCourse = (idx: number) => {
    const sectionEl = sectionRef.current;
    if (sectionEl && window.innerWidth >= 768 && !prefersReduced && totalSlides > 1) {
      const wrapperTop = sectionEl.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, sectionEl.offsetHeight - window.innerHeight);
      const targetProgress = idx === 0 ? 0 : idx === 1 ? 0.5 : 1;
      const targetY = wrapperTop + targetProgress * scrollable;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } else {
      setActiveIdx(idx);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || totalSlides <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setActiveIdx((prev) => Math.min(totalSlides - 1, prev + 1));
    } else {
      setActiveIdx((prev) => Math.max(0, prev - 1));
    }
  };

  if (!activeCourse) return null;
  const enrichedActive = enrichCourseMeta(activeCourse);
  const activeIsEnquiry = isEnquiryCourse(enrichedActive);
  const activePriceLabel = activeIsEnquiry
    ? formatCoursePrice(
        getCoursePrice(enrichedActive, 'india', 'only'),
        'india',
        isMonthlyCourseFee(enrichedActive)
      )
    : `₹${enrichedActive.fee_inr.toLocaleString('en-IN')}`;
  const activeHref = activeIsEnquiry
    ? `/contact?course=${encodeURIComponent(enrichedActive.slug)}&region=india${hasYogaFeeOption(enrichedActive) ? '&yoga=only' : ''}`
    : `/book?category=course&service=${enrichedActive.slug}`;

  return (
    <section
      id="courses-section"
      ref={sectionRef}
      data-nav="light"
      className="relative border-t border-amber/30 bg-night text-cream md:h-[400vh]"
    >
      <div className="py-[clamp(48px,7vw,96px)] md:sticky md:top-0 md:flex md:h-[100vh] md:flex-col md:justify-between md:overflow-hidden md:py-0 md:pb-8 md:pt-24">
      {/* Top Header */}
      <div className="section-container w-full shrink-0 md:pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
              STRUCTURED ACADEMY
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-ivory sm:text-3xl lg:text-4xl">
              Learn the{' '}
              <span className="font-accent font-semibold italic text-turmeric">science</span> of
              Ayurveda
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex min-h-[48px] items-center text-sm font-bold text-amber transition-colors hover:text-cream"
          >
            View all {totalCourseCount} courses →
          </Link>
        </div>
      </div>

      {/* DESKTOP (md+): Stacked Titles + Active Details on Left, Circular Image on Right */}
      <div className="section-container hidden min-h-0 w-full flex-1 items-center md:flex md:justify-between md:gap-8 lg:gap-10">
        {/* Left Half: 3 Huge Stacked Course Titles + Active Description, Price & Button */}
        <div className="flex min-w-0 flex-col justify-center overflow-visible md:w-[55%] md:max-w-[55%]">
          <div className="space-y-2 lg:space-y-3" role="tablist" aria-label="Featured courses">
            {courseServices.map((course, idx) => {
              const isActive = idx === safeIdx;
              const shortTitle = getShortTitle(course);
              const num = String(idx + 1).padStart(2, '0');

              return (
                <button
                  key={course.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => jumpToCourse(idx)}
                  className="group flex w-full items-baseline gap-3 text-left focus:outline-none sm:gap-4"
                >
                  <span
                    className={`shrink-0 font-display text-sm font-extrabold tracking-[0.12em] transition-colors duration-300 lg:text-base ${
                      isActive ? 'text-turmeric' : 'text-ivory/35 group-hover:text-ivory/65'
                    }`}
                  >
                    {num}
                  </span>

                  <span
                    className={`relative inline-block min-w-0 whitespace-normal py-[0.1em] font-display text-[clamp(2rem,4.2vw,4rem)] font-extrabold leading-[1.1] tracking-[-0.03em] transition-[color,-webkit-text-stroke] duration-300 ${
                      isActive ? 'text-ivory' : 'text-transparent group-hover:text-ivory/30'
                    }`}
                    style={
                      isActive
                        ? { WebkitTextStroke: '0px transparent' }
                        : { WebkitTextStroke: '1px rgba(244, 237, 224, 0.30)' }
                    }
                  >
                    {shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Course Details: One-Line Description, Turmeric Price & View Course Button */}
          <div className="mt-6 border-t border-ivory/15 pt-5 lg:mt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCourse.id}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <p className="max-w-md text-sm leading-relaxed text-ivory/85 lg:text-base">
                  {getOneLineDesc(activeCourse.short_description, 12)}
                </p>

                <div className="flex shrink-0 items-center gap-5">
                  <span className="font-display text-2xl font-extrabold text-turmeric lg:text-3xl">
                    {activePriceLabel}
                  </span>
                  <Link
                    to={activeHref}
                    className="btn-primary px-6 py-3 text-sm lg:text-base"
                  >
                    {activeIsEnquiry ? 'Enquire Now' : 'View course'} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Half: Large Circular Image (~440px) with Rotating Turmeric Ring & Audience Pill */}
        <div className="flex shrink-0 items-center justify-center md:w-[40%]">
          <div className="relative aspect-square w-[240px] shrink-0 lg:w-[360px] xl:w-[420px]">
            {/* Slowly Rotating Thin Turmeric Ring */}
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-turmeric/70"
            />

            {/* Circular Image Stage with Center Clip-Path Wipe */}
            <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-turmeric/40 bg-forest-2 shadow-soft">
              <AnimatePresence mode="sync">
                <motion.div
                  key={activeCourse.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { clipPath: 'circle(0% at 50% 50%)', opacity: 0.7 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { clipPath: 'circle(75% at 50% 50%)', opacity: 1 }
                  }
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0.25 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full"
                >
                  <img
                    src={activeCourse.image_url || '/images/course-yoga-props.jpg'}
                    alt={getShortTitle(activeCourse)}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-forest/15"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Small Floating Audience Pill on the Circle */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`pill-${activeCourse.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="absolute bottom-4 left-1/2 z-20 max-w-[92%] -translate-x-1/2 rounded-full border border-turmeric/40 bg-forest/90 px-4 py-1.5 text-center text-xs font-bold tracking-wide text-ivory shadow-card backdrop-blur-md"
              >
                {activeCourse.audience_tag || 'Structured Course'}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Desktop Bottom Thin Progress Line + Counter */}
      <div className="section-container hidden w-full shrink-0 md:block">
        <div className="flex items-center justify-between gap-4 pb-2 text-xs font-bold uppercase tracking-[0.12em]">
          <span className="text-ivory/65">
            {String(safeIdx + 1).padStart(2, '0')} · {getShortTitle(activeCourse)}
          </span>
          <span className="text-turmeric">
            {String(safeIdx + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-ivory/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-turmeric will-change-transform"
            style={{ transform: `scaleX(${(safeIdx + 1) / Math.max(1, totalSlides)})` }}
          />
        </div>
      </div>

      {/* MOBILE (< 768px): Circular Image on Top, 01/02/03 Chips, Title, 1-Line Desc, Price, Button + Swipe */}
      <div
        className="section-container mt-8 md:hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative mx-auto h-[260px] w-[260px]">
          <motion.div
            aria-hidden="true"
            animate={prefersReduced ? undefined : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-turmeric/70"
          />

          <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-turmeric/40 bg-forest-2 shadow-soft">
            <AnimatePresence mode="sync">
              <motion.div
                key={`mobile-${activeCourse.id}`}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { clipPath: 'circle(0% at 50% 50%)', opacity: 0.7 }
                }
                animate={
                  prefersReduced
                    ? { opacity: 1 }
                    : { clipPath: 'circle(75% at 50% 50%)', opacity: 1 }
                }
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0.22 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 h-full w-full"
              >
                <img
                  src={activeCourse.image_url || '/images/course-yoga-props.jpg'}
                  alt={getShortTitle(activeCourse)}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-forest/15"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="absolute -bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-turmeric/40 bg-forest/95 px-3.5 py-1 text-[11px] font-bold tracking-wide text-ivory shadow-card">
            {activeCourse.audience_tag || 'Structured Course'}
          </div>
        </div>

        {/* 3 Tab Chips (01, 02, 03) */}
        <div className="mt-7 flex items-center justify-center gap-3" role="tablist" aria-label="Course tabs">
          {courseServices.map((c, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIdx(idx)}
                className={`inline-flex min-h-[44px] min-w-[56px] items-center justify-center rounded-full px-4 font-display text-sm font-extrabold transition-colors ${
                  isActive
                    ? 'bg-turmeric text-forest shadow-card'
                    : 'border border-ivory/25 bg-forest-2 text-ivory/80 hover:border-turmeric/60'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            );
          })}
        </div>

        {/* Title, One-Line Description, Price & Button */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`mobile-copy-${activeCourse.id}`}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-5 text-center"
          >
            <h3 className="font-display text-3xl font-extrabold leading-tight text-ivory">
              {getShortTitle(activeCourse)}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ivory/85">
              {getOneLineDesc(activeCourse.short_description, 12)}
            </p>
            <div className="mt-5 flex items-center justify-center gap-5">
              <span className="font-display text-2xl font-extrabold text-turmeric">
                {activePriceLabel}
              </span>
              <Link
                to={activeHref}
                className="btn-primary px-6 py-3 text-sm"
              >
                {activeIsEnquiry ? 'Enquire Now' : 'View course'} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
    </section>
  );
}
