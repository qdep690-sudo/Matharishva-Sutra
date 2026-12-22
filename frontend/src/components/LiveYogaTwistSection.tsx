import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, ChevronDown, Clock, User, Video } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { ServiceItem } from '../types';

interface LiveYogaTwistSectionProps {
  yogaServices: ServiceItem[];
  totalYogaCount: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DAY_CHIPS = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
type DayFilter = (typeof DAY_CHIPS)[number];

function matchesDay(scheduleSummary: string | null | undefined, day: DayFilter): boolean {
  if (day === 'All') return true;
  if (!scheduleSummary) return false;
  const daysPart = scheduleSummary.split('·')[0] || '';
  if (/mon\s*[–-]\s*sat/i.test(daysPart) && day !== 'Sun') return true;
  if (/mon\s*[–-]\s*sun/i.test(daysPart)) return true;
  return new RegExp(`\\b${day}\\b`, 'i').test(daysPart);
}

function cleanName(name: string): string {
  return name.replace(/\s*\([^)]*Profile Configurable[^)]*\)/gi, '').trim();
}

function formatPriceLine(svc: ServiceItem): string {
  const fee = `₹${svc.fee_inr.toLocaleString('en-IN')}`;
  const billing =
    svc.billing_type === 'monthly'
      ? 'month'
      : svc.billing_type === 'quarterly'
        ? 'quarter'
        : svc.billing_type === 'per_session'
          ? 'session'
          : 'one-time';
  return `${fee} / ${billing} · ${svc.duration_label}`;
}

export function LiveYogaTwistSection({
  yogaServices,
  totalYogaCount,
}: LiveYogaTwistSectionProps) {
  const { practitioners } = useSite();
  const shouldReduceMotion = useReducedMotion();
  const [selectedDay, setSelectedDay] = useState<DayFilter>('All');
  const [activeId, setActiveId] = useState<string>(() => yogaServices[0]?.id || '');
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(
    () => yogaServices[0]?.id || null
  );

  const visibleSessions = useMemo(() => {
    return yogaServices.filter((svc) => matchesDay(svc.schedule_summary, selectedDay)).slice(0, 4);
  }, [yogaServices, selectedDay]);

  useEffect(() => {
    if (visibleSessions.length === 0) return;
    if (!visibleSessions.some((s) => s.id === activeId)) {
      setActiveId(visibleSessions[0].id);
    }
  }, [visibleSessions, activeId]);

  const activeSession =
    visibleSessions.find((s) => s.id === activeId) || visibleSessions[0] || null;

  const getInstructorName = (svc: ServiceItem) => {
    if (svc.trainer_name) return cleanName(svc.trainer_name);
    const found = practitioners.find((p) => p.id === svc.trainer_id);
    return found ? cleanName(found.full_name) : 'AHL Yoga Faculty';
  };

  return (
    <section
      id="live-yoga-section"
      data-nav="light"
      className="relative overflow-x-clip border-t border-amber/30 bg-navy py-[clamp(48px,6vw,80px)] text-cream"
    >
      <div className="section-container">
        {/* Top Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
              <Video className="h-3.5 w-3.5" /> Live Google Meet Batches
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ivory sm:text-5xl">
              Live <span className="font-accent font-semibold italic text-turmeric">Yoga</span>{' '}
              Sessions
            </h2>
          </div>

          <Link
            to="/yoga"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-turmeric transition-colors hover:text-ivory"
          >
            <span>View all {totalYogaCount} sessions →</span>
          </Link>
        </div>

        {/* Day Filter Chips */}
        <div className="mt-7 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
          {DAY_CHIPS.map((day) => {
            const active = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setSelectedDay(day);
                  const next = yogaServices.filter((s) => matchesDay(s.schedule_summary, day));
                  if (next[0]) {
                    setActiveId(next[0].id);
                    setExpandedMobileId(next[0].id);
                  } else {
                    setExpandedMobileId(null);
                  }
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? 'bg-turmeric text-forest shadow-card'
                    : 'border border-ivory/20 bg-forest-2/60 text-ivory/85 hover:border-turmeric hover:text-turmeric'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {visibleSessions.length === 0 ? (
          <div className="mt-8 rounded-[20px] border border-ivory/15 bg-forest-2/40 py-10 text-center text-sm text-ivory/80">
            No live session on this day. Try another day.{' '}
            <Link to="/yoga" className="font-bold text-turmeric underline underline-offset-4">
              View all sessions
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT COLUMN: Max 4 Sessions List + View All CTA */}
            <div className="lg:col-span-6">
              <div className="divide-y divide-ivory/15 border-y border-ivory/15">
                {visibleSessions.map((svc, idx) => {
                  const isActive = activeSession?.id === svc.id;
                  const isExpanded = expandedMobileId === svc.id;
                  const num = String(idx + 1).padStart(2, '0');

                  return (
                    <div key={svc.id} className="py-3.5 sm:py-4">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveId(svc.id)}
                      onFocus={() => setActiveId(svc.id)}
                      onClick={() => {
                        setActiveId(svc.id);
                        setExpandedMobileId((prev) => (prev === svc.id ? null : svc.id));
                      }}
                      aria-expanded={isExpanded}
                      className={`group flex w-full items-start justify-between gap-4 text-left transition-transform duration-200 focus:outline-none ${
                        isActive ? 'lg:translate-x-3' : 'lg:hover:translate-x-2'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-baseline gap-4">
                        <span
                          className={`shrink-0 font-display text-lg font-extrabold transition-colors sm:text-xl ${
                            isActive ? 'text-turmeric' : 'text-ivory/40 group-hover:text-turmeric/80'
                          }`}
                        >
                          {num}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h3
                            className={`font-display text-xl font-extrabold leading-snug transition-colors sm:text-3xl ${
                              isActive ? 'text-turmeric' : 'text-ivory group-hover:text-turmeric'
                            }`}
                          >
                            {svc.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory/75">
                              <Clock className="h-3.5 w-3.5 text-turmeric" />
                              {svc.schedule_summary || svc.duration_label}
                            </span>
                            <span className="rounded-full bg-[rgba(255,181,71,0.14)] px-2.5 py-0.5 text-[11px] font-bold text-amber">
                              {svc.audience_tag || 'All Levels'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ChevronDown
                        className={`mt-1.5 h-5 w-5 shrink-0 text-turmeric transition-transform duration-200 lg:hidden ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* MOBILE (< lg) Accordion Details */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.25,
                            ease: EASE_OUT_EXPO,
                          }}
                          className="overflow-hidden lg:hidden"
                        >
                          <div className="mt-4 rounded-[22px] bg-ivory p-4 text-forest shadow-card">
                            <div className="aspect-[16/10] w-full overflow-hidden rounded-[16px]">
                              <img
                                src={svc.image_url || '/images/yoga-posture.jpg'}
                                alt={svc.title}
                                className="h-full w-full object-cover object-[50%_22%]"
                              />
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-sage/70 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                                {svc.sub_category.replace(/_/g, ' ')}
                              </span>
                            </div>

                            <p className="mt-2.5 text-sm leading-relaxed text-forest/80">
                              {svc.full_description || svc.short_description}
                            </p>

                            <div className="mt-3 space-y-1.5 text-xs font-semibold text-forest/85">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 text-clay" />
                                <span>{svc.schedule_summary || svc.duration_label}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <User className="h-3.5 w-3.5 text-clay" />
                                <span>{getInstructorName(svc)}</span>
                              </div>
                            </div>

                            <div className="mt-3 font-display text-base font-extrabold text-forest">
                              {formatPriceLine(svc)}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2.5">
                              <Link
                                to={`/book?category=yoga&service=${svc.slug}`}
                                className="btn-primary flex-1 justify-center py-2.5 text-sm"
                              >
                                Join Session <ArrowRight className="h-4 w-4" />
                              </Link>
                              <Link
                                to="/yoga"
                                className="btn-secondary flex-1 justify-center py-2.5 text-sm"
                              >
                                Details
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              </div>

              <div className="mt-6">
                <Link to="/yoga" className="btn-primary w-full justify-center sm:w-auto">
                  View all sessions <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN (Desktop): Sticky Preview Panel */}
            {activeSession && (
              <div className="hidden lg:sticky lg:top-28 lg:col-span-6 lg:block">
                <div className="overflow-hidden rounded-[28px] bg-ivory p-6 text-forest shadow-soft">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSession.id}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-forest/10">
                        <img
                          src={activeSession.image_url || '/images/yoga-posture.jpg'}
                          alt={activeSession.title}
                          className="h-full w-full object-cover object-[50%_22%]"
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sage/70 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                          {activeSession.sub_category.replace(/_/g, ' ')}
                        </span>
                        {activeSession.audience_tag && (
                          <span className="rounded-full border border-forest/15 bg-white px-3 py-0.5 text-[11px] font-bold text-forest">
                            {activeSession.audience_tag}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-extrabold text-forest">
                        {activeSession.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-forest/80">
                        {activeSession.full_description || activeSession.short_description}
                      </p>

                      <div className="mt-4 grid gap-2 rounded-[16px] border border-forest/10 bg-white p-3.5 text-xs font-semibold text-forest/85 sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-clay" />
                          <span>{activeSession.schedule_summary || activeSession.duration_label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 shrink-0 text-clay" />
                          <span>{getInstructorName(activeSession)}</span>
                        </div>
                      </div>

                      <div className="mt-4 font-display text-lg font-extrabold text-forest">
                        {formatPriceLine(activeSession)}
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        <Link
                          to={`/book?category=yoga&service=${activeSession.slug}`}
                          className="btn-primary flex-1 justify-center"
                        >
                          Join Session <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link to="/yoga" className="btn-secondary px-6">
                          Details
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
