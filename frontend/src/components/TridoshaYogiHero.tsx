import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

interface TridoshaYogiHeroProps {
  triggerRef: React.RefObject<HTMLElement | null>;
}

type DoshaId = 'vata' | 'pitta' | 'kapha';

interface DoshaConfig {
  id: DoshaId;
  num: string;
  name: string;
  sanskrit: string;
  pillBadge: string;
  description: string;
  secondaryCta: string;
  nextIndex: number;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  badgeClass: string;
  ambientRadial: string;
  leftPills: string[];
  rightPills: string[];
  topNodeLabel: string[];
  midNodeLabel: string[];
  lowNodeLabel: string[];
}

const DOSHAS: DoshaConfig[] = [
  {
    id: 'vata',
    num: '01',
    name: 'VATA',
    sanskrit: 'वात',
    pillBadge: '01 • Vata (Air & Space)',
    description: 'Movement, breath & creative mind.',
    secondaryCta: 'Explore Pitta & Kapha',
    nextIndex: 1,
    accent: '#4DE3D0',
    accentSoft: '#B8F6EE',
    accentGlow: 'rgba(77, 227, 208, 0.24)',
    badgeClass: 'border-[#4DE3D0]/50 bg-[#0E2E35]/80 text-[#B8F6EE]',
    ambientRadial:
      'radial-gradient(circle at 70% 50%, rgba(77,227,208,0.22) 0%, rgba(23,44,82,0.14) 40%, rgba(17,19,38,0) 70%)',
    leftPills: ['Creative', 'Alert', 'Light', 'Mobile'],
    rightPills: ['Subtle', 'Dry', 'Cool', 'Flowing'],
    topNodeLabel: ['Nerve Conduction', '& Thought'],
    midNodeLabel: ['Breath &', 'Circulation'],
    lowNodeLabel: ['Neural Spine', 'Pathways'],
  },
  {
    id: 'pitta',
    num: '02',
    name: 'PITTA',
    sanskrit: 'पित्त',
    pillBadge: '02 • Pitta (Fire & Water)',
    description: 'Digestion, focus & inner fire.',
    secondaryCta: 'Explore Vata & Kapha',
    nextIndex: 2,
    accent: '#E89B37',
    accentSoft: '#FFE0A3',
    accentGlow: 'rgba(232, 155, 55, 0.28)',
    badgeClass: 'border-[#E89B37]/55 bg-[#362410]/85 text-[#FFE0A3]',
    ambientRadial:
      'radial-gradient(circle at 70% 50%, rgba(232,155,55,0.24) 0%, rgba(200,100,59,0.10) 42%, rgba(17,19,38,0) 70%)',
    leftPills: ['Focused', 'Sharp', 'Warm', 'Intense'],
    rightPills: ['Transformative', 'Luminous', 'Decisive', 'Passionate'],
    topNodeLabel: ['Sharp Intelligence', '& Focus'],
    midNodeLabel: ['Metabolism', '& Heat'],
    lowNodeLabel: ['Agni / Digestive Fire'],
  },
  {
    id: 'kapha',
    num: '03',
    name: 'KAPHA',
    sanskrit: 'कफ',
    pillBadge: '03 • Kapha (Earth & Water)',
    description: 'Stability, strength & calm.',
    secondaryCta: 'Explore Vata & Pitta',
    nextIndex: 0,
    accent: '#34D399',
    accentSoft: '#BDF8DF',
    accentGlow: 'rgba(52, 211, 153, 0.24)',
    badgeClass: 'border-[#34D399]/50 bg-[#0D3026]/85 text-[#BDF8DF]',
    ambientRadial:
      'radial-gradient(circle at 70% 52%, rgba(52,211,153,0.22) 0%, rgba(27,94,85,0.16) 42%, rgba(17,19,38,0) 72%)',
    leftPills: ['Grounded', 'Steady', 'Calm', 'Patient'],
    rightPills: ['Nourishing', 'Loving', 'Resilient', 'Enduring'],
    topNodeLabel: ['Nourishing', '& Calm'],
    midNodeLabel: ['Lubrication', '& Resilience'],
    lowNodeLabel: ['Strength & Stability'],
  },
];

// Coordinates inside viewBox="0 0 640 480" where the glassmorphic yogi is centered at x=320
const LEFT_PILL_ANCHORS: Array<{ px: number; py: number; ax: number; ay: number }> = [
  { px: 118, py: 132, ax: 278, ay: 185 },
  { px: 102, py: 204, ax: 266, ay: 222 },
  { px: 102, py: 276, ax: 272, ay: 260 },
  { px: 122, py: 344, ax: 282, ay: 300 },
];

const RIGHT_PILL_ANCHORS: Array<{ px: number; py: number; ax: number; ay: number }> = [
  { px: 522, py: 132, ax: 362, ay: 185 },
  { px: 538, py: 204, ax: 374, ay: 222 },
  { px: 538, py: 276, ax: 368, ay: 260 },
  { px: 518, py: 344, ax: 358, ay: 300 },
];

export function TridoshaYogiHero({ triggerRef }: TridoshaYogiHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-driven Dosha switching (0–33% Vata, 33–66% Pitta, 66–100% Kapha)
  useEffect(() => {
    const triggerEl = triggerRef.current;
    const stageEl = stageRef.current;
    if (!triggerEl || !stageEl || prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          const next = p < 0.33 ? 0 : p < 0.67 ? 1 : 2;
          setActiveIdx((prev) => (prev === next ? prev : next));
        },
      });
    }, stageEl);

    return () => ctx.revert();
  }, [triggerRef, prefersReduced]);

  const active = DOSHAS[activeIdx] || DOSHAS[0];

  const selectDosha = (idx: number, shouldScroll = true) => {
    setActiveIdx(idx);
    if (shouldScroll && !prefersReduced && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const scrollable = Math.max(0, triggerRef.current.offsetHeight - window.innerHeight);
      const targetP = idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.9;
      window.scrollTo({ top: top + scrollable * targetP, behavior: 'smooth' });
    }
  };

  const skipHero = () => {
    const next = document.getElementById('marquee-strip') || document.getElementById('ayurveda-section');
    next?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div
      ref={stageRef}
      style={{ backgroundColor: '#111326' }}
      className={`${
        prefersReduced ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]'
      } flex w-full flex-col justify-between overflow-hidden text-cream`}
    >
      {/* Deep cosmic midnight indigo background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 22%, rgba(26,38,76,0.58) 0%, rgba(17,19,38,0) 52%), linear-gradient(155deg, #111326 0%, #0E1630 58%, #15142B 100%)',
        }}
      />

      {/* Active Dosha ambient aura (GPU opacity crossfade) */}
      {DOSHAS.map((d, idx) => (
        <div
          key={d.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
          style={{
            background: d.ambientRadial,
            opacity: idx === activeIdx ? 1 : 0,
          }}
        />
      ))}

      {/* Main Content Grid */}
      <div className="section-container relative z-10 flex min-h-0 flex-1 flex-col justify-between pb-14 pt-[86px] lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-12 lg:pt-20">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-start lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E89B37] sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" /> THE TRIDOSHA JOURNEY
          </span>

          <h1 className="mt-2 font-display text-[clamp(1.65rem,5vw,2.55rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-white lg:mt-3 lg:text-[clamp(2.35rem,3.6vw,3.45rem)]">
            Your body keeps time.{' '}
            <span className="font-accent font-semibold italic text-[#E89B37]">
              Ayurveda reads it.
            </span>
          </h1>

          <p className="mt-2 max-w-md text-xs leading-relaxed text-cream/75 sm:text-sm lg:mt-4 lg:text-base">
            Synchronize your breath with Surya Namaskar. Yoga moves your body, Ayurveda balances your Doshas.
          </p>

          {/* Desktop dynamic Dosha block */}
          <div className="mt-6 hidden w-full lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-bold backdrop-blur-sm ${active.badgeClass}`}
                >
                  {active.pillBadge}
                </span>

                <h2 className="mt-3.5 font-display text-5xl font-extrabold tracking-[-0.03em] text-white xl:text-6xl">
                  {active.name}
                </h2>

                <p className="mt-1.5 text-base font-medium text-cream/85">
                  {active.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/prakriti" className="btn-primary px-6 py-3 text-sm lg:text-base">
                Discover your Prakriti <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => selectDosha(active.nextIndex)}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[20px] border border-cream/25 bg-[#111326]/60 px-5 py-3 text-sm font-bold text-cream backdrop-blur-sm transition-colors hover:border-[#E89B37] hover:text-[#FFE0A3]"
              >
                {active.secondaryCta}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Top Toggle Bar + Ultra-Transparent Glassmorphic Meditating Yogi */}
        <div className="my-auto flex flex-col items-center justify-center lg:col-span-7">
          {/* Compact Top Toggle Slider */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-cream/65 sm:block">
              SCROLL / TOGGLE TO EXPLORE VATA (AIR) &amp; KAPHA (EARTH)
            </span>
            <div
              role="tablist"
              aria-label="Select Dosha"
              className="inline-flex items-center gap-0.5 rounded-full border border-cream/20 bg-[#0C1226]/80 p-1 shadow-card backdrop-blur-md"
            >
              {DOSHAS.map((d, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <React.Fragment key={d.id}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="px-0.5 text-[10px] text-cream/35">
                        →
                      </span>
                    )}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectDosha(idx)}
                      className={`relative rounded-full px-3 py-1 text-[11px] font-bold tracking-wider transition-colors sm:px-3.5 ${
                        isActive ? 'text-white' : 'text-cream/60 hover:text-cream/90'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="tridosha-active-pill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-full border"
                          style={{
                            borderColor: `${d.accent}88`,
                            backgroundColor: `${d.accent}24`,
                            boxShadow: `0 0 18px ${d.accentGlow}`,
                          }}
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {d.name}
                        {isActive && (
                          <span className="ml-1 hidden text-[9px] opacity-85 sm:inline">
                            (ACTIVE)
                          </span>
                        )}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Transparent Wireframe Meditating Yogi SVG + Active Dosha Energy Centers & Pills */}
          <div className="relative mt-2 w-full max-w-[330px] sm:max-w-[520px] lg:mt-3 lg:max-w-[660px]">
            <svg
              viewBox="0 0 640 460"
              className="block h-auto w-full overflow-visible"
              role="img"
              aria-label={`Transparent meditating yogi in Sukhasana highlighting ${active.name} energy centers and attributes`}
            >
              <defs>
                <radialGradient id="yogiNodeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="35%" stopColor={active.accent} stopOpacity="0.72" />
                  <stop offset="100%" stopColor={active.accent} stopOpacity="0" />
                </radialGradient>
                <filter id="doshaGlow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="4.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Sacred Lotus Mandala Base beneath the seated yogi */}
              <g transform="translate(320 400)" opacity={active.id === 'kapha' ? 0.9 : 0.48}>
                <ellipse
                  cx="0"
                  cy="0"
                  rx="168"
                  ry="40"
                  fill="none"
                  stroke={active.accent}
                  strokeWidth="1"
                  opacity="0.45"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="132"
                  ry="29"
                  fill="none"
                  stroke={active.accent}
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  opacity="0.55"
                />
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const px = Math.cos(rad) * 145;
                  const py = Math.sin(rad) * 32;
                  return (
                    <path
                      key={deg}
                      d={`M0 0 Q ${px * 0.55} ${py * 0.55 - 8} ${px} ${py} Q ${px * 0.65} ${py * 0.65 + 8} 0 0`}
                      fill="none"
                      stroke={active.accent}
                      strokeWidth="0.9"
                      opacity="0.42"
                    />
                  );
                })}
                {/* Extra concentric lotus ripples for Kapha */}
                {active.id === 'kapha' && !prefersReduced && (
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="192"
                    ry="48"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="1.5"
                    opacity="0.4"
                    className="animate-pulse"
                  />
                )}
              </g>

              {/* Subtle Devanagari Watermark beside shoulder */}
              <text
                x="236"
                y="182"
                fill={active.accent}
                opacity="0.42"
                fontSize="28"
                fontWeight="600"
                className="font-devanagari"
              >
                {active.sanskrit}
              </text>

              <image
                href="/yogi-figure.png"
                x="130"
                y="35"
                width="380"
                height="380"
                opacity="0.15"
                preserveAspectRatio="xMidYMid meet"
              />

              {/* ================= ACTIVE DOSHA INTERNAL ENERGY CENTERS ================= */}
              <AnimatePresence initial={false} mode="sync">
                <motion.g
                  key={active.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.3 }}
                >
                  {active.id === 'vata' && (
                    <g>
                      {/* Neural spine & arm threads */}
                      <path
                        d="M320 100 C310 132, 330 162, 320 192 C310 222, 330 258, 320 302 M320 178 C292 184, 272 208, 250 280 M320 178 C348 184, 368 208, 390 280"
                        fill="none"
                        stroke="#4DE3D0"
                        strokeWidth="1.6"
                        opacity="0.78"
                        filter="url(#doshaGlow)"
                      />
                      {/* Crown / Brain glow */}
                      <circle cx="320" cy="96" r="28" fill="url(#yogiNodeGlow)" className={!prefersReduced ? 'animate-pulse' : ''} />
                      <circle cx="320" cy="96" r="6" fill="#FFFFFF" filter="url(#doshaGlow)" />
                      {/* Throat / Chest breath glow */}
                      <circle cx="320" cy="186" r="34" fill="url(#yogiNodeGlow)" opacity="0.85" />
                      <path
                        d="M294 202 C304 188, 314 190, 320 202 C326 190, 336 188, 346 202"
                        fill="none"
                        stroke="#B8F6EE"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        filter="url(#doshaGlow)"
                      />
                      {/* Subtle Air swirl motif */}
                      <path d="M402 156 C416 146, 428 160, 416 170 C408 176, 398 168, 404 162" fill="none" stroke="#4DE3D0" strokeWidth="1.5" opacity="0.7" />
                    </g>
                  )}

                  {active.id === 'pitta' && (
                    <g>
                      {/* Third Eye beacon */}
                      <circle cx="320" cy="108" r="28" fill="url(#yogiNodeGlow)" className={!prefersReduced ? 'animate-pulse' : ''} />
                      <circle cx="320" cy="108" r="5" fill="#FFFFFF" filter="url(#doshaGlow)" />
                      {/* Heart metabolism & heat */}
                      <circle cx="320" cy="212" r="32" fill="url(#yogiNodeGlow)" opacity="0.85" />
                      <path
                        d="M320 232 C300 218, 298 198, 312 198 C318 198, 320 206, 320 206 C320 206, 322 198, 328 198 C342 198, 340 218, 320 232 Z"
                        fill="rgba(255,181,71,0.35)"
                        stroke="#FFE0A3"
                        strokeWidth="1.8"
                        filter="url(#doshaGlow)"
                      />
                      {/* Solar Plexus inner flame (Agni / Digestive Fire) */}
                      <g transform="translate(320 288)" className={!prefersReduced ? 'animate-pulse' : ''}>
                        <circle cx="0" cy="-6" r="34" fill="url(#yogiNodeGlow)" opacity="0.85" />
                        <path
                          d="M0 -34 C12 -18, 18 -4, 14 10 C10 20, -10 20, -14 10 C-18 -4, -10 -14, -4 -22 C-2 -14, 2 -12, 0 -34 Z"
                          fill="#E89B37"
                          stroke="#FFE0A3"
                          strokeWidth="1.4"
                          filter="url(#doshaGlow)"
                        />
                        <path
                          d="M0 -16 C6 -8, 8 0, 6 8 C4 13, -4 13, -6 8 C-8 0, -4 -6, 0 -16 Z"
                          fill="#FFF4D2"
                        />
                      </g>
                      {/* Subtle Fire & Water droplets */}
                      <path d="M402 152 C408 164, 414 170, 408 180 C402 186, 392 182, 392 172 C392 166, 398 160, 402 152 Z" fill="#E89B37" opacity="0.65" />
                      <path d="M236 254 C242 264, 244 270, 236 276 C228 270, 230 264, 236 254 Z" fill="#4DE3D0" opacity="0.55" />
                    </g>
                  )}

                  {active.id === 'kapha' && (
                    <g>
                      {/* Heart nourishing calm glow */}
                      <circle cx="320" cy="212" r="38" fill="url(#yogiNodeGlow)" opacity="0.85" className={!prefersReduced ? 'animate-pulse' : ''} />
                      <circle cx="320" cy="212" r="8" fill="#BDF8DF" filter="url(#doshaGlow)" />
                      {/* Base / Pelvis strength & stability */}
                      <circle cx="320" cy="340" r="38" fill="url(#yogiNodeGlow)" opacity="0.82" />
                      <circle cx="320" cy="340" r="10" fill="#34D399" stroke="#BDF8DF" strokeWidth="1.5" filter="url(#doshaGlow)" />
                      {/* Joint nodes (lubrication & resilience) */}
                      {[
                        [268, 178],
                        [372, 178],
                        [236, 286],
                        [404, 286],
                        [218, 368],
                        [422, 368],
                      ].map(([jx, jy], jIdx) => (
                        <g key={jIdx}>
                          <circle cx={jx} cy={jy} r="12" fill="url(#yogiNodeGlow)" opacity="0.7" />
                          <circle cx={jx} cy={jy} r="3.8" fill="#BDF8DF" />
                        </g>
                      ))}
                      {/* Leaf/Earth accent */}
                      <path d="M402 162 C414 148, 424 162, 412 178 C402 184, 396 174, 402 162 Z" fill="none" stroke="#34D399" strokeWidth="1.6" opacity="0.7" />
                    </g>
                  )}
                </motion.g>
              </AnimatePresence>

              {/* Subtle anatomical leader callout labels inside the figure frame (desktop/tablet) */}
              <g className="hidden sm:block" fontSize="11" fontWeight="600" fill="rgba(244,237,224,0.88)">
                <line x1="328" y1={active.id === 'vata' ? 96 : 108} x2="366" y2="90" stroke={active.accent} strokeWidth="1" opacity="0.7" />
                <text x="372" y="88">{active.topNodeLabel[0]}</text>
                <text x="372" y="102" fill="rgba(244,237,224,0.72)">{active.topNodeLabel[1]}</text>

                <line x1="336" y1="212" x2="378" y2="212" stroke={active.accent} strokeWidth="1" opacity="0.7" />
                <text x="384" y="210">{active.midNodeLabel[0]}</text>
                <text x="384" y="224" fill="rgba(244,237,224,0.72)">{active.midNodeLabel[1]}</text>

                <text x="320" y="366" textAnchor="middle" fill={active.accentSoft} fontWeight="700">
                  {active.lowNodeLabel[0]}
                </text>
              </g>

              {/* ================= RADIATING CURVED LINES + 8 FLOATING GLASS PILLS (Desktop/Tablet) ================= */}
              <AnimatePresence initial={false} mode="sync">
                <motion.g
                  key={`pills-${active.id}`}
                  className="hidden sm:block"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.3 }}
                >
                  {LEFT_PILL_ANCHORS.map((anc, i) => {
                    const midX = (anc.px + anc.ax) / 2;
                    return (
                      <g key={`l-${i}`}>
                        <path
                          d={`M ${anc.ax} ${anc.ay} Q ${midX} ${anc.ay - 12} ${anc.px + 42} ${anc.py}`}
                          fill="none"
                          stroke={active.accent}
                          strokeWidth="1.2"
                          opacity="0.6"
                        />
                        <circle cx={anc.px + 42} cy={anc.py} r="2.8" fill={active.accentSoft} />
                        <rect
                          x={anc.px - 56}
                          y={anc.py - 16}
                          width="98"
                          height="32"
                          rx="16"
                          fill="rgba(17, 22, 44, 0.78)"
                          stroke={active.accent}
                          strokeOpacity="0.45"
                          strokeWidth="1.1"
                        />
                        <text
                          x={anc.px - 7}
                          y={anc.py + 4}
                          textAnchor="middle"
                          fill="#F4EDE0"
                          fontSize="12"
                          fontWeight="600"
                        >
                          {active.leftPills[i]}
                        </text>
                      </g>
                    );
                  })}

                  {RIGHT_PILL_ANCHORS.map((anc, i) => {
                    const midX = (anc.px + anc.ax) / 2;
                    return (
                      <g key={`r-${i}`}>
                        <path
                          d={`M ${anc.ax} ${anc.ay} Q ${midX} ${anc.ay - 12} ${anc.px - 42} ${anc.py}`}
                          fill="none"
                          stroke={active.accent}
                          strokeWidth="1.2"
                          opacity="0.6"
                        />
                        <circle cx={anc.px - 42} cy={anc.py} r="2.8" fill={active.accentSoft} />
                        <rect
                          x={anc.px - 42}
                          y={anc.py - 16}
                          width="106"
                          height="32"
                          rx="16"
                          fill="rgba(17, 22, 44, 0.78)"
                          stroke={active.accent}
                          strokeOpacity="0.45"
                          strokeWidth="1.1"
                        />
                        <text
                          x={anc.px + 11}
                          y={anc.py + 4}
                          textAnchor="middle"
                          fill="#F4EDE0"
                          fontSize="12"
                          fontWeight="600"
                        >
                          {active.rightPills[i]}
                        </text>
                      </g>
                    );
                  })}
                </motion.g>
              </AnimatePresence>
            </svg>
          </div>
        </div>

        {/* MOBILE DYNAMIC BLOCK + COMPACT 8-PILL GRID (zero overlap at 360px) */}
        <div className="w-full lg:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${active.badgeClass}`}>
              {active.pillBadge}
            </span>
            <span className="font-display text-xl font-extrabold text-white">
              {active.name}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-cream/85">{active.description}</p>

          <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
            {[...active.leftPills, ...active.rightPills].map((label) => (
              <span
                key={label}
                className="rounded-full border bg-[#0C1226]/75 px-2.5 py-0.5 text-[10px] font-semibold text-cream/90"
                style={{ borderColor: `${active.accent}55` }}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link to="/prakriti" className="btn-primary min-h-[42px] px-4 py-2 text-xs">
              Discover your Prakriti <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => selectDosha(active.nextIndex)}
              className="inline-flex min-h-[42px] items-center rounded-[16px] border border-cream/30 bg-[#111326]/65 px-3.5 py-2 text-xs font-bold text-cream"
            >
              {active.secondaryCta}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar: 3 dosha dots, caption, Skip button offset cleanly from floating scroll-to-top arrow */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-between px-4 sm:bottom-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2" role="tablist" aria-label="Tridosha stages">
          {DOSHAS.map((d, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={d.pillBadge}
                onClick={() => selectDosha(idx)}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: isActive ? 28 : 8,
                  backgroundColor: isActive ? d.accent : 'rgba(244,237,224,0.3)',
                }}
              />
            );
          })}
          <span className="ml-2 hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/70 md:inline">
            SCROLL TO AWAKEN VATA, PITTA &amp; KAPHA
          </span>
        </div>

        <button
          type="button"
          onClick={skipHero}
          className="mr-12 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E89B37]/50 bg-[#111326]/85 px-3 py-1.5 text-[11px] font-bold text-cream shadow-card backdrop-blur-sm transition-colors hover:bg-[#E89B37] hover:text-[#111326] sm:mr-14 sm:px-3.5 sm:text-xs"
        >
          Skip <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
