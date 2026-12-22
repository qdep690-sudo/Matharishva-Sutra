import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Flame, Leaf, Stethoscope } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ServiceItem } from '../types';

gsap.registerPlugin(ScrollTrigger);

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AyurvedaConsultationsSectionProps {
  brandShortCode: string;
  ayurvedaServices?: ServiceItem[];
}

function MortarIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 11h14a7 7 0 0 1-14 0Z" />
      <path d="M8 18.5h8" />
      <path d="m14.5 11 4-6" />
      <path d="M9.5 11c0-2 1.2-3.2 2.5-4" />
    </svg>
  );
}

const STATION_THRESHOLDS = [0.04, 0.34, 0.64, 0.9];

export function AyurvedaConsultationsSection({
  brandShortCode,
}: AyurvedaConsultationsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pathContainerRef = useRef<HTMLDivElement>(null);
  const desktopSvgPathRef = useRef<SVGPathElement>(null);
  const mobileSvgPathRef = useRef<SVGPathElement>(null);

  const [reachedCount, setReachedCount] = useState(shouldReduceMotion ? 4 : 1);

  const archInView = useInView(archRef, { once: true, amount: 0.12 });
  const headingInView = useInView(headingRef, { once: true, amount: 0.15 });

  const { scrollYProgress } = useScroll({
    target: archRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  const stations = [
    {
      num: '01',
      title: 'Share your story',
      description: 'Complete a calm, no-OTP online intake form with your symptoms and routine.',
      desktopOffsetClass: 'lg:pl-16',
    },
    {
      num: '02',
      title: 'Know your Prakriti',
      description: 'Map your natural Vata, Pitta, and Kapha constitution assessment.',
      desktopOffsetClass: 'lg:pl-24',
    },
    {
      num: '03',
      title: 'Meet your Vaidya',
      description: 'Connect in a focused one-to-one online medical consultation.',
      desktopOffsetClass: 'lg:pl-16',
    },
    {
      num: '04',
      title: 'Your care plan',
      description: `Diet, herbs, yoga, and follow-ups organized in your digital ${brandShortCode} case file.`,
      desktopOffsetClass: 'lg:pl-24',
    },
  ];

  useEffect(() => {
    const containerEl = pathContainerRef.current;
    if (!containerEl) return;

    const desktopPath = desktopSvgPathRef.current;
    const mobilePath = mobileSvgPathRef.current;

    const preparePath = (path: SVGPathElement | null) => {
      if (!path) return 0;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = shouldReduceMotion ? '0' : `${len}`;
      return len;
    };

    const desktopLen = preparePath(desktopPath);
    const mobileLen = preparePath(mobilePath);

    if (shouldReduceMotion) {
      setReachedCount(4);
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerEl,
        start: 'top 72%',
        end: 'bottom 68%',
        scrub: 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          if (desktopPath && desktopLen > 0) {
            desktopPath.style.strokeDashoffset = `${desktopLen * (1 - p)}`;
          }
          if (mobilePath && mobileLen > 0) {
            mobilePath.style.strokeDashoffset = `${mobileLen * (1 - p)}`;
          }

          let nextReached = 0;
          for (let i = 0; i < STATION_THRESHOLDS.length; i += 1) {
            if (p >= STATION_THRESHOLDS[i]) {
              nextReached = i + 1;
            }
          }
          setReachedCount((prev) => (prev === nextReached ? prev : nextReached));
        },
      });
    }, containerEl);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [shouldReduceMotion]);

  return (
    <section
      id="ayurveda-section"
      ref={sectionRef}
      className="relative z-20 overflow-x-clip border-b border-navy/15 bg-cream py-[clamp(48px,7vw,96px)] text-ink"
    >
      <div className="section-container">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Side (Sticky on Desktop): Heading, Paragraph, Buttons & Tall Arch Photo Below */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              <span className="kicker">
                <Stethoscope className="h-3.5 w-3.5" /> Your Healing Path
              </span>
            </motion.div>

            <h2
              ref={headingRef}
              className="mt-3 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-forest sm:text-5xl lg:text-[3.1rem]"
            >
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
                  animate={
                    headingInView
                      ? shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: '0%' }
                      : undefined
                  }
                  transition={{ duration: 0.65, delay: 0.06, ease: EASE_OUT_EXPO }}
                  className="block"
                >
                  <span className="heading-accent">Ayurveda</span> Care,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
                  animate={
                    headingInView
                      ? shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: '0%' }
                      : undefined
                  }
                  transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT_EXPO }}
                  className="block"
                >
                  Digital {brandShortCode} Case Files
                </motion.span>
              </span>
            </h2>

            <motion.p
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT_EXPO }}
              className="mt-4 max-w-xl text-base leading-relaxed text-ink-700"
            >
              Consult qualified Ayurveda physicians online without OTP barriers—linking your first-time Prakriti intake, clinical prescriptions, and follow-ups in one structured case file.
            </motion.p>

            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-6 flex flex-wrap gap-3 sm:gap-4"
            >
              <Link
                to="/book?category=ayurveda&service=initial-ayurveda-consultation"
                className="btn-primary"
              >
                Consult Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/ayurveda" className="btn-secondary">
                Explore Ayurveda Care
              </Link>
            </motion.div>

            {/* Tall Arch Woman-at-Laptop Photo Below Heading & Buttons */}
            <div ref={archRef} className="mt-8 w-full max-w-[380px]">
              <div className="relative h-[320px] w-full overflow-hidden rounded-t-[999px] rounded-b-[20px] bg-sage/40 shadow-soft sm:h-[360px] lg:h-[380px]">
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.25 }
                  }
                  animate={
                    archInView
                      ? shouldReduceMotion
                        ? { opacity: 1 }
                        : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                      : undefined
                  }
                  transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
                  className="relative h-full w-full overflow-hidden"
                >
                  <motion.img
                    src="/images/ayurveda-consultation.jpg"
                    alt="Online Ayurveda medical consultation"
                    loading="lazy"
                    style={shouldReduceMotion ? undefined : { y: imageParallaxY }}
                    className="relative -top-[6%] h-[112%] w-full object-cover object-[54%_18%] will-change-transform"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/30 via-forest/5 to-transparent"
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Right Side: Scroll-Drawn Curved SVG Path + 4 Stations + Floating Herb Icons */}
          <div ref={pathContainerRef} className="relative lg:col-span-7 lg:py-6">
            {/* Desktop S-Curved SVG Line */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 820"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-12 left-0 top-10 hidden h-[calc(100%-5.5rem)] w-24 lg:block"
            >
              <defs>
                <linearGradient id="healingPathGradDesktop" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFD08A" />
                  <stop offset="100%" stopColor="#FFB547" />
                </linearGradient>
              </defs>
              <path
                d="M 28 20 C 92 140, 92 190, 62 280 C 32 370, 32 450, 62 540 C 92 630, 76 720, 48 800"
                fill="none"
                stroke="#16284C"
                strokeOpacity="0.15"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                ref={desktopSvgPathRef}
                d="M 28 20 C 92 140, 92 190, 62 280 C 32 370, 32 450, 62 540 C 92 630, 76 720, 48 800"
                fill="none"
                stroke="url(#healingPathGradDesktop)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            {/* Mobile Left-Edge Curved Line */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 800"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-10 left-2 top-8 h-[calc(100%-4.5rem)] w-8 lg:hidden"
            >
              <defs>
                <linearGradient id="healingPathGradMobile" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFD08A" />
                  <stop offset="100%" stopColor="#FFB547" />
                </linearGradient>
              </defs>
              <path
                d="M 18 12 Q 26 200 18 400 Q 10 600 18 788"
                fill="none"
                stroke="#16284C"
                strokeOpacity="0.15"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                ref={mobileSvgPathRef}
                d="M 18 12 Q 26 200 18 400 Q 10 600 18 788"
                fill="none"
                stroke="url(#healingPathGradMobile)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Floating Herb Icons beside the line */}
            <motion.div
              aria-hidden="true"
              animate={shouldReduceMotion ? undefined : { y: [-6, 6, -6], rotate: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute right-3 top-6 text-forest-2/40 lg:right-6"
            >
              <Leaf className="h-6 w-6" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              animate={shouldReduceMotion ? undefined : { y: [5, -7, 5], rotate: [3, -4, 3] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute right-4 top-[44%] text-clay/45 lg:right-10"
            >
              <MortarIcon className="h-6 w-6" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              animate={shouldReduceMotion ? undefined : { y: [-5, 5, -5], scale: [0.96, 1.05, 0.96] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute bottom-10 right-4 text-turmeric/65 lg:right-8"
            >
              <Flame className="h-6 w-6" />
            </motion.div>

            {/* 4 Healing Path Stations (No Cards) */}
            <ol className="relative space-y-10 pl-12 sm:space-y-12 sm:pl-14 lg:space-y-14 lg:pl-0">
              {stations.map((station, idx) => {
                const isReached = idx < reachedCount;
                return (
                  <motion.li
                    key={station.num}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                    whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: shouldReduceMotion ? 0 : idx * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`relative border-b border-navy/15 pb-8 last:border-b-0 last:pb-0 ${station.desktopOffsetClass}`}
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      {/* Round Numbered Node (Fills with Amber when Reached) */}
                      <span
                        aria-hidden="true"
                        className={`relative z-10 -ml-12 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold transition-all duration-300 sm:-ml-14 sm:h-12 sm:w-12 sm:text-base lg:ml-0 ${
                          isReached
                            ? 'scale-105 border-2 border-amber bg-amber text-night shadow-card'
                            : 'border-2 border-navy/25 bg-cream text-navy/65'
                        }`}
                      >
                        {station.num}
                      </span>

                      <div className="min-w-0 pt-1">
                        <h3 className="font-display text-2xl font-extrabold leading-snug text-forest sm:text-3xl">
                          {station.title}
                        </h3>
                        <p className="mt-1.5 max-w-lg text-base leading-relaxed text-ink-700">
                          {station.description}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
