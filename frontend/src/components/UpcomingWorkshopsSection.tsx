import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../types';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatEventDateParts(dateStr?: string | null): { day: string; month: string } {
  if (!dateStr) return { day: 'TBA', month: 'Soon' };
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return { day: 'TBA', month: 'Soon' };
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = parsed.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase();
  return { day, month };
}

export function UpcomingWorkshopsSection({ events }: { events: EventItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 68%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const upcomingEvents = events.slice(0, 4);

  return (
    <section
      id="workshops-section"
      className="relative z-20 bg-cream py-[clamp(48px,7vw,96px)] text-ink"
    >
      <div className="section-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="kicker">Live Gatherings &amp; Intensives</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              Upcoming <span className="heading-accent">Workshops</span>
            </h2>
          </div>
          <Link
            to="/workshops"
            className="inline-flex min-h-[48px] items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-terracotta"
          >
            <span>View all workshops</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Timeline List */}
        <div ref={timelineRef} className="relative mt-10 pl-7 sm:mt-14 sm:pl-10">
          {/* Background track line */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-ink/15 sm:left-[15px]"
          />
          {/* Self-drawing animated vertical line */}
          <motion.div
            aria-hidden="true"
            style={shouldReduceMotion ? { scaleY: 1 } : { scaleY: lineScaleY }}
            className="absolute bottom-2 left-[11px] top-2 w-[2px] origin-top bg-saffron will-change-transform sm:left-[15px]"
          />

          <div className="divide-y divide-navy/15 border-y border-navy/15">
            {upcomingEvents.map((ev, idx) => {
              const { day, month } = formatEventDateParts(ev.event_date);
              const registerTo = ev.linked_service_slug
                ? `/book?category=${ev.linked_service_category || 'course'}&service=${ev.linked_service_slug}`
                : '/book?category=course';

              return (
                <motion.article
                  key={ev.id}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: shouldReduceMotion ? 0 : idx * 0.08,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="relative py-6 sm:py-8"
                >
                  {/* Timeline node dot */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-8 h-3 w-3 rounded-full border-2 border-cream bg-saffron ring-2 ring-ink/15 sm:-left-[30px] sm:top-10"
                  />

                  <div className="flex items-start justify-between gap-4 sm:items-center sm:gap-8">
                    {/* Left: Date in large type */}
                    <div className="w-20 shrink-0 sm:w-36">
                      <div className="font-display text-3xl font-extrabold leading-none tracking-tight text-ink sm:text-5xl">
                        {day}
                      </div>
                      <div className="mt-1 text-[12px] font-bold uppercase tracking-[0.12em] text-navy sm:text-[13px]">
                        {month}
                      </div>
                    </div>

                    {/* Right: Title, Place & Register Link */}
                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-extrabold leading-snug text-ink sm:text-2xl">
                          {ev.title}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink-700 sm:text-sm">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald" />
                            <span>{ev.mode}</span>
                          </span>
                          {ev.time_label && (
                            <span className="text-ink-600">· {ev.time_label}</span>
                          )}
                        </div>
                      </div>

                      <Link
                        to={registerTo}
                        className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-terracotta"
                      >
                        <span>Register</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
