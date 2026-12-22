import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MARQUEE_WORDS = ['Healing', 'Ayurveda', 'Yoga', 'Prakriti'];

function MarqueeRow({
  reverse = false,
  offset = 0,
}: {
  reverse?: boolean;
  offset?: number;
}) {
  return (
    <div className="w-full overflow-hidden select-none">
      <div
        className={`flex w-max will-change-transform group-hover:[animation-play-state:paused] ${
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        }`}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center gap-5 pr-5 sm:gap-8 sm:pr-8">
            {MARQUEE_WORDS.map((word, idx) => {
              const styleIdx = idx + offset;
              const isItalic = word === 'Yoga' || word === 'Healing';
              const isOutlined = styleIdx % 2 === 1;

              return (
                <span key={`${dup}-${word}`} className="flex items-center gap-5 sm:gap-8">
                  <span
                    className={
                      isItalic
                        ? 'font-accent text-[clamp(1.75rem,6vw,6rem)] font-bold italic leading-none text-amber/[0.18]'
                        : isOutlined
                          ? 'font-display text-[clamp(1.75rem,6vw,6rem)] font-extrabold leading-none tracking-[-0.03em]'
                          : 'font-display text-[clamp(1.75rem,6vw,6rem)] font-extrabold leading-none tracking-[-0.03em] text-amber/[0.14]'
                    }
                    style={
                      !isItalic && isOutlined
                        ? {
                            color: 'transparent',
                            WebkitTextStroke: '1px rgba(255, 181, 71, 0.22)',
                          }
                        : undefined
                    }
                  >
                    {word}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-turmeric/50 sm:h-2.5 sm:w-2.5"
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function RotatingBookBadge({ reduced }: { reduced: boolean | null }) {
  return (
    <motion.div
      aria-hidden="true"
      animate={reduced ? undefined : { rotate: 360 }}
      transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      className="pointer-events-none hidden h-24 w-24 items-center justify-center md:flex"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full text-turmeric">
        <defs>
          <path
            id="bookNowCirclePath"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="10.2"
          fontWeight="800"
          letterSpacing="2.4"
          className="font-display uppercase"
        >
          <textPath href="#bookNowCirclePath" startOffset="0%">
            BOOK NOW • BOOK NOW • BOOK NOW •
          </textPath>
        </text>
        <circle cx="50" cy="50" r="4.5" fill="currentColor" />
      </svg>
    </motion.div>
  );
}

export function FinalCtaSection() {
  const shouldReduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLDivElement>(null);
  const inView = useInView(headingRef, { once: true, amount: 0.18 });

  return (
    <div className="relative z-20 bg-ivory px-3 py-12 md:px-6">
      <section
        id="final-cta-section"
        style={{
          background: 'linear-gradient(160deg, var(--navy) 0%, var(--night) 100%)',
        }}
        className="group relative mx-auto flex min-h-[320px] max-w-7xl flex-col justify-between overflow-hidden rounded-[28px] border border-amber/30 py-8 text-cream shadow-soft md:min-h-[380px] md:py-14"
      >
        {/* Top Marquee Row (Moves Left) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 z-0 opacity-95 md:top-3"
        >
          <MarqueeRow reverse={false} offset={0} />
        </div>

        {/* Bottom Marquee Row (Moves Right) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 z-0 opacity-95 md:bottom-3"
        >
          <MarqueeRow reverse={true} offset={1} />
        </div>

        {/* Subtle Dark Forest Vignette Behind Center Content for Readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(12,24,48,0.88) 0%, rgba(12,24,48,0.58) 56%, rgba(12,24,48,0.25) 100%)',
          }}
        />

        {/* Center Content */}
        <div
          ref={headingRef}
          className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 text-center sm:px-8"
        >
          {/* Rotating Circular Text Badge (Top Right of Content, Desktop/Tablet Only) */}
          <div className="absolute -top-2 right-4 md:right-2">
            <RotatingBookBadge reduced={shouldReduceMotion} />
          </div>

          <motion.h2
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={
              inView
                ? shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0 }
                : undefined
            }
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="font-display text-[clamp(2rem,5vw,4rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-ivory"
          >
            Your balance starts{' '}
            <span className="font-accent font-semibold italic text-turmeric">today.</span>
          </motion.h2>

          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={
              inView
                ? shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0 }
                : undefined
            }
            transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:gap-4"
          >
            <Link
              to="/book"
              className="btn-primary w-full px-7 sm:w-auto"
            >
              <span>Book / Consult</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-amber bg-transparent px-7 py-3 text-base font-bold text-amber transition-colors duration-200 hover:bg-amber hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-night sm:w-auto"
            >
              Contact us
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
