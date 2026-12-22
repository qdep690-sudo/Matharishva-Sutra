import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Video,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';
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

interface PracticeRowProps {
  title: string;
  services: ServiceItem[];
  onSelect: (svc: ServiceItem) => void;
  shouldReduceMotion: boolean | null;
}

function PracticeRow({
  title,
  services,
  onSelect,
  shouldReduceMotion,
}: PracticeRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const scrollByAmount = (direction: -1 | 1) => {
    trackRef.current?.scrollBy({
      left: direction * 300,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragState.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 6) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="font-display text-xl font-extrabold text-ivory sm:text-2xl">
          {title}
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25 bg-forest-2/60 text-ivory transition-colors hover:border-turmeric hover:text-turmeric focus:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25 bg-forest-2/60 text-ivory transition-colors hover:border-turmeric hover:text-turmeric focus:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        {/* Subtle Edge Fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-forest to-transparent sm:w-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-forest to-transparent sm:w-12"
        />

        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto pb-3 pr-8 active:cursor-grabbing"
          style={{ scrollbarWidth: 'none' }}
        >
          {services.map((svc, idx) => (
            <FadeUp
              key={svc.id}
              delay={Math.min(idx, 3) * 0.06}
              className="w-[260px] shrink-0 snap-start"
            >
              <button
                type="button"
                onClick={() => {
                  if (dragState.current.moved) return;
                  onSelect(svc);
                }}
                className="group relative block h-[360px] w-[260px] overflow-hidden rounded-[24px] bg-forest-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
              >
                <img
                  src={svc.image_url || '/images/yoga-posture.jpg'}
                  alt={svc.title}
                  loading="lazy"
                  draggable={false}
                  className={`h-full w-full object-cover object-[50%_22%] ${
                    shouldReduceMotion
                      ? ''
                      : 'transition-transform duration-700 ease-out group-hover:scale-105'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest via-forest/60 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-ivory/15 px-2.5 py-0.5 text-[11px] font-bold text-ivory backdrop-blur-sm">
                      {svc.audience_tag || 'All Levels'}
                    </span>
                    <span className="rounded-full bg-turmeric px-2.5 py-0.5 text-[11px] font-extrabold text-forest">
                      ₹{svc.fee_inr}
                    </span>
                  </div>

                  <h4 className="font-display text-lg font-extrabold leading-snug text-ivory">
                    {svc.title}
                  </h4>

                  <div
                    className={`mt-2 hidden items-center gap-1 text-xs font-bold text-turmeric lg:inline-flex ${
                      shouldReduceMotion
                        ? 'opacity-0 group-hover:opacity-100'
                        : 'translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100'
                    }`}
                  >
                    View details <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>
            </FadeUp>
          ))}
        </div>
      </div>
    </div>
  );
}

export function YogaPage() {
  const { services, practitioners } = useSite();
  const shouldReduceMotion = useReducedMotion();

  const [selectedDay, setSelectedDay] = useState<WeekDay>(getTodayWeekDay);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const yogaServices = useMemo(
    () => services.filter((s) => s.category === 'yoga'),
    [services]
  );

  const getInstructorName = (svc: ServiceItem) => {
    if (svc.trainer_name) return cleanName(svc.trainer_name);
    const found = practitioners.find((p) => p.id === svc.trainer_id);
    return found ? cleanName(found.full_name) : 'AHL Yoga Faculty';
  };

  // Build day-wise schedule from each program's schedule_summary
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

  const groupedRows = useMemo(() => {
    const wellness = yogaServices.filter((s) =>
      ['subscription', 'breathwork', 'mobility', 'restorative', 'stress_care'].includes(
        s.sub_category
      )
    );
    const therapeutic = yogaServices.filter(
      (s) =>
        s.requires_consultation_first ||
        s.requires_health_form ||
        s.sub_category === 'therapeutic' ||
        s.sub_category === 'rehabilitation'
    );
    const specialized = yogaServices.filter((s) =>
      ['personal', 'geriatric', 'corporate', 'teens', 'rehabilitation'].includes(
        s.sub_category
      )
    );

    return [
      { id: 'wellness', title: 'Daily Wellness & Breath', items: wellness },
      { id: 'therapeutic', title: 'Therapeutic & Health-Focused', items: therapeutic },
      {
        id: 'specialized',
        title: '1-on-1, Seniors, Teens & Corporate',
        items: specialized,
      },
    ];
  }, [yogaServices]);

  // Drawer: scroll lock, Esc close, focus trap & restore
  useEffect(() => {
    if (!selectedService) return;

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
        setSelectedService(null);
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
  }, [selectedService]);

  return (
    <PageTransition>
      <PageHeroBanner
        kicker={
          <>
            <Video className="h-3.5 w-3.5" /> Live Sessions on Google Meet
          </>
        }
        title={
          <>
            Live <span className="font-accent font-semibold italic text-turmeric">Yoga</span>{' '}
            Sessions
          </>
        }
        description="From daily Pranayama and beginner flows to therapeutic, senior, and 1-on-1 coaching live on Google Meet."
        actions={
          <Link to="/book?category=yoga" className="page-hero-btn-primary">
            Join Live Yoga <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* SECTION 1: This Week's Live Schedule */}
      <section className="border-b border-forest/10 bg-ivory py-[clamp(48px,7vw,96px)] text-forest">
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

      {/* SECTION 2: Find Your Practice (Dark Teal Horizontal Poster Rows) */}
      <section className="dark-section-bg py-[clamp(48px,7vw,96px)] text-cream">
        <div className="section-container">
          <FadeUp>
            <span className="inline-block text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
              11 Live Programs
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ivory sm:text-5xl">
              Find Your{' '}
              <span className="font-accent font-semibold italic text-turmeric">Practice</span>
            </h2>
          </FadeUp>

          <div className="mt-10 space-y-12">
            {groupedRows.map((row) => (
              <PracticeRow
                key={row.id}
                title={row.title}
                services={row.items}
                onSelect={setSelectedService}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Right-Side Details Drawer */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={selectedService.title}>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              onClick={() => setSelectedService(null)}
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
                  Program Details
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Close details"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 bg-white text-forest transition-colors hover:border-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-hidden rounded-[20px] border border-forest/10">
                <img
                  src={selectedService.image_url || '/images/yoga-posture.jpg'}
                  alt={selectedService.title}
                  className="h-56 w-full object-cover object-[50%_22%]"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sage/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                  {selectedService.sub_category.replace(/_/g, ' ')}
                </span>
                {selectedService.audience_tag && (
                  <span className="rounded-full border border-forest/15 bg-white px-3 py-1 text-[11px] font-bold text-forest">
                    {selectedService.audience_tag}
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-display text-2xl font-extrabold text-forest">
                {selectedService.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-forest/80">
                {selectedService.full_description}
              </p>

              <div className="mt-5 space-y-2.5 rounded-[18px] border border-forest/10 bg-white p-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                      Days &amp; Time
                    </div>
                    <div className="font-semibold text-forest">
                      {selectedService.schedule_summary || selectedService.duration_label}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                      Duration
                    </div>
                    <div className="font-semibold text-forest">{selectedService.duration_label}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest/60">
                      Instructor
                    </div>
                    <div className="font-semibold text-forest">
                      {getInstructorName(selectedService)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-6">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-forest/60">
                    Program Fee
                  </span>
                  <span className="font-display text-2xl font-extrabold text-forest">
                    ₹{selectedService.fee_inr}{' '}
                    <span className="text-xs font-semibold text-forest/60">
                      / {selectedService.billing_type.replace('_', ' ')}
                    </span>
                  </span>
                </div>

                <Link
                  to={`/book?category=yoga&service=${selectedService.slug}`}
                  className="btn-primary w-full justify-center"
                >
                  Join Session <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
