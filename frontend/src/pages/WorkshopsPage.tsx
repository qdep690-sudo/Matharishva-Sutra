import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { FALLBACK_EVENTS } from '../data/seedFallback';
import { apiRequest } from '../lib/api';
import { EventItem } from '../types';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatEventDateParts(dateStr?: string | null): {
  day: string;
  monthYear: string;
  monthHeading: string;
} {
  if (!dateStr) {
    return { day: 'TBA', monthYear: 'Date Soon', monthHeading: 'Upcoming Dates' };
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { day: 'TBA', monthYear: 'Date Soon', monthHeading: 'Upcoming Dates' };
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const monthYear = parsed
    .toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    .toUpperCase();
  const monthHeading = parsed.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
  return { day, monthYear, monthHeading };
}

function parseEventStartDate(dateStr?: string | null, timeLabel?: string | null): Date | null {
  if (!dateStr) return null;
  const dateOnly = dateStr.slice(0, 10);
  const timeMatch = (timeLabel || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!timeMatch) {
    const d = new Date(`${dateOnly}T10:00:00+05:30`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  let hours = parseInt(timeMatch[1], 10);
  const mins = parseInt(timeMatch[2], 10);
  const period = timeMatch[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  const d = new Date(`${dateOnly}T${hh}:${mm}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toIcsUtcString(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function downloadIcsFile(ev: EventItem) {
  const start = parseEventStartDate(ev.event_date, ev.time_label) || new Date(Date.now() + 86400000);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AHL//Workshops//EN',
    'BEGIN:VEVENT',
    `UID:${ev.id}@ahl-workshops`,
    `DTSTAMP:${toIcsUtcString(new Date())}`,
    `DTSTART:${toIcsUtcString(start)}`,
    `DTEND:${toIcsUtcString(end)}`,
    `SUMMARY:${escapeIcs(ev.title)}`,
    `DESCRIPTION:${escapeIcs(ev.description)}`,
    `LOCATION:${escapeIcs(ev.mode)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.slug || 'workshop'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function CountdownUnit({
  value,
  label,
  reduced,
}: {
  value: number;
  label: string;
  reduced: boolean | null;
}) {
  const formatted = String(value).padStart(2, '0');
  return (
    <div className="flex flex-col items-center justify-center rounded-[18px] border border-ivory/20 bg-forest/75 px-2 py-3 text-center backdrop-blur-md sm:px-4 sm:py-4">
      <div className="relative h-8 overflow-hidden sm:h-11">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: EASE_OUT_EXPO }}
            className="block font-display text-2xl font-extrabold leading-none text-turmeric sm:text-4xl"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ivory/75 sm:text-[11px]">
        {label}
      </span>
    </div>
  );
}

export function WorkshopsPage() {
  const shouldReduceMotion = useReducedMotion();
  const [events, setEvents] = useState<EventItem[]>(FALLBACK_EVENTS);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySubmitted, setNotifySubmitted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const nextSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: nextSectionRef,
    offset: ['start end', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  useEffect(() => {
    apiRequest<{ events: EventItem[] }>('/public/events')
      .then((res) => {
        if (res.events && res.events.length > 0) {
          setEvents(res.events);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const da = parseEventStartDate(a.event_date, a.time_label)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const db = parseEventStartDate(b.event_date, b.time_label)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return da - db;
    });
  }, [events]);

  const nextEvent = sortedEvents[0] || null;

  const countdown = useMemo(() => {
    if (!nextEvent) return null;
    const target = parseEventStartDate(nextEvent.event_date, nextEvent.time_label);
    if (!target) return null;
    const diff = target.getTime() - nowMs;
    if (diff <= 0) return { started: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { started: false, days, hours, minutes, seconds };
  }, [nextEvent, nowMs]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.event_type).filter(Boolean)));
    return ['All', ...unique];
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return sortedEvents;
    return sortedEvents.filter((e) => e.event_type === selectedCategory);
  }, [sortedEvents, selectedCategory]);

  const groupedByMonth = useMemo(() => {
    const groups: { month: string; items: EventItem[] }[] = [];
    filteredEvents.forEach((ev) => {
      const { monthHeading } = formatEventDateParts(ev.event_date);
      const existing = groups.find((g) => g.month === monthHeading);
      if (existing) {
        existing.items.push(ev);
      } else {
        groups.push({ month: monthHeading, items: [ev] });
      }
    });
    return groups;
  }, [filteredEvents]);

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    setNotifySubmitted(true);
    setNotifyEmail('');
  };

  return (
    <PageTransition>
      <PageHeroBanner
        kicker="Live Gatherings & Intensives"
        title={
          <>
            Workshops &amp;{' '}
            <span className="font-accent font-semibold italic text-turmeric">Masterclasses</span>
          </>
        }
        description="Upcoming live events led by our clinical and yoga faculty. Register online for joining links and receipts."
      />

      {/* SECTION 1: Next Up Featured Workshop */}
      {nextEvent && (
        <section className="bg-ivory pt-[clamp(48px,7vw,96px)] pb-4 text-ivory">
          <div className="section-container">
            <div
              ref={nextSectionRef}
              className="relative overflow-hidden rounded-[32px] bg-forest shadow-soft"
            >
              <motion.img
                src="/images/hero-sanctuary.jpg"
                alt={nextEvent.title}
                style={shouldReduceMotion ? undefined : { y: bgParallaxY }}
                className="pointer-events-none absolute -top-[8%] left-0 h-[116%] w-full object-cover opacity-55"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest via-forest/90 to-forest/65"
              />

              <div className="relative z-10 grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
                <div className="lg:col-span-7">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-turmeric sm:text-xs">
                    NEXT WORKSHOP
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-ivory sm:text-4xl lg:text-5xl">
                    {nextEvent.title}
                  </h2>
                  <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
                    {nextEvent.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 bg-forest/70 px-3 py-1.5 text-xs font-semibold text-ivory backdrop-blur-sm">
                      <Clock className="h-3.5 w-3.5 text-turmeric" />
                      {nextEvent.time_label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 bg-forest/70 px-3 py-1.5 text-xs font-semibold text-ivory backdrop-blur-sm">
                      <MapPin className="h-3.5 w-3.5 text-turmeric" />
                      {nextEvent.mode}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="font-display text-2xl font-extrabold text-turmeric sm:text-3xl">
                      {nextEvent.fee_inr > 0
                        ? `₹${nextEvent.fee_inr.toLocaleString('en-IN')}`
                        : 'Open'}
                    </span>

                    <Link
                      to={
                        nextEvent.linked_service_slug
                          ? `/book?category=${nextEvent.linked_service_category || 'course'}&service=${nextEvent.linked_service_slug}`
                          : '/book?category=course'
                      }
                      className="btn-primary"
                    >
                      Register <ArrowRight className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => downloadIcsFile(nextEvent)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-amber bg-transparent px-5 py-2.5 text-sm font-bold text-amber transition-colors hover:bg-amber hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
                    >
                      <CalendarPlus className="h-4 w-4" /> Add to calendar
                    </button>
                  </div>
                </div>

                {/* Live Countdown */}
                {countdown && (
                  <div className="lg:col-span-5">
                    {countdown.started ? (
                      <div className="rounded-[20px] border border-turmeric/50 bg-forest/80 p-6 text-center backdrop-blur-md">
                        <span className="font-display text-2xl font-extrabold text-turmeric sm:text-3xl">
                          Happening now
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-2 sm:gap-3">
                        <CountdownUnit value={countdown.days} label="Days" reduced={shouldReduceMotion} />
                        <CountdownUnit value={countdown.hours} label="Hours" reduced={shouldReduceMotion} />
                        <CountdownUnit value={countdown.minutes} label="Minutes" reduced={shouldReduceMotion} />
                        <CountdownUnit value={countdown.seconds} label="Seconds" reduced={shouldReduceMotion} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: All Upcoming Events (Ticket-Style Rows) */}
      <section className="bg-ivory py-[clamp(48px,7vw,96px)] text-forest">
        <div className="section-container">
          <FadeUp>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="kicker">Upcoming Calendar</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-5xl">
                  All Upcoming{' '}
                  <span className="font-accent font-semibold italic text-clay">Events</span>
                </h2>
              </div>

              {/* Category Filter Chips */}
              <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                        active
                          ? 'bg-forest text-ivory shadow-card'
                          : 'border border-forest/15 bg-white text-forest hover:border-forest'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </FadeUp>

          {loading ? (
            <div className="mt-10 text-sm text-forest/70">Loading workshops...</div>
          ) : groupedByMonth.length === 0 ? (
            <div className="mt-10 rounded-[20px] border border-forest/15 bg-white p-10 text-center text-sm text-forest/75">
              New workshops will be announced shortly.
            </div>
          ) : (
            <div className="mt-10 space-y-12">
              <AnimatePresence mode="popLayout">
                {groupedByMonth.map((group) => (
                  <motion.div
                    key={group.month}
                    layout={!shouldReduceMotion}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                  >
                    <div className="mb-5 flex items-center gap-4">
                      <h3 className="shrink-0 font-display text-lg font-extrabold text-forest sm:text-xl">
                        {group.month}
                      </h3>
                      <div className="h-px w-full bg-forest/15" />
                    </div>

                    <div className="space-y-5">
                      {group.items.map((ev, idx) => {
                        const { day, monthYear } = formatEventDateParts(ev.event_date);
                        return (
                          <FadeUp key={ev.id} delay={Math.min(idx, 4) * 0.06}>
                            <article className="group flex flex-col overflow-hidden rounded-[24px] border border-forest/10 bg-white shadow-card transition-transform duration-300 hover:-translate-y-1 sm:flex-row">
                              {/* Left / Top Stub */}
                              <div className="relative flex items-center justify-between border-b-2 border-dashed border-ivory/35 bg-forest px-6 py-5 text-turmeric sm:w-44 sm:shrink-0 sm:flex-col sm:justify-center sm:border-b-0 sm:border-r-2 sm:py-6 sm:text-center">
                                {/* Mobile Notches (Left/Right at bottom seam) */}
                                <span
                                  aria-hidden="true"
                                  className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-ivory sm:hidden"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute -bottom-3 -right-3 h-6 w-6 rounded-full bg-ivory sm:hidden"
                                />
                                {/* Desktop Notches (Top/Bottom at right seam) */}
                                <span
                                  aria-hidden="true"
                                  className="absolute -right-3 -top-3 hidden h-6 w-6 rounded-full bg-ivory sm:block"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute -bottom-3 -right-3 hidden h-6 w-6 rounded-full bg-ivory sm:block"
                                />

                                <div
                                  className={`font-display text-4xl font-extrabold leading-none sm:text-5xl ${
                                    shouldReduceMotion
                                      ? ''
                                      : 'transition-transform duration-300 group-hover:-rotate-3'
                                  }`}
                                >
                                  {day}
                                </div>
                                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-turmeric/90 sm:mt-2">
                                  {monthYear}
                                </div>
                              </div>

                              {/* Right Ticket Body */}
                              <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:gap-6">
                                <div className="min-w-0 flex-1">
                                  <span className="inline-block rounded-full bg-sage/60 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-forest">
                                    {ev.event_type}
                                  </span>
                                  <h4 className="mt-2 font-display text-xl font-extrabold text-forest sm:text-2xl">
                                    {ev.title}
                                  </h4>
                                  <p className="mt-1 line-clamp-1 text-sm text-forest/75">
                                    {ev.description}
                                  </p>
                                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-semibold text-forest/80">
                                    <span className="inline-flex items-center gap-1.5">
                                      <Clock className="h-3.5 w-3.5 text-clay" />
                                      {ev.time_label}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                      <MapPin className="h-3.5 w-3.5 text-clay" />
                                      {ev.mode}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-forest/10 pt-4 sm:shrink-0 sm:items-end sm:border-t-0 sm:pt-0">
                                  <div className="font-display text-2xl font-extrabold text-ruby sm:text-3xl">
                                    {ev.fee_inr > 0
                                      ? `₹${ev.fee_inr.toLocaleString('en-IN')}`
                                      : 'Open'}
                                  </div>
                                  <Link
                                    to={
                                      ev.linked_service_slug
                                        ? `/book?category=${ev.linked_service_category || 'course'}&service=${ev.linked_service_slug}`
                                        : '/book?category=course'
                                    }
                                    className="btn-primary w-full justify-center sm:w-auto"
                                  >
                                    Register <ArrowRight className="h-4 w-4" />
                                  </Link>
                                </div>
                              </div>
                            </article>
                          </FadeUp>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: Slim Dark Strip */}
      <section className="dark-section-bg py-10 text-cream sm:py-12">
        <div className="section-container flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ivory sm:text-3xl">
              Never miss a workshop
            </h2>
            <p className="mt-1 text-sm text-ivory/75">
              Get a short heads-up when new seasonal intensives and masterclasses open.
            </p>
          </div>

          {notifySubmitted ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-2 px-5 py-3 text-sm font-bold text-turmeric">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Thank you! We&apos;ll keep you posted on upcoming workshops.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNotifySubmit}
              className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto"
            >
              <label htmlFor="workshop-updates-email" className="sr-only">
                Email me updates
              </label>
              <input
                id="workshop-updates-email"
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="Email me updates"
                className="min-h-[48px] w-full rounded-[20px] border border-ivory/20 bg-ivory px-4 py-2.5 text-sm text-forest placeholder:text-forest/50 focus:outline-none focus:ring-2 focus:ring-turmeric sm:w-72"
              />
              <button type="submit" className="btn-primary shrink-0">
                Notify Me
              </button>
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
