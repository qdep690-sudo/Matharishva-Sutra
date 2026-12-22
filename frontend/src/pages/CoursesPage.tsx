import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CoursesPage() {
  const { services } = useSite();
  const { hash } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const [audienceFilter, setAudienceFilter] = useState<'all' | 'medical' | 'wellness'>('all');

  const courses = useMemo(() => services.filter((s) => s.category === 'course'), [services]);

  const counts = useMemo(() => {
    const medical = courses.filter(
      (c) => c.sub_category === 'bams' || c.sub_category === 'workshop'
    ).length;
    const wellness = courses.filter((c) => c.sub_category !== 'bams').length;
    return { all: courses.length, medical, wellness };
  }, [courses]);

  const filtered = useMemo(() => {
    if (audienceFilter === 'all') return courses;
    if (audienceFilter === 'medical') {
      return courses.filter((c) => c.sub_category === 'bams' || c.sub_category === 'workshop');
    }
    return courses.filter((c) => c.sub_category !== 'bams');
  }, [courses, audienceFilter]);

  const [openCourseId, setOpenCourseId] = useState<string | null>(() => courses[0]?.id || null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const userToggledRef = useRef(false);

  // Deep link support (#course-id or #course-slug)
  useEffect(() => {
    if (!hash) return;
    const targetKey = hash.replace(/^#/, '');
    const matched = courses.find((c) => c.id === targetKey || c.slug === targetKey);
    if (matched) {
      setAudienceFilter('all');
      setOpenCourseId(matched.id);
      window.setTimeout(() => {
        rowRefs.current[matched.id]?.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 120);
    }
  }, [hash, courses, shouldReduceMotion]);

  // Keep first row open by default when courses load or filter changes if current open isn't in filtered
  useEffect(() => {
    if (filtered.length === 0) return;
    if (openCourseId && !filtered.some((c) => c.id === openCourseId)) {
      setOpenCourseId(filtered[0].id);
    } else if (!openCourseId && !userToggledRef.current) {
      setOpenCourseId(filtered[0].id);
    }
  }, [filtered, openCourseId]);

  const handleToggleRow = (courseId: string) => {
    userToggledRef.current = true;
    const nextOpen = openCourseId === courseId ? null : courseId;
    setOpenCourseId(nextOpen);

    if (nextOpen) {
      window.setTimeout(() => {
        rowRefs.current[nextOpen]?.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 80);
    }
  };

  return (
    <PageTransition>
      <PageHeroBanner
        kicker={
          <>
            <GraduationCap className="h-3.5 w-3.5" /> Structured Learning Academy
          </>
        }
        title={
          <>
            Ayurveda &amp; Yoga{' '}
            <span className="font-accent font-semibold italic text-turmeric">Courses</span>
          </>
        }
        description="Structured curriculums, schedules, and fees for BAMS students, clinicians, and wellness enthusiasts."
      />

      {/* Course Index on --ivory */}
      <section className="bg-ivory py-[clamp(48px,7vw,96px)] text-forest">
        <div className="section-container">
          <FadeUp>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="kicker">Course Index</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-4xl">
                  Structured Curriculums &amp; Batches
                </h2>
              </div>
            </div>
          </FadeUp>

          {/* Sticky Filter Chips under Navbar */}
          <div className="sticky top-20 z-30 -mx-4 mt-6 border-b border-forest/10 bg-ivory/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0">
            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
              {[
                { id: 'all', label: 'All', count: counts.all },
                { id: 'medical', label: 'BAMS & Clinical Tracks', count: counts.medical },
                { id: 'wellness', label: 'Non-Medical & Yoga Techniques', count: counts.wellness },
              ].map((chip) => {
                const active = audienceFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setAudienceFilter(chip.id as typeof audienceFilter)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? 'bg-forest text-ivory shadow-card'
                        : 'border border-forest/15 bg-white text-forest hover:border-forest'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                        active ? 'bg-turmeric text-forest' : 'bg-forest/10 text-forest'
                      }`}
                    >
                      {chip.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accordion List */}
          <div className="mt-6 divide-y divide-forest/15 border-b border-forest/15">
            <AnimatePresence mode="popLayout">
              {filtered.map((course, idx) => {
                const isOpen = openCourseId === course.id;
                const numLabel = String(idx + 1).padStart(2, '0');
                const durationParts = (course.duration_label || '').split('·').map((p) => p.trim());
                const durationText = durationParts[0] || course.duration_label;
                const modeText = durationParts[1] || 'Live online';

                return (
                  <motion.div
                    key={course.id}
                    id={course.id}
                    ref={(el) => {
                      rowRefs.current[course.id] = el;
                    }}
                    layout={!shouldReduceMotion}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: EASE_OUT_EXPO }}
                    className="scroll-mt-36"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`course-panel-${course.id}`}
                      onClick={() => handleToggleRow(course.id)}
                      className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-transform duration-200 hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest sm:py-6"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
                        <span
                          className={`font-display text-3xl font-extrabold leading-none transition-colors sm:text-5xl ${
                            isOpen
                              ? 'text-ruby'
                              : 'text-navy/25 group-hover:text-ruby'
                          }`}
                        >
                          {numLabel}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 font-display text-lg font-extrabold leading-snug text-forest sm:text-2xl">
                            {course.title}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-sage/60 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                              {course.audience_tag || 'Course'}
                            </span>
                            <span className="rounded-full border border-forest/15 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-forest/80">
                              {durationText}
                            </span>
                            <span className="rounded-full border border-forest/15 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-forest/80">
                              {modeText}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                        <span className="font-display text-lg font-extrabold text-terracotta sm:text-2xl">
                          ₹{course.fee_inr.toLocaleString('en-IN')}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? 'border-navy bg-navy text-amber'
                              : 'border-navy/20 bg-white text-navy group-hover:border-navy'
                          }`}
                        >
                          <Plus
                            className={`h-4 w-4 transition-transform duration-300 ${
                              isOpen ? 'rotate-45' : 'rotate-0'
                            }`}
                          />
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`course-panel-${course.id}`}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { height: 'auto', opacity: 1 }
                          }
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.35,
                            ease: EASE_OUT_EXPO,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-8 pb-8 pt-2 lg:grid-cols-12 lg:gap-8">
                            {/* Left: Photo + Floating Schedule Chip */}
                            <div className="lg:col-span-4">
                              <div className="relative h-56 overflow-hidden rounded-[20px] border border-forest/10 shadow-card sm:h-64">
                                <img
                                  src={course.image_url || '/images/ayurvedic-herbs.jpg'}
                                  alt={course.title}
                                  className="h-full w-full object-cover"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent"
                                />
                                {course.schedule_summary && (
                                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1 text-xs font-bold text-forest shadow-card backdrop-blur-sm">
                                    <Clock className="h-3.5 w-3.5 text-clay" />
                                    {course.schedule_summary}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Middle: Short Description + Curriculum Stepper Timeline */}
                            <div className="lg:col-span-5">
                              <p className="line-clamp-3 text-sm leading-relaxed text-forest/80 sm:text-base">
                                {course.short_description || course.full_description}
                              </p>

                              {(course.curriculum || []).length > 0 && (
                                <div className="mt-6">
                                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-clay">
                                    Curriculum
                                  </div>

                                  {/* Desktop Horizontal Stepper */}
                                  <div className="relative mt-4 hidden sm:block">
                                    <div className="absolute left-4 right-4 top-4 h-[2px] bg-forest/15">
                                      <motion.div
                                        initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
                                        animate={{ scaleX: 1 }}
                                        transition={{
                                          duration: shouldReduceMotion ? 0 : 0.65,
                                          ease: EASE_OUT_EXPO,
                                        }}
                                        style={{ transformOrigin: 'left center' }}
                                        className="h-full w-full bg-turmeric"
                                      />
                                    </div>

                                    <div
                                      className="relative grid gap-3"
                                      style={{
                                        gridTemplateColumns: `repeat(${course.curriculum.length}, minmax(0, 1fr))`,
                                      }}
                                    >
                                      {course.curriculum.map((mod, mIdx) => (
                                        <div key={mod} className="flex flex-col items-start">
                                          <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-turmeric font-display text-xs font-extrabold text-forest ring-4 ring-ivory">
                                            {mIdx + 1}
                                          </span>
                                          <p className="mt-2.5 text-xs font-semibold leading-snug text-forest/85">
                                            {mod}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Mobile Vertical Timeline */}
                                  <div className="relative mt-4 space-y-4 pl-8 sm:hidden">
                                    <div className="absolute bottom-3 left-[11px] top-3 w-[2px] bg-forest/15">
                                      <motion.div
                                        initial={{ scaleY: shouldReduceMotion ? 1 : 0 }}
                                        animate={{ scaleY: 1 }}
                                        transition={{
                                          duration: shouldReduceMotion ? 0 : 0.55,
                                          ease: EASE_OUT_EXPO,
                                        }}
                                        style={{ transformOrigin: 'top center' }}
                                        className="h-full w-full bg-turmeric"
                                      />
                                    </div>

                                    {course.curriculum.map((mod, mIdx) => (
                                      <div key={mod} className="relative">
                                        <span className="absolute -left-8 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-turmeric font-display text-[11px] font-extrabold text-forest ring-4 ring-ivory">
                                          {mIdx + 1}
                                        </span>
                                        <p className="text-xs font-semibold leading-snug text-forest/85">
                                          {mod}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Right: Eligibility, Highlights, Fee & Enrol Now */}
                            <div className="flex flex-col justify-between rounded-[20px] border border-forest/10 bg-white p-5 lg:col-span-3">
                              <div className="space-y-4">
                                <div>
                                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                    Who it&apos;s for
                                  </div>
                                  <div className="mt-1 text-sm font-bold text-forest">
                                    {course.eligibility || 'Open to all learners'}
                                  </div>
                                </div>

                                {(course.highlights || []).length > 0 && (
                                  <div>
                                    <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                      Highlights
                                    </div>
                                    <ul className="mt-2 space-y-1.5 text-xs text-forest/85">
                                      {course.highlights.map((h) => (
                                        <li key={h} className="flex items-start gap-1.5">
                                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-2" />
                                          <span>{h}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              <div className="mt-6 border-t border-forest/10 pt-4">
                                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                  Total Fee
                                </div>
                                <div className="mt-0.5 font-display text-2xl font-extrabold text-forest">
                                  ₹{course.fee_inr.toLocaleString('en-IN')}
                                </div>
                                <Link
                                  to={`/book?category=course&service=${course.slug}`}
                                  className="btn-primary mt-3 w-full justify-center"
                                >
                                  Enrol Now <ArrowRight className="h-4 w-4" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Slim Dark --forest CTA Banner */}
      <section className="bg-forest py-10 text-ivory sm:py-12">
        <div className="section-container flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold text-ivory sm:text-3xl">
            Not sure which course fits you?
          </h2>
          <Link to="/book?category=ayurveda" className="btn-primary">
            Talk to us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
