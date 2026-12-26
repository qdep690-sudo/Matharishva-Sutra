import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Leaf,
  Plus,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LatestCategoryPosts } from '../components/BlogSection';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';
import {
  enrichCourseMeta,
  formatCoursePrice,
  getCoursePrice,
  hasYogaFeeOption,
  isEnquiryCourse,
  isLegacyNonMedicalCourse,
  isMonthlyCourseFee,
  PricingRegion,
  YogaChoice,
} from '../data/nonMedicalCourseMeta';

const REGION_STORAGE_KEY = 'courses_pricing_region';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function CourseImage({
  src,
  alt,
  scheduleSummary,
  isPublicAwareness,
}: {
  src: string | null;
  alt: string;
  scheduleSummary: string | null;
  isPublicAwareness: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPlaceholder = !src || failedSrc === src;

  return (
    <div className="relative h-56 overflow-hidden rounded-[20px] border border-forest/10 shadow-card sm:h-64">
      {showPlaceholder ? (
        <div
          role="img"
          aria-label={alt}
          className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-navy via-navy-2 to-night px-6 text-center text-ivory"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-turmeric/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-amber/10 blur-2xl"
          />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-turmeric/40 bg-ivory/10 text-turmeric">
            <Leaf className="h-6 w-6" />
          </span>
          <span className="relative mt-3 font-accent text-xs italic tracking-wide text-turmeric/90">
            {isPublicAwareness ? 'Intended for public awareness' : 'Structured Course'}
          </span>
          <p className="relative mt-1.5 line-clamp-2 max-w-[240px] font-display text-sm font-bold leading-snug text-ivory/90">
            {alt}
          </p>
        </div>
      ) : (
        <>
          <img
            src={src}
            alt={alt}
            onError={() => setFailedSrc(src)}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent"
          />
        </>
      )}

      {scheduleSummary && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1 text-xs font-bold text-forest shadow-card backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 text-clay" />
          {scheduleSummary}
        </span>
      )}
    </div>
  );
}

export function CoursesPage() {
  const { services } = useSite();
  const { hash } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const [audienceFilter, setAudienceFilter] = useState<'all' | 'medical' | 'wellness'>('all');
  const [region, setRegion] = useState<PricingRegion>(() => {
    try {
      const saved = window.sessionStorage.getItem(REGION_STORAGE_KEY);
      return saved === 'sweden' ? 'sweden' : 'india';
    } catch {
      return 'india';
    }
  });
  const [yogaChoices, setYogaChoices] = useState<Record<string, YogaChoice>>({});

  useEffect(() => {
    try {
      window.sessionStorage.setItem(REGION_STORAGE_KEY, region);
    } catch {
      // ignore storage errors
    }
  }, [region]);

  const courses = useMemo(() => {
    const seen = new Set<string>();
    const unique: typeof services = [];
    for (const s of services) {
      if (s.category !== 'course') continue;
      if (isLegacyNonMedicalCourse(s)) continue;
      const key = s.slug || s.id;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(enrichCourseMeta(s));
    }
    return unique;
  }, [services]);

  const counts = useMemo(() => {
    const medical = courses.filter(
      (c) => c.sub_category === 'bams' || c.sub_category === 'workshop'
    ).length;
    const wellness = courses.filter((c) => c.sub_category === 'non_medical').length;
    return { all: courses.length, medical, wellness };
  }, [courses]);

  const filtered = useMemo(() => {
    if (audienceFilter === 'all') return courses;
    if (audienceFilter === 'medical') {
      return courses.filter((c) => c.sub_category === 'bams' || c.sub_category === 'workshop');
    }
    return courses.filter((c) => c.sub_category === 'non_medical');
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

            {audienceFilter !== 'medical' && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium italic text-forest/75 sm:text-sm">
                  {audienceFilter === 'wellness'
                    ? 'Intended for public awareness'
                    : 'Non-medical courses are intended for public awareness'}
                </p>

                <div
                  role="group"
                  aria-label="Pricing region"
                  className="inline-flex items-center rounded-full border border-forest/15 bg-white p-0.5 shadow-sm"
                >
                  {(
                    [
                      { id: 'india', label: 'India (₹)' },
                      { id: 'sweden', label: 'Sweden (SEK)' },
                    ] as const
                  ).map((opt) => {
                    const active = region === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setRegion(opt.id)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          active
                            ? 'bg-forest text-ivory'
                            : 'text-forest/80 hover:text-forest'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Accordion List */}
          <div className="mt-6 divide-y divide-forest/15 border-b border-forest/15">
            <AnimatePresence mode="popLayout">
              {filtered.map((course, idx) => {
                const isOpen = openCourseId === course.id;
                const numLabel = String(idx + 1).padStart(2, '0');
                const enquiryOnly = isEnquiryCourse(course);
                const isNonMedical = course.sub_category === 'non_medical';
                const hasYogaOption = hasYogaFeeOption(course);
                const isMonthly = isMonthlyCourseFee(course);
                const selectedYoga: YogaChoice = hasYogaOption
                  ? yogaChoices[course.id] || 'only'
                  : 'only';
                const basePrice = getCoursePrice(course, region, 'only');
                const basePriceLabel = formatCoursePrice(basePrice, region, isMonthly);
                const selectedPrice = getCoursePrice(course, region, selectedYoga);
                const selectedPriceLabel = formatCoursePrice(selectedPrice, region, isMonthly);
                const enquiryHref = hasYogaOption
                  ? `/contact?course=${encodeURIComponent(course.slug)}&region=${region}&yoga=${selectedYoga}`
                  : `/contact?course=${encodeURIComponent(course.slug)}&region=${region}`;
                const durationParts = (course.duration_label || '').split('·').map((p) => p.trim());
                const durationText = durationParts[0] || course.duration_label;
                const modeText = durationParts[1] || (isNonMedical ? null : 'Live online');
                const stages = course.stages || [];
                const legacyCurriculum = !isNonMedical ? course.curriculum || [] : [];
                const hasStepper = stages.length > 0 || legacyCurriculum.length > 0;
                const paragraphs =
                  course.description_paragraphs && course.description_paragraphs.length > 0
                    ? course.description_paragraphs
                    : [course.short_description || course.full_description].filter(Boolean);
                const whatYouGet =
                  course.what_you_get && course.what_you_get.length > 0
                    ? course.what_you_get
                    : isNonMedical
                      ? course.highlights || []
                      : [];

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
                      className="group flex w-full items-center justify-between gap-3 py-5 text-left transition-transform duration-200 hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest sm:gap-4 sm:py-6"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-6">
                        <span
                          className={`mt-0.5 shrink-0 font-display text-2xl font-extrabold leading-none transition-colors sm:mt-0 sm:text-5xl ${
                            isOpen
                              ? 'text-ruby'
                              : 'text-navy/25 group-hover:text-ruby'
                          }`}
                        >
                          {numLabel}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-extrabold leading-snug text-forest sm:text-2xl">
                            {course.title}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-sage/60 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                              {course.audience_tag || (isNonMedical ? 'Intended for public awareness' : 'Course')}
                            </span>
                            {durationText && (
                              <span className="rounded-full border border-forest/15 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-forest/80">
                                {durationText}
                              </span>
                            )}
                            {modeText && (
                              <span className="rounded-full border border-forest/15 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-forest/80">
                                {modeText}
                              </span>
                            )}
                            {enquiryOnly ? (
                              <span className="rounded-full bg-terracotta/10 px-2.5 py-0.5 text-[11px] font-bold text-terracotta sm:hidden">
                                {basePriceLabel}
                              </span>
                            ) : (
                              <span className="font-display text-sm font-extrabold text-terracotta sm:hidden">
                                ₹{course.fee_inr.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                        {enquiryOnly ? (
                          <span className="hidden text-right font-display text-lg font-extrabold text-terracotta sm:inline sm:text-2xl">
                            {basePriceLabel}
                          </span>
                        ) : (
                          <span className="hidden font-display text-lg font-extrabold text-terracotta sm:inline sm:text-2xl">
                            ₹{course.fee_inr.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors sm:h-10 sm:w-10 ${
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
                          <div className="grid gap-6 pb-8 pt-2 lg:grid-cols-12 lg:gap-8">
                            {/* Left: Photo or Clean Placeholder + Floating Schedule Chip */}
                            <div className="lg:col-span-4">
                              <CourseImage
                                src={course.image_url}
                                alt={course.title}
                                scheduleSummary={course.schedule_summary}
                                isPublicAwareness={isNonMedical}
                              />
                            </div>

                            {/* Middle: Description, Qualification, What You Get, Yoga Add-on & Disclaimer */}
                            <div className="min-w-0 space-y-5 lg:col-span-5">
                              {isNonMedical ? (
                                <div className="space-y-3 text-sm leading-relaxed text-forest/85 sm:text-base">
                                  {paragraphs.map((para, pIdx) => (
                                    <p key={pIdx}>{para}</p>
                                  ))}
                                </div>
                              ) : (
                                <p className="line-clamp-3 text-sm leading-relaxed text-forest/80 sm:text-base">
                                  {course.short_description || course.full_description}
                                </p>
                              )}

                              {isNonMedical && course.guide_qualification && (
                                <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest">
                                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald" />
                                  <span>Guided by: {course.guide_qualification}</span>
                                </div>
                              )}

                              {isNonMedical && whatYouGet.length > 0 && (
                                <div>
                                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-clay">
                                    {course.what_you_get_label || 'What you will receive'}
                                  </div>
                                  <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-forest/85">
                                    {whatYouGet.map((item) => (
                                      <li key={item} className="flex items-start gap-2">
                                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-forest-2" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {isNonMedical && course.closing_note && (
                                <p className="font-accent text-sm font-semibold italic text-forest sm:text-base">
                                  {course.closing_note}
                                </p>
                              )}

                              {/* Legacy BAMS / Workshop stepper inside middle column */}
                              {!isNonMedical && hasStepper && (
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
                                        gridTemplateColumns: `repeat(${legacyCurriculum.length}, minmax(0, 1fr))`,
                                      }}
                                    >
                                      {legacyCurriculum.map((mod, mIdx) => (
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

                                    {legacyCurriculum.map((mod, mIdx) => (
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

                              {isNonMedical && course.yoga_addon && (
                                <div className="rounded-[16px] border border-turmeric/50 bg-amber-50/70 p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-forest">
                                      <Sparkles className="h-3.5 w-3.5 text-clay" />
                                      Optional Live Yoga Add-on
                                    </span>
                                    <span className="rounded-full bg-turmeric/30 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                                      {course.yoga_addon.schedule}
                                    </span>
                                  </div>
                                  <p className="mt-2 text-xs leading-relaxed text-forest/85 sm:text-sm">
                                    {course.yoga_addon.focus}
                                  </p>
                                </div>
                              )}

                              {isNonMedical && course.medical_disclaimer && (
                                <div className="flex items-start gap-2 rounded-[14px] border border-forest/15 bg-sand/50 px-3.5 py-2.5 text-xs italic leading-relaxed text-forest/80">
                                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                                  <span>{course.medical_disclaimer}</span>
                                </div>
                              )}
                            </div>

                            {/* Right: Eligibility / Duration / Highlights, Fee & Action Button */}
                            <div className="flex flex-col justify-between rounded-[20px] border border-forest/10 bg-white p-5 lg:col-span-3">
                              <div className="space-y-4">
                                <div>
                                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                    {isNonMedical ? 'Category' : "Who it's for"}
                                  </div>
                                  <div className="mt-1 text-sm font-bold text-forest">
                                    {isNonMedical
                                      ? 'Intended for public awareness'
                                      : course.eligibility || 'Open to all learners'}
                                  </div>
                                </div>

                                {isNonMedical && durationText && (
                                  <div>
                                    <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                      Duration
                                    </div>
                                    <div className="mt-1 text-sm font-semibold text-forest">
                                      {durationText}
                                    </div>
                                  </div>
                                )}

                                {isNonMedical && course.guide_qualification && (
                                  <div>
                                    <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                      Guided by
                                    </div>
                                    <div className="mt-1 text-sm font-semibold text-forest">
                                      {course.guide_qualification}
                                    </div>
                                  </div>
                                )}

                                {!isNonMedical && (course.highlights || []).length > 0 && (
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
                                {enquiryOnly ? (
                                  <>
                                    {hasYogaOption && (
                                      <div className="mb-3">
                                        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                          Option
                                        </div>
                                        <div
                                          role="group"
                                          aria-label={`Yoga option for ${course.title}`}
                                          className="grid grid-cols-2 rounded-full border border-forest/15 bg-sand/40 p-0.5"
                                        >
                                          {(
                                            [
                                              { id: 'only', label: 'Programme only' },
                                              { id: 'with_yoga', label: 'With Yoga' },
                                            ] as const
                                          ).map((opt) => {
                                            const active = selectedYoga === opt.id;
                                            return (
                                              <button
                                                key={opt.id}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() =>
                                                  setYogaChoices((prev) => ({
                                                    ...prev,
                                                    [course.id]: opt.id,
                                                  }))
                                                }
                                                className={`rounded-full px-2 py-1.5 text-[11px] font-bold leading-tight transition-colors ${
                                                  active
                                                    ? 'bg-forest text-ivory shadow-sm'
                                                    : 'text-forest/80 hover:text-forest'
                                                }`}
                                              >
                                                {opt.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    )}
                                    <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest/60">
                                      Fee · {region === 'sweden' ? 'Sweden (SEK)' : 'India (₹)'}
                                    </div>
                                    <div className="mt-0.5 font-display text-2xl font-extrabold text-forest">
                                      {selectedPriceLabel}
                                    </div>
                                    <Link
                                      to={enquiryHref}
                                      className="btn-primary mt-3 w-full justify-center"
                                    >
                                      Enquire Now <ArrowRight className="h-4 w-4" />
                                    </Link>
                                  </>
                                ) : (
                                  <>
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
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Full-width Stepper for Non-Medical Courses that have stages (Course 1 only) */}
                            {isNonMedical && stages.length > 0 && (
                              <div className="rounded-[20px] border border-forest/10 bg-sand/35 p-5 sm:p-6 lg:col-span-12">
                                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-clay">
                                  Step-by-Step Stages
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
                                    className="relative grid gap-6"
                                    style={{
                                      gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
                                    }}
                                  >
                                    {stages.map((stage, sIdx) => (
                                      <div key={stage.title} className="flex flex-col items-start">
                                        <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-turmeric font-display text-xs font-extrabold text-forest ring-4 ring-ivory">
                                          {sIdx + 1}
                                        </span>
                                        <div className="mt-3 font-display text-base font-extrabold text-forest">
                                          {stage.title}
                                        </div>
                                        <p className="mt-1 text-xs leading-relaxed text-forest/80 sm:text-sm">
                                          {stage.description}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Mobile Vertical Timeline */}
                                <div className="relative mt-4 space-y-5 pl-9 sm:hidden">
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

                                  {stages.map((stage, sIdx) => (
                                    <div key={stage.title} className="relative">
                                      <span className="absolute -left-9 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-turmeric font-display text-[11px] font-extrabold text-forest ring-4 ring-ivory">
                                        {sIdx + 1}
                                      </span>
                                      <div className="font-display text-sm font-extrabold text-forest">
                                        {stage.title}
                                      </div>
                                      <p className="mt-1 text-xs leading-relaxed text-forest/80">
                                        {stage.description}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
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

      <LatestCategoryPosts category="Courses" />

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
