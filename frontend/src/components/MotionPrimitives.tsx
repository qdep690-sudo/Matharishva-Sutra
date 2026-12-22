import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DEFAULT_IMAGE_OVERLAY =
  'pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-ink/5 to-ink/10';

export function FadeUp({
  children,
  delay = 0,
  y = 22,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialImage({
  src,
  alt,
  wrapperClassName = '',
  imgClassName = 'object-center',
  overlayClassName,
  loading = 'lazy',
  children,
}: {
  src: string;
  alt: string;
  wrapperClassName?: string;
  imgClassName?: string;
  overlayClassName?: string;
  loading?: 'lazy' | 'eager';
  children?: React.ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden bg-cream-100 ${wrapperClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
      <div
        aria-hidden="true"
        className={
          overlayClassName
            ? `pointer-events-none absolute inset-0 ${overlayClassName}`
            : DEFAULT_IMAGE_OVERLAY
        }
      />
      {children}
    </div>
  );
}

export function ParallaxImage({
  src,
  alt,
  wrapperClassName = '',
  imgClassName = 'object-center',
  overlayClassName,
  loading = 'lazy',
  children,
}: {
  src: string;
  alt: string;
  wrapperClassName?: string;
  imgClassName?: string;
  overlayClassName?: string;
  loading?: 'lazy' | 'eager';
  children?: React.ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.12 });

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-cream-100 ${wrapperClassName}`}>
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.25 }
        }
        animate={
          inView
            ? shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : undefined
        }
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        className="relative h-full w-full overflow-hidden"
      >
        <motion.img
          src={src}
          alt={alt}
          loading={loading}
          style={shouldReduceMotion ? undefined : { y: parallaxY }}
          className={`relative -top-[6%] h-[112%] w-full object-cover will-change-transform ${imgClassName}`}
        />
        <div
          aria-hidden="true"
          className={
            overlayClassName
              ? `pointer-events-none absolute inset-0 ${overlayClassName}`
              : DEFAULT_IMAGE_OVERLAY
          }
        />
        {children}
      </motion.div>
    </div>
  );
}

export function PageHeroBanner({
  kicker,
  title,
  description,
  actions,
}: {
  kicker: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="page-hero">
      {/* Subtle decorative circle & leaf-inspired shape in --forest-2 at top right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-forest-2/60 sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-12 top-6 h-44 w-44 rounded-tl-[80px] rounded-br-[80px] bg-forest-2/40"
      />

      <div className="section-container relative z-10 w-full">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="max-w-3xl text-left"
        >
          <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
            {kicker}
          </span>

          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-ivory">
            {title}
          </h1>

          {description && (
            <p className="mt-3 max-w-[640px] text-[18px] leading-[1.5] text-ivory/70">
              {description}
            </p>
          )}

          {actions && <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export function ClipRevealImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  imgClassName = 'object-center',
  overlayClassName,
  delay = 0,
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  imgClassName?: string;
  overlayClassName?: string;
  delay?: number;
  loading?: 'lazy' | 'eager';
}) {
  const shouldReduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.15 });

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-cream-100 ${wrapperClassName}`}>
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.2 }
        }
        animate={
          inView
            ? shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : undefined
        }
        transition={{ duration: 0.75, delay, ease: EASE_OUT_EXPO }}
        className="relative h-full w-full overflow-hidden"
      >
        <motion.img
          src={src}
          alt={alt}
          loading={loading}
          initial={shouldReduceMotion ? undefined : { scale: 1.08 }}
          animate={inView && !shouldReduceMotion ? { scale: 1 } : undefined}
          transition={{ duration: 0.9, delay, ease: EASE_OUT_EXPO }}
          className={`object-cover ${imgClassName} ${className}`}
        />
        <div
          aria-hidden="true"
          className={
            overlayClassName
              ? `pointer-events-none absolute inset-0 ${overlayClassName}`
              : DEFAULT_IMAGE_OVERLAY
          }
        />
      </motion.div>
    </div>
  );
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const scrollTop = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        document.body.scrollHeight - window.innerHeight
      );
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    document.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      document.removeEventListener('scroll', scheduleUpdate, true);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: 'scaleX(0)',
          background: 'linear-gradient(90deg, var(--amber-deep) 0%, var(--amber-light) 50%, var(--amber) 100%)',
          boxShadow: '0 0 8px rgba(255, 181, 71, 0.5)',
        }}
      />
    </div>
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
