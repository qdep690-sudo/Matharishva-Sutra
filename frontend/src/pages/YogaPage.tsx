import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Calendar,
  Clock,
  Leaf,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LatestCategoryPosts } from '../components/BlogSection';
import { FadeUp } from '../components/MotionPrimitives';
import { SuryaHeroSequence } from '../components/SuryaHeroSequence';
import { useSite } from '../context/SiteContext';
import {
  buildUnifiedYogaCards,
  formatYogaSessionPrice,
  getCardDisplaySubtitle,
  getCardRegionalFeeOptions,
  readSharedRegion,
  UnifiedYogaCard,
  writeSharedRegion,
  YogaPricingRegion,
} from '../data/yogaSessionsPricing';
import { ServiceItem } from '../types';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
type WeekDay = (typeof WEEK_DAYS)[number];

function getTodayWeekDay(): WeekDay {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon, ...
  return WEEK_DAYS[(jsDay + 6) % 7];
}

function cleanName(name: string): string {
  return name.replace(/\s*\([^)]*Profile Configurable[^)]*\)/gi, '').trim();
}

function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function extractDaysFromSummary(daysPart: string): WeekDay[] {
  if (/mon\s*[–-]\s*sat/i.test(daysPart)) {
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  }
  if (/mon\s*[–-]\s*sun/i.test(daysPart)) {
    return [...WEEK_DAYS];
  }
  return WEEK_DAYS.filter((d) => new RegExp(`\\b${d}\\b`, 'i').test(daysPart));
}

interface ScheduledSlot {
  id: string;
  timeLabel: string;
  sortMinutes: number;
  service: ServiceItem;
}

function YogaCardImage({
  src,
  alt,
  groupLabel,
  className = 'h-48',
}: {
  src: string | null;
  alt: string;
  groupLabel: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPlaceholder = !src || failedSrc === src;

  if (showPlaceholder) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-navy-2 via-navy to-night px-5 text-center text-ivory ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-turmeric/15 blur-2xl"
        />
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-turmeric/40 bg-ivory/10 text-turmeric">
          <Leaf className="h-5 w-5" />
        </span>
        <span className="relative mt-2.5 font-accent text-[11px] italic text-turmeric/90">
          {groupLabel}
        </span>
        <span className="relative mt-1 line-clamp-2 font-display text-sm font-bold leading-snug text-ivory/90">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-navy-2 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="h-full w-full object-cover object-[50%_22%] transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/80 via-night/20 to-transparent"
      />
    </div>
  );
}

export function YogaPage() {
  const { services, practitioners } = useSite();
  const { hash } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const heroTriggerRef = useRef<HTMLElement>(null);

  const [selectedDay, setSelectedDay] = useState<WeekDay>(getTodayWeekDay);
  const [selectedCard, setSelectedCard] = useState<UnifiedYogaCard | null>(null);
  const [practiceFilter, setPracticeFilter] = useState<'all' | 'general' | 'therapeutic'>('all');
  const [pricingRegion, setPricingRegion] = useState<YogaPricingRegion>(readSharedRegion);
  const [selectedDurations, setSelectedDurations] = useState<Record<string, number>>({});
  const drawerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const scrollToYogaSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Refresh ScrollTrigger cleanly after navigating to /yoga (prevents stuck animations / blank space)
  useEffect(() => {
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => {
      window.clearTimeout(refreshTimer);
    };
  }, []);

  // Support direct hash links (#find-your-practice, #live-schedule, etc.) from other pages
  useEffect(() => {
    if (!hash) return;
    const targetId = hash.replace(/^#/, '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [hash, shouldReduceMotion]);

  useEffect(() => {
    writeSharedRegion(pricingRegion);
  }, [pricingRegion]);

  const yogaServices = useMemo(
    () => services.filter((s) => s.category === 'yoga'),
    [services]
  );

  const getInstructorName = (svc: ServiceItem) => {
    if (svc.trainer_name) return cleanName(svc.trainer_name);
    const found = practitioners.find((p) => p.id === svc.trainer_id);
    return found ? cleanName(found.full_name) : 'AHL Yoga Faculty';
  };

  // Build day-wise schedule from each program's schedule_summary (unchanged)
  const daySchedule = useMemo(() => {
    const slots: ScheduledSlot[] = [];

    yogaServices.forEach((svc) => {
      const summary = svc.schedule_summary || '';
      const [daysPart = '', timePart = ''] = summary.split('·').map((p) => p.trim());
      const activeDays = extractDaysFromSummary(daysPart);
      if (!activeDays.includes(selectedDay)) return;

      const times = timePart.match(/\d{1,2}:\d{2}\s*(?:AM|PM)/gi) || [];
      times.forEach((t, idx) => {
        const cleanTime = t.toUpperCase().replace(/\s+/g, ' ');
        slots.push({
          id: `${svc.id}-${selectedDay}-${idx}`,
          timeLabel: `${cleanTime} IST`,
          sortMinutes: parseTimeToMinutes(cleanTime),
          service: svc,
        });
      });
    });

    return slots.sort((a, b) => a.sortMinutes - b.sortMinutes);
  }, [yogaServices, selectedDay]);

  const allPracticeCards = useMemo(
    () => buildUnifiedYogaCards(yogaServices, getInstructorName),
    [yogaServices, practitioners]
  );

  const practiceCounts = useMemo(() => {
    const general = allPracticeCards.filter((c) => c.group === 'general').length;
    const therapeutic = allPracticeCards.filter((c) => c.group === 'therapeutic').length;
    return { all: allPracticeCards.length, general, therapeutic };
  }, [allPracticeCards]);

  const filteredPracticeCards = useMemo(() => {
    if (practiceFilter === 'all') return allPracticeCards;
    return allPracticeCards.filter((c) => c.group === practiceFilter);
  }, [allPracticeCards, practiceFilter]);

  const getCardState = (card: UnifiedYogaCard) => {
    const options = getCardRegionalFeeOptions(card, pricingRegion);
    const stateKey = `${pricingRegion}-${card.slug}`;
    const hasToggle = options.length > 1;
    const activeOptIdx = options.length > 0 ? Math.min(selectedDurations[stateKey] ?? 0, options.length - 1) : 0;
    const activeOpt = options[activeOptIdx] || null;
    const priceLabel = activeOpt ? formatYogaSessionPrice(activeOpt, pricingRegion) : 'Fee on enquiry';
    const subtitle = getCardDisplaySubtitle(card, pricingRegion);
    const enquiryUrl = activeOpt
      ? `/contact?yogaSession=${encodeURIComponent(card.slug)}&region=${pricingRegion}&duration=${encodeURIComponent(activeOpt.duration)}`
      : `/contact?yogaSession=${encodeURIComponent(card.slug)}&region=${pricingRegion}`;
    return { options, stateKey, hasToggle, activeOptIdx, activeOpt, priceLabel, subtitle, enquiryUrl };
  };

  // Drawer: scroll lock, Esc close, focus trap & restore
  useEffect(() => {
    if (!selectedCard) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusFirst = () => {
      const focusables = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusables?.[0]?.focus();
    };
    const timer = window.setTimeout(focusFirst, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCard(null);
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [selectedCard]);

  return (
    <div className="bg-cream text-ink overflow-x-clip">
      {/* HERO: Moved Surya Namaskar scroll-driven sequence */}
      <section
        id="yoga-hero-section"
        ref={heroTriggerRef}
        className={`relative z-10 -mt-20 w-full ${
          shouldReduceMotion ? 'h-[100svh]' : 'h-[380svh] md:h-[600vh]'
        }`}
        aria-label="Surya Namaskar Opening Experience"
      >
        <SuryaHeroSequence
          triggerRef={heroTriggerRef}
          ctaLabel="Find Your Practice"
          onCtaClick={() => scrollToYogaSection('find-your-practice')}
          skipLabel="Skip to sessions & fees"
          onSkipClick={() => scrollToYogaSection('find-your-practice')}
        />
      </section>

      {/* SECTION 1: This Week's Live Schedule */}
      <section
        id="live-schedule"
        className="scroll-mt-20 border-b border-forest/10 bg-ivory py-[clamp(48px,7vw,96px)] text-forest"
      >
        <div className="section-container">
          <FadeUp>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="kicker">Google Meet Batches</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-5xl">
                  This Week&apos;s Live{' '}
                  <span className="font-accent font-semibold italic text-clay">Schedule</span>
                </h2>
              </div>

              {/* 7-Day Week Strip */}
              <div
                role="tablist"
                aria-label="Select day of week"
                className="flex gap-1.5 overflow-x-auto pb-1 sm:inline-flex sm:rounded-[20px] sm:bg-forest/5 sm:p-1.5 sm:pb-1.5"
              >
                {WEEK_DAYS.map((day) => {
                  const isActive = selectedDay === day;
                  return (
                    <button
                      key={day}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`relative shrink-0 rounded-[14px] px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                        isActive ? 'text-forest' : 'text-forest/70 hover:text-forest'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="yoga-week-day-pill"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[14px] bg-turmeric shadow-card"
                        />
                      )}
                      <span className="relative z-10">{day}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </FadeUp>

          {/* Day Timeline */}
          <div className="mt-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDay}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: EASE_OUT_EXPO }}
              >
                {daySchedule.length === 0 ? (
                  <div className="rounded-[20px] border border-forest/15 bg-white/70 p-8 text-center">
                    <p className="text-base font-semibold text-forest">
                      A rest day. Try a 1-on-1 session instead.
                    </p>
                    <Link
                      to="/book?category=yoga&service=personal-one-on-one-yoga"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-turmeric px-4 py-2 text-xs font-bold text-forest transition-colors hover:bg-clay hover:text-ivory"
                    >
                      Book 1-on-1 Session <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="relative space-y-4 pl-6 sm:pl-0">
                    {/* Vertical timeline line */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-4 left-[7px] top-4 w-[2px] bg-forest/15 sm:left-[126px]"
                    />

                    {daySchedule.map((slot) => (
                      <div
                        key={slot.id}
                        className="relative flex flex-col gap-2 sm:grid sm:grid-cols-[126px_1fr] sm:items-center sm:gap-8"
                      >
                        {/* Timeline node */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-2 h-3 w-3 rounded-full bg-turmeric ring-4 ring-ivory sm:left-[121px] sm:top-auto"
                        />

                        <div className="text-xs font-extrabold uppercase tracking-[0.08em] text-forest-2 sm:pr-4 sm:text-right sm:text-sm">
                          {slot.timeLabel}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-forest/10 bg-white px-4 py-3.5 shadow-card sm:px-5">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-base font-extrabold text-forest sm:text-lg">
                                {slot.service.title}
                              </span>
                              <span className="rounded-full bg-sage/70 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                                {slot.service.audience_tag || 'All Levels'}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-forest/70">
                              <User className="h-3.5 w-3.5 text-clay" />
                              <span>{getInstructorName(slot.service)}</span>
                            </div>
                          </div>

                          <Link
                            to={`/book?category=yoga&service=${slot.service.slug}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-turmeric px-3.5 py-1.5 text-xs font-extrabold text-forest transition-colors hover:bg-clay hover:text-ivory"
                          >
                            Join <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* SECTION 2: Merged "Find Your Practice" (Navy Grid + Single Region Switch) */}
      <section
        id="find-your-practice"
        className="dark-section-bg scroll-mt-20 py-[clamp(48px,7vw,96px)] text-cream"
      >
        <div className="section-container">
          <FadeUp>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="inline-block text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
                  {practiceCounts.all} Live Sessions
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-ivory sm:text-5xl">
                  Find Your{' '}
                  <span className="font-accent font-semibold italic text-turmeric">Practice</span>
                </h2>
              </div>

              <div
                role="group"
                aria-label="Pricing region"
                className="inline-flex shrink-0 items-center self-start rounded-full border border-ivory/20 bg-navy-2/70 p-0.5 shadow-sm lg:self-auto"
              >
                {(
                  [
                    { id: 'india', label: 'India (₹)' },
                    { id: 'sweden', label: 'Sweden (SEK)' },
                  ] as const
                ).map((opt) => {
                  const active = pricingRegion === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPricingRegion(opt.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                        active
                          ? 'bg-turmeric text-forest'
                          : 'text-ivory/80 hover:text-ivory'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Filter Tabs: All, Daily Wellness, Therapeutic */}
            <div className="mt-7 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
              {(
                [
                  { id: 'all', label: 'All', count: practiceCounts.all },
                  { id: 'general', label: 'Daily Wellness', count: practiceCounts.general },
                  { id: 'therapeutic', label: 'Therapeutic', count: practiceCounts.therapeutic },
                ] as const
              ).map((tab) => {
                const active = practiceFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPracticeFilter(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? 'bg-turmeric text-forest shadow-card'
                        : 'border border-ivory/20 bg-navy-2/40 text-ivory/85 hover:border-turmeric/60 hover:text-ivory'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                        active ? 'bg-forest text-ivory' : 'bg-ivory/15 text-ivory'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </FadeUp>

          {/* Responsive Grid (1 mobile / 2 tablet / 3 desktop) */}
          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPracticeCards.map((card) => {
              const {
                options,
                stateKey,
                hasToggle,
                activeOptIdx,
                activeOpt,
                priceLabel,
                subtitle,
                enquiryUrl,
              } = getCardState(card);

              return (
                <article
                  key={card.slug}
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-ivory/15 bg-forest-2/50 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-turmeric/60 hover:shadow-soft"
                >
                  <div className="relative">
                    <YogaCardImage
                      src={card.imageUrl}
                      alt={card.title}
                      groupLabel={card.group === 'therapeutic' ? 'Therapeutic Yoga' : 'Daily Wellness'}
                      className="h-48"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-night/75 px-3 py-1 text-[11px] font-bold text-ivory backdrop-blur-sm">
                      {card.levelTag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-display text-xl font-extrabold leading-snug text-ivory">
                        {card.title}
                      </h3>
                      {subtitle && (
                        <p className="mt-0.5 text-xs font-semibold text-turmeric/90">
                          {subtitle}
                        </p>
                      )}

                      {hasToggle ? (
                        <div className="mt-4">
                          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ivory/60">
                            Duration
                          </div>
                          <div
                            role="group"
                            aria-label={`Duration for ${card.title}`}
                            className="inline-grid grid-cols-2 rounded-full border border-ivory/20 bg-night/50 p-0.5"
                          >
                            {options.map((opt, oIdx) => {
                              const isActive = oIdx === activeOptIdx;
                              return (
                                <button
                                  key={opt.duration}
                                  type="button"
                                  aria-pressed={isActive}
                                  onClick={() =>
                                    setSelectedDurations((prev) => ({
                                      ...prev,
                                      [stateKey]: oIdx,
                                    }))
                                  }
                                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                                    isActive
                                      ? 'bg-turmeric text-forest'
                                      : 'text-ivory/80 hover:text-ivory'
                                  }`}
                                >
                                  {opt.duration}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : activeOpt ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-ivory/20 bg-night/40 px-2.5 py-0.5 text-xs font-semibold text-ivory/90">
                            <Clock className="h-3 w-3 text-turmeric" />
                            {activeOpt.duration}
                          </span>
                        </div>
                      ) : null}

                      {activeOpt && (
                        <div className="mt-2.5 text-xs font-medium text-ivory/75">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-turmeric" />
                            {activeOpt.classesLabel}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-ivory/15 pt-4">
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-ivory/60">
                        {card.feeLabelOverride
                          ? `${card.feeLabelOverride} · ${pricingRegion === 'sweden' ? 'Sweden' : 'India'}`
                          : `Fee · ${pricingRegion === 'sweden' ? 'Sweden (SEK)' : 'India (₹)'}`}
                      </div>
                      <div className="mt-0.5 font-display text-2xl font-extrabold text-turmeric">
                        {priceLabel}
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => setSelectedCard(card)}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[16px] border border-ivory/25 bg-transparent px-3 py-2 text-xs font-bold text-ivory transition-colors hover:border-turmeric hover:text-turmeric sm:text-sm"
                        >
                          View details
                        </button>
                        <Link
                          to={enquiryUrl}
                          className="btn-primary min-h-[44px] flex-1 justify-center rounded-[16px] px-3 py-2 text-xs sm:text-sm"
                        >
                          Enquire Now <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right-Side Details Drawer */}
      <AnimatePresence>
        {selectedCard && (() => {
          const {
            options,
            stateKey,
            hasToggle,
            activeOptIdx,
            activeOpt,
            priceLabel,
            subtitle,
            enquiryUrl,
          } = getCardState(selectedCard);

          return (
            <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={selectedCard.title}>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                onClick={() => setSelectedCard(null)}
                className="fixed inset-0 bg-forest/70 backdrop-blur-sm"
              />

              {/* Slide-over Panel */}
              <motion.div
                ref={drawerRef}
                initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
                animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_OUT_EXPO }}
                className="relative z-10 flex h-full w-full flex-col overflow-y-auto bg-ivory p-6 text-forest shadow-2xl sm:w-[420px]"
              >
                <div className="flex items-center justify-between gap-4 pb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-clay">
                    Session Details
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCard(null)}
                    aria-label="Close details"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 bg-white text-forest transition-colors hover:border-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="overflow-hidden rounded-[20px] border border-forest/10">
                  <YogaCardImage
                    src={selectedCard.imageUrl}
                    alt={selectedCard.title}
                    groupLabel={selectedCard.group === 'therapeutic' ? 'Therapeutic Yoga' : 'Daily Wellness'}
                    className="h-56"
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-sage/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                    {selectedCard.group === 'therapeutic' ? 'Therapeutic' : 'Daily Wellness'}
                  </span>
                  <span className="rounded-full border border-forest/15 bg-white px-3 py-1 text-[11px] font-bold text-forest">
                    {selectedCard.levelTag}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-extrabold text-forest">
                  {selectedCard.title}
                </h3>
                {subtitle && (
                  <p className="mt-0.5 text-sm font-semibold text-clay">{subtitle}</p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-forest/80">
                  {selectedCard.fullDescription}
                </p>

                <div className="mt-5 space-y-2.5 rounded-[18px] border border-forest/10 bg-white p-4 text-sm">
                  {selectedCard.scheduleSummary && (
                    <div className="flex items-start gap-2.5">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                          Days &amp; Time
                        </div>
                        <div className="font-semibold text-forest">
                          {selectedCard.scheduleSummary}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeOpt && (
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                          Duration &amp; Frequency
                        </div>
                        <div className="font-semibold text-forest">
                          {activeOpt.duration} · {activeOpt.classesLabel}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedCard.eligibility && (
                    <div className="flex items-start gap-2.5">
                      <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                          Who it&apos;s for
                        </div>
                        <div className="font-semibold text-forest">
                          {selectedCard.eligibility}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedCard.instructorName && (
                    <div className="flex items-start gap-2.5">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                          Instructor
                        </div>
                        <div className="font-semibold text-forest">
                          {selectedCard.instructorName}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {selectedCard.highlights && selectedCard.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-xs text-forest/80">
                    {selectedCard.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto pt-6">
                  {hasToggle && (
                    <div className="mb-3">
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                        Duration
                      </div>
                      <div
                        role="group"
                        aria-label={`Duration in drawer for ${selectedCard.title}`}
                        className="inline-grid grid-cols-2 rounded-full border border-forest/15 bg-sand/40 p-0.5"
                      >
                        {options.map((opt, oIdx) => {
                          const isActive = oIdx === activeOptIdx;
                          return (
                            <button
                              key={opt.duration}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() =>
                                setSelectedDurations((prev) => ({
                                  ...prev,
                                  [stateKey]: oIdx,
                                }))
                              }
                              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                                isActive
                                  ? 'bg-forest text-ivory shadow-sm'
                                  : 'text-forest/80 hover:text-forest'
                              }`}
                            >
                              {opt.duration}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-[0.1em] text-forest/60">
                      {selectedCard.feeLabelOverride
                        ? selectedCard.feeLabelOverride
                        : `Fee · ${pricingRegion === 'sweden' ? 'Sweden (SEK)' : 'India (₹)'}`}
                    </span>
                    <span className="font-display text-2xl font-extrabold text-forest">
                      {priceLabel}
                    </span>
                  </div>

                  <Link to={enquiryUrl} className="btn-primary w-full justify-center">
                    Enquire Now <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      <LatestCategoryPosts category="Yoga" />
    </div>
  );
}
