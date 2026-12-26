import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  MessageCircle,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { LatestCategoryPosts } from '../components/BlogSection';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';

gsap.registerPlugin(ScrollTrigger);

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PATHWAY_TABS = [
  { key: 'consultation', label: 'First visit' },
  { key: 'follow_up', label: 'Follow-up' },
  { key: 'therapeutic_intake', label: 'Yoga assessment' },
] as const;

function shortenWords(text: string, maxWords = 20): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text;
  return `${words.slice(0, maxWords).join(' ')}…`;
}

function cleanDoctorName(name: string): string {
  return name.replace(/\s*\([^)]*Profile Configurable[^)]*\)/gi, '').trim();
}

export function AyurvedaPage() {
  const { settings, services, practitioners } = useSite();
  const shouldReduceMotion = useReducedMotion();

  const ayurvedaServices = useMemo(
    () => services.filter((s) => s.category === 'ayurveda'),
    [services]
  );

  const pathwayItems = useMemo(() => {
    return PATHWAY_TABS.map((tab, idx) => {
      const matched =
        ayurvedaServices.find((s) => s.sub_category === tab.key) || ayurvedaServices[idx];
      return {
        key: tab.key,
        label: tab.label,
        service: matched,
      };
    }).filter((item) => Boolean(item.service));
  }, [ayurvedaServices]);

  const [activeTab, setActiveTab] = useState<string>('consultation');
  const currentPathway =
    pathwayItems.find((item) => item.key === activeTab) || pathwayItems[0];

  const doctors = useMemo(
    () =>
      practitioners.filter(
        (p) => p.role_type === 'ayurveda_doctor' || p.role_type === 'both'
      ),
    [practitioners]
  );

  const steps = useMemo(
    () => [
      {
        num: '01',
        rowLabel: 'Registration',
        rowValue: 'Name, Email & WhatsApp (No OTP)',
        icon: ClipboardList,
        title: 'Patient & Medical Intake Inside One Form',
        desc: 'Complete basic registration (no OTP) and share symptoms, current medications, and Prakriti context directly in the unified booking form.',
      },
      {
        num: '02',
        rowLabel: 'First-time Intake',
        rowValue: 'Prakriti + Medical History Form',
        icon: Video,
        title: 'Scheduled Video Consultation',
        desc: 'Pick an available date & time slot and receive your online joining link plus payment receipt automatically.',
      },
      {
        num: '03',
        rowLabel: 'Clinical Notes',
        rowValue: 'Agni, Sleep, Medications & Allergies',
        icon: FileText,
        title: 'Prescriptions Sent to WhatsApp & Email',
        desc: 'Your physician updates your case file and dispatches your care plan & dietary guidance directly to your registered WhatsApp & Email.',
      },
      {
        num: '04',
        rowLabel: 'Follow-up Continuity',
        rowValue: 'Prescription & Progress Linked',
        icon: MessageCircle,
        title: 'Follow-Up Appointments & Reminders',
        desc: 'Automated reminders keep follow-ups and ongoing prescriptions linked to the same patient record.',
      },
    ],
    [settings.brand_short_code]
  );

  const [activeStep, setActiveStep] = useState(0);
  const section2Ref = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      stepRefs.current.forEach((el, idx) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });

      if (mobileLineRef.current && !shouldReduceMotion) {
        gsap.fromTo(
          mobileLineRef.current,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: mobileLineRef.current.parentElement,
              start: 'top 75%',
              end: 'bottom 65%',
              scrub: 0.4,
            },
          }
        );
      }
    }, section2Ref);

    return () => ctx.revert();
  }, [shouldReduceMotion, steps.length]);

  const caseFileCard = (
    <div>
      <div className="rounded-[20px] bg-ivory p-6 text-forest shadow-soft sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/15 pb-4">
          <div className="flex items-center gap-3">
            <BrandLogo shortCode={settings.brand_short_code} />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-clay">
                {settings.brand_short_code} Patient Record
              </div>
              <div className="font-display text-lg font-extrabold text-forest sm:text-xl">
                Structured Digital Case File
              </div>
            </div>
          </div>
          <span className="rounded-full bg-turmeric/25 px-3 py-1 text-xs font-bold text-forest">
            Case ID: {settings.brand_short_code}-CF-XXXX
          </span>
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <div
                key={step.rowLabel}
                className={`flex items-start justify-between gap-3 rounded-[14px] border px-3.5 py-3 transition-all duration-300 ${
                  isActive
                    ? 'border-turmeric bg-turmeric/20 opacity-100 shadow-sm'
                    : 'border-forest/10 bg-white/60 opacity-45'
                }`}
              >
                <div className="min-w-0">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest-2">
                    {step.rowLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-forest">{step.rowValue}</dd>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                    isActive
                      ? 'scale-100 bg-turmeric text-forest'
                      : 'scale-90 bg-forest/10 text-forest/40'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                </span>
              </div>
            );
          })}
        </dl>
      </div>
      <p className="mt-3 px-1 text-xs leading-relaxed text-ivory/70">
        <strong className="text-turmeric">Privacy &amp; Consent:</strong> Health records are
        transmitted over HTTPS with role-based access control and never shared externally.
      </p>
    </div>
  );

  return (
    <PageTransition>
      <PageHeroBanner
        kicker="Clinical Tele-Ayurveda"
        title={
          <>
            Online{' '}
            <span className="font-accent font-semibold italic text-turmeric">Ayurveda</span>{' '}
            Consultations
          </>
        }
        description="Consult qualified Ayurveda physicians online with organized digital case files and direct WhatsApp & Email prescription delivery."
        actions={
          <>
            <Link
              to="/book?category=ayurveda&service=initial-ayurveda-consultation"
              className="page-hero-btn-primary"
            >
              Consult Now <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link to="/prakriti" className="page-hero-btn-secondary">
              Prakriti Form
            </Link>
          </>
        }
      />

      {/* SECTION 1: Tabbed Consultation Pathway Explorer */}
      <section className="border-b border-forest/10 bg-ivory py-[clamp(48px,7vw,96px)] text-forest">
        <div className="section-container">
          <FadeUp>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="kicker">Consultation Services</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-5xl">
                  Choose Your{' '}
                  <span className="font-accent font-semibold italic text-clay">Consultation</span>{' '}
                  Pathway
                </h2>
              </div>

              {/* Segmented Tab Control */}
              <div
                role="tablist"
                aria-label="Consultation pathways"
                className="flex gap-2 overflow-x-auto pb-1 sm:inline-flex sm:rounded-[20px] sm:bg-forest/5 sm:p-1.5 sm:pb-1.5"
              >
                {pathwayItems.map((tab) => {
                  const isActive = currentPathway?.key === tab.key;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative shrink-0 rounded-[16px] px-4 py-2.5 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                        isActive ? 'text-forest' : 'text-forest/70 hover:text-forest'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="ayurveda-pathway-tab"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[16px] bg-turmeric shadow-card"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </FadeUp>

          {/* Swapping Pathway Panel */}
          {currentPathway?.service && (
            <div className="mt-8 rounded-[24px] border border-forest/10 bg-ivory p-5 shadow-soft sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPathway.service.id}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: EASE_OUT_EXPO }}
                  className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                  {/* Left: Tall Arch Photo + Floating Duration Pill */}
                  <div className="lg:col-span-5">
                    <div className="relative mx-auto h-[300px] max-w-sm overflow-hidden rounded-t-[999px] rounded-b-[20px] border border-forest/10 shadow-card sm:h-[360px] lg:max-w-none">
                      <img
                        src={currentPathway.service.image_url || '/images/ayurveda-consultation.jpg'}
                        alt={currentPathway.service.title}
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/50 via-transparent to-transparent"
                      />
                      <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3.5 py-1.5 text-xs font-bold text-forest shadow-card backdrop-blur-sm">
                        <Clock className="h-3.5 w-3.5 text-clay" />
                        {currentPathway.service.duration_label}
                      </span>
                    </div>
                  </div>

                  {/* Right: Title, Short Description, Chips, Fee Pill & CTA */}
                  <div className="lg:col-span-7">
                    <span className="inline-block rounded-full bg-sage/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-forest">
                      {(currentPathway.service.slug === 'initial-ayurveda-consultation' ||
                        currentPathway.service.slug === 'follow-up-ayurveda-consultation')
                        ? 'One-to-one Video Consultation'
                        : currentPathway.service.audience_tag || currentPathway.label}
                    </span>

                    <h3 className="mt-3 font-display text-2xl font-extrabold text-forest sm:text-4xl">
                      {currentPathway.service.title}
                    </h3>

                    <p className="mt-3 max-w-xl text-base leading-relaxed text-forest/80">
                      {shortenWords(currentPathway.service.short_description, 20)}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {(currentPathway.service.highlights || []).map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-forest-2" />
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>

                    {(currentPathway.service.slug === 'initial-ayurveda-consultation' ||
                      currentPathway.service.slug === 'follow-up-ayurveda-consultation') && (
                      <div className="mt-5 max-w-md rounded-[18px] border border-forest/15 bg-white p-4 text-xs text-forest sm:text-sm">
                        <ul className="space-y-1.5">
                          <li className="flex justify-between gap-4">
                            <span className="text-forest/75">First consultation</span>
                            <span className="font-extrabold">₹1,500</span>
                          </li>
                          <li className="flex justify-between gap-4">
                            <span className="text-forest/75">Follow-up within 1 month</span>
                            <span className="font-extrabold text-emerald">free</span>
                          </li>
                          <li className="flex justify-between gap-4">
                            <span className="text-forest/75">Follow-up after 1 month</span>
                            <span className="font-extrabold">₹800</span>
                          </li>
                        </ul>
                        <p className="mt-2.5 border-t border-forest/10 pt-2 text-xs italic text-forest/75">
                          No follow-up fee within 1 month of your first consultation.
                        </p>
                      </div>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-forest/10 pt-6">
                      <span className="inline-flex items-center rounded-full bg-turmeric px-4 py-2 text-sm font-extrabold text-forest shadow-card">
                        Fee ₹{currentPathway.service.fee_inr.toLocaleString('en-IN')}
                      </span>
                      <Link
                        to={`/book?category=ayurveda&service=${currentPathway.service.slug}`}
                        className="btn-primary"
                      >
                        Consult Now <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: How Online Care Works (Dark Forest + Scroll-Synced Case File) */}
      <section
        ref={section2Ref}
        className="dark-section-bg py-[clamp(48px,7vw,96px)] text-cream"
      >
        <div className="section-container">
          <FadeUp>
            <div className="max-w-2xl">
              <span className="inline-block text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
                How Online Care Works
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ivory sm:text-5xl">
                Built Like a Clinical Case File, Delivered With{' '}
                <span className="font-accent font-semibold italic text-turmeric">Simplicity</span>
              </h2>
            </div>
          </FadeUp>

          <div className="mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Sticky Case File on Desktop, Static Above Steps on Mobile */}
            <div className="lg:sticky lg:top-[120px] lg:col-span-5">{caseFileCard}</div>

            {/* Right Column: 4 Steps (Big Numbered Blocks on Desktop, Drawing Timeline on Mobile) */}
            <div className="relative pl-10 lg:col-span-7 lg:pl-0">
              {/* Mobile Vertical Drawing Line */}
              <div
                aria-hidden="true"
                className="absolute bottom-6 left-[15px] top-6 w-[2px] bg-ivory/20 lg:hidden"
              >
                <div ref={mobileLineRef} className="h-full w-full bg-turmeric" />
              </div>

              <div className="space-y-8 lg:space-y-16">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = activeStep === idx;
                  return (
                    <div
                      key={step.num}
                      ref={(el) => {
                        stepRefs.current[idx] = el;
                      }}
                    >
                      <FadeUp delay={idx * 0.06}>
                        <div
                          className={`relative rounded-[20px] border p-6 transition-colors duration-300 sm:p-8 ${
                            isActive
                              ? 'border-turmeric/60 bg-forest-2/80'
                              : 'border-ivory/15 bg-forest-2/35'
                          }`}
                        >
                          {/* Mobile Numbered Turmeric Node */}
                          <span
                            aria-hidden="true"
                            className="absolute -left-10 top-7 flex h-8 w-8 items-center justify-center rounded-full bg-turmeric font-display text-xs font-extrabold text-forest ring-4 ring-forest lg:hidden"
                          >
                            {step.num}
                          </span>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <span className="font-display text-4xl font-extrabold leading-none text-turmeric sm:text-5xl">
                              {step.num}
                            </span>
                            <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-ivory/10 text-turmeric">
                              <Icon className="h-5 w-5" />
                            </div>
                          </div>

                          <h3 className="mt-4 font-display text-xl font-extrabold text-ivory sm:text-2xl">
                            {step.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-ivory/80 sm:text-base">
                            {step.desc}
                          </p>
                        </div>
                      </FadeUp>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Ayurveda Physicians & Care Team */}
      {doctors.length > 0 && (
        <section className="bg-ivory py-[clamp(48px,7vw,96px)] text-forest">
          <div className="section-container">
            <FadeUp>
              <span className="kicker">Clinical Faculty</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-forest sm:text-5xl">
                Ayurveda{' '}
                <span className="font-accent font-semibold italic text-clay">Physicians</span>{' '}
                &amp; Care Team
              </h2>
            </FadeUp>

            <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:pb-0">
              {doctors.map((doc, idx) => {
                const displayName = cleanDoctorName(doc.full_name);
                const languageList = doc.languages
                  .split(',')
                  .map((lang) => lang.trim())
                  .filter(Boolean);

                return (
                  <FadeUp
                    key={doc.id}
                    delay={idx * 0.08}
                    className="w-[272px] shrink-0 snap-start sm:w-[300px] lg:w-auto"
                  >
                    <article className="group">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-forest/10">
                        <img
                          src={doc.image_url || '/images/ayurveda-consultation.jpg'}
                          alt={displayName}
                          loading="lazy"
                          className={`h-full w-full object-cover object-[50%_20%] ${
                            shouldReduceMotion
                              ? ''
                              : 'transition-transform duration-500 ease-out group-hover:scale-105'
                          }`}
                        />

                        {/* Desktop Hover Bio Overlay */}
                        <div
                          className={`pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-forest via-forest/90 to-transparent p-5 pt-16 text-ivory lg:block ${
                            shouldReduceMotion
                              ? 'opacity-0 group-hover:opacity-100'
                              : 'translate-y-4 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100'
                          }`}
                        >
                          <p className="text-sm leading-relaxed text-ivory/95">{doc.bio}</p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-ruby">
                          {doc.title_subtitle}
                        </div>
                        <h3 className="mt-1 font-display text-2xl font-extrabold text-forest">
                          {displayName}
                        </h3>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {languageList.map((lang) => (
                            <span
                              key={lang}
                              className="rounded-full bg-pearl px-2.5 py-0.5 text-xs font-semibold text-navy"
                            >
                              {lang}
                            </span>
                          ))}
                        </div>
                        {/* Mobile Always-Visible Bio */}
                        <p className="mt-3 text-sm leading-relaxed text-forest/80 lg:hidden">
                          {doc.bio}
                        </p>
                      </div>
                    </article>
                  </FadeUp>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <LatestCategoryPosts category="Ayurveda" />
    </PageTransition>
  );
}
