import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Pause, Sparkles } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface PranaAsanaFlowHeroProps {
  triggerRef: React.RefObject<HTMLElement | null>;
}

type BreathPhase = 'inhale' | 'exhale';
type TempMode = 'amber' | 'teal' | 'balanced';

interface FlowPose {
  id: number;
  num: string;
  transitionTitle: string;
  shortName: string;
  breath: BreathPhase;
  breathPill: string;
  helper: string;
  temp: TempMode;
  durationSec: number;
  highlightZone: 'surya' | 'vata' | 'agni' | 'prana';
  /** Stylized central pose path (centered inside 240x240 local box) */
  head: [number, number];
  spine: string;
  limbs: string[];
  chakras: Array<[number, number]>;
  /** Compact outer ring silhouette path (centered inside 40x40 box) */
  iconHead: [number, number];
  iconBody: string;
}

const FLOW_POSES: FlowPose[] = [
  {
    id: 1,
    num: '01',
    transitionTitle: 'PRANAMASANA TO HASTA UTTANASANA',
    shortName: 'Pranamasana',
    breath: 'inhale',
    breathPill: 'Inhale • Expanding chest (Prana Vayu)',
    helper: 'Inhale deep. Feel the sun’s warmth ignite Agni.',
    temp: 'balanced',
    durationSec: 4,
    highlightZone: 'surya',
    head: [110, 62],
    spine: 'M110 78 C108 102, 118 122, 128 136',
    limbs: [
      'M112 90 C96 68, 86 48, 74 30',
      'M118 92 C104 72, 92 52, 82 34',
      'M128 136 C106 146, 86 168, 66 190',
      'M128 136 C152 134, 166 138, 174 166 L176 190',
    ],
    chakras: [
      [111, 86],
      [114, 102],
      [120, 118],
      [127, 134],
    ],
    iconHead: [20, 9],
    iconBody: 'M20 13 L20 26 M20 16 L15 20 L20 17 L25 20 M20 26 L18 35 M20 26 L22 35',
  },
  {
    id: 2,
    num: '02',
    transitionTitle: 'HASTA UTTANASANA',
    shortName: 'Hasta Uttanasana',
    breath: 'inhale',
    breathPill: 'Inhale • Lifting sternum (Udana Vayu)',
    helper: 'Reach upward through fingertips to open the heart space.',
    temp: 'amber',
    durationSec: 4,
    highlightZone: 'surya',
    head: [116, 60],
    spine: 'M116 76 C112 100, 120 124, 124 142',
    limbs: [
      'M115 88 C98 62, 86 42, 74 26',
      'M120 88 C108 62, 98 40, 90 22',
      'M124 142 C118 164, 114 180, 110 198',
      'M124 142 C128 164, 132 180, 134 198',
    ],
    chakras: [
      [115, 84],
      [116, 102],
      [120, 120],
      [124, 138],
    ],
    iconHead: [18, 9],
    iconBody: 'M18 13 C16 18, 19 23, 21 26 M18 15 L11 6 M21 26 L20 35 M21 26 L24 35',
  },
  {
    id: 3,
    num: '03',
    transitionTitle: 'PADAHASTASANA',
    shortName: 'Padahastasana',
    breath: 'exhale',
    breathPill: 'Exhale • Grounding fold (Apana Vayu)',
    helper: 'Release tension from the spine and soften the shoulders.',
    temp: 'teal',
    durationSec: 6,
    highlightZone: 'vata',
    head: [106, 162],
    spine: 'M126 106 C100 108, 94 134, 106 150',
    limbs: [
      'M104 144 C108 166, 116 182, 124 196',
      'M126 106 C132 136, 132 166, 130 196',
      'M126 106 C122 138, 120 166, 118 196',
    ],
    chakras: [
      [122, 108],
      [108, 118],
      [102, 132],
      [105, 148],
    ],
    iconHead: [15, 25],
    iconBody: 'M24 16 C16 15, 12 20, 15 24 M15 24 L20 35 M24 16 L24 35 M24 16 L21 35',
  },
  {
    id: 4,
    num: '04',
    transitionTitle: 'ASHWA SANCHALANASANA',
    shortName: 'Ashwa Sanchalanasana',
    breath: 'inhale',
    breathPill: 'Inhale • Opening hips (Prana Vayu)',
    helper: 'Gaze softly forward; lengthen the back leg with ease.',
    temp: 'balanced',
    durationSec: 4,
    highlightZone: 'vata',
    head: [148, 86],
    spine: 'M144 102 C132 122, 118 138, 108 148',
    limbs: [
      'M142 110 C150 138, 158 164, 162 192',
      'M142 110 C146 138, 148 164, 148 192',
      'M108 148 C88 158, 68 172, 48 188',
      'M108 148 C134 146, 156 150, 160 174 L158 194',
    ],
    chakras: [
      [141, 108],
      [131, 122],
      [120, 135],
      [110, 146],
    ],
    iconHead: [26, 15],
    iconBody: 'M24 19 L14 27 M24 21 L27 33 M14 27 L7 33 M14 27 L25 27 L27 33',
  },
  {
    id: 5,
    num: '05',
    transitionTitle: 'PHALAKASANA (PLANK)',
    shortName: 'Plank',
    breath: 'exhale',
    breathPill: 'Hold / Exhale • Steady core (Samana Vayu)',
    helper: 'Build balanced warmth from crown to heels.',
    temp: 'amber',
    durationSec: 6,
    highlightZone: 'agni',
    head: [184, 108],
    spine: 'M172 116 L112 138',
    limbs: [
      'M168 118 L170 184',
      'M160 122 L162 184',
      'M112 138 L46 176',
      'M112 138 L54 182',
    ],
    chakras: [
      [164, 120],
      [146, 126],
      [128, 132],
      [112, 138],
    ],
    iconHead: [30, 19],
    iconBody: 'M27 21 L10 29 M26 22 L26 33 M10 29 L5 33',
  },
  {
    id: 6,
    num: '06',
    transitionTitle: 'ASHTANGA NAMASKARA',
    shortName: 'Ashtanga Namaskara',
    breath: 'exhale',
    breathPill: 'Exhale • Humility & strength (Agni)',
    helper: 'Lower gently with knees, chest and chin kissing the earth.',
    temp: 'amber',
    durationSec: 6,
    highlightZone: 'agni',
    head: [182, 168],
    spine: 'M170 168 C148 164, 126 144, 108 148',
    limbs: [
      'M158 166 L152 146 L160 184',
      'M108 148 L92 184 L54 184',
      'M108 148 L82 184 L48 184',
    ],
    chakras: [
      [162, 165],
      [144, 158],
      [126, 150],
      [110, 148],
    ],
    iconHead: [30, 29],
    iconBody: 'M27 29 C22 28, 18 23, 14 25 L10 33 L5 33 M24 28 L25 33',
  },
  {
    id: 7,
    num: '07',
    transitionTitle: 'BHUJANGASANA (COBRA)',
    shortName: 'Cobra',
    breath: 'inhale',
    breathPill: 'Inhale • Agni ignition (Pitta focus)',
    helper: 'Lift the chest softly; let breath awaken solar energy.',
    temp: 'amber',
    durationSec: 4,
    highlightZone: 'agni',
    head: [168, 92],
    spine: 'M162 108 C154 138, 134 168, 104 176',
    limbs: [
      'M156 122 L156 184',
      'M148 128 L148 184',
      'M104 176 L46 182',
      'M104 176 L52 186',
    ],
    chakras: [
      [158, 118],
      [148, 138],
      [130, 158],
      [108, 174],
    ],
    iconHead: [26, 16],
    iconBody: 'M25 20 C23 26, 19 31, 13 32 L5 33 M24 22 L24 33',
  },
  {
    id: 8,
    num: '08',
    transitionTitle: 'ADHO MUKHA SVANASANA',
    shortName: 'Downward Dog',
    breath: 'exhale',
    breathPill: 'Exhale • Cooling length (Apana Vayu)',
    helper: 'Draw hips skyward; soften the neck and lengthen the heels.',
    temp: 'teal',
    durationSec: 6,
    highlightZone: 'prana',
    head: [148, 140],
    spine: 'M122 86 L160 136',
    limbs: [
      'M160 136 L184 188',
      'M152 136 L176 188',
      'M122 86 L64 188',
      'M122 86 L74 188',
    ],
    chakras: [
      [124, 92],
      [135, 106],
      [146, 120],
      [156, 132],
    ],
    iconHead: [24, 24],
    iconBody: 'M19 14 L29 33 M19 14 L9 33',
  },
  {
    id: 9,
    num: '09',
    transitionTitle: 'ASHWA SANCHALANASANA (RETURN)',
    shortName: 'Step Forward',
    breath: 'inhale',
    breathPill: 'Inhale • Grounded focus (Prana Vayu)',
    helper: 'Step forward calmly and feel both legs steadying your breath.',
    temp: 'balanced',
    durationSec: 4,
    highlightZone: 'prana',
    head: [92, 86],
    spine: 'M96 102 C108 122, 122 138, 132 148',
    limbs: [
      'M98 110 C90 138, 82 164, 78 192',
      'M98 110 C94 138, 92 164, 92 192',
      'M132 148 C152 158, 172 172, 192 188',
      'M132 148 C106 146, 84 150, 80 174 L82 194',
    ],
    chakras: [
      [99, 108],
      [109, 122],
      [120, 135],
      [130, 146],
    ],
    iconHead: [14, 15],
    iconBody: 'M16 19 L26 27 M16 21 L13 33 M26 27 L33 33 M26 27 L15 27 L13 33',
  },
  {
    id: 10,
    num: '10',
    transitionTitle: 'PADAHASTASANA (RETURN)',
    shortName: 'Forward Fold',
    breath: 'exhale',
    breathPill: 'Exhale • Quiet release (Vata pacifying)',
    helper: 'Let the breath slow completely before rising back up.',
    temp: 'teal',
    durationSec: 6,
    highlightZone: 'vata',
    head: [134, 162],
    spine: 'M114 106 C140 108, 146 134, 134 150',
    limbs: [
      'M136 144 C132 166, 124 182, 116 196',
      'M114 106 C108 136, 108 166, 110 196',
      'M114 106 C118 138, 120 166, 122 196',
    ],
    chakras: [
      [118, 108],
      [132, 118],
      [138, 132],
      [135, 148],
    ],
    iconHead: [25, 25],
    iconBody: 'M16 16 C24 15, 28 20, 25 24 M25 24 L20 35 M16 16 L16 35 M16 16 L19 35',
  },
  {
    id: 11,
    num: '11',
    transitionTitle: 'HASTA UTTANASANA (RISE)',
    shortName: 'Raise Arms',
    breath: 'inhale',
    breathPill: 'Inhale • Rising prana (Surya Nadi)',
    helper: 'Sweep upward effortlessly with a full, spacious inhale.',
    temp: 'amber',
    durationSec: 4,
    highlightZone: 'surya',
    head: [122, 60],
    spine: 'M122 76 C126 100, 118 124, 116 142',
    limbs: [
      'M124 88 C140 62, 152 42, 164 26',
      'M118 88 C130 62, 140 40, 148 22',
      'M116 142 C112 164, 110 180, 108 198',
      'M116 142 C122 164, 126 180, 128 198',
    ],
    chakras: [
      [123, 84],
      [122, 102],
      [118, 120],
      [116, 138],
    ],
    iconHead: [22, 9],
    iconBody: 'M22 13 C24 18, 21 23, 19 26 M22 15 L29 6 M19 26 L20 35 M19 26 L16 35',
  },
  {
    id: 12,
    num: '12',
    transitionTitle: 'PRANAMASANA (STILLNESS)',
    shortName: 'Return to Centre',
    breath: 'exhale',
    breathPill: 'Exhale • Harmony & balance',
    helper: 'Rest palms at the heart. Notice the quiet warmth of your breath.',
    temp: 'balanced',
    durationSec: 6,
    highlightZone: 'prana',
    head: [120, 58],
    spine: 'M120 74 L120 138',
    limbs: [
      'M120 88 C102 100, 102 114, 120 108',
      'M120 88 C138 100, 138 114, 120 108',
      'M120 138 L112 198',
      'M120 138 L128 198',
    ],
    chakras: [
      [120, 84],
      [120, 102],
      [120, 120],
      [120, 136],
    ],
    iconHead: [20, 9],
    iconBody: 'M20 13 L20 26 M20 16 L15 20 L20 17 L25 20 M20 26 L18 35 M20 26 L22 35',
  },
];

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number, sweep = 1) {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const diff = Math.abs(endDeg - startDeg);
  const largeArc = diff > 180 ? 1 : 0;
  return `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} ${sweep} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
}

export function PranaAsanaFlowHero({ triggerRef }: PranaAsanaFlowHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedInPhase, setElapsedInPhase] = useState(4);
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

  const activePose = FLOW_POSES[activeIdx] || FLOW_POSES[0];
  const isInhale = activePose.breath === 'inhale';
  const totalPhaseSec = isInhale ? 4 : 6;

  // Scroll-driven pose progression synced with Lenis
  useEffect(() => {
    const triggerEl = triggerRef.current;
    const stageEl = stageRef.current;
    if (!triggerEl || !stageEl || prefersReduced || isPlaying) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          const next = Math.min(FLOW_POSES.length - 1, Math.floor(p * FLOW_POSES.length));
          setActiveIdx((prev) => (prev === next ? prev : next));
        },
      });
    }, stageEl);

    return () => ctx.revert();
  }, [triggerRef, prefersReduced, isPlaying]);

  // Reset breath readout smoothly when pose changes manually/by scroll
  useEffect(() => {
    if (!isPlaying) {
      setElapsedInPhase(activePose.breath === 'inhale' ? 4 : 6);
    }
  }, [activeIdx, activePose.breath, isPlaying]);

  // Auto-play Breath Flow loop when user clicks "Begin Breath Flow →"
  useEffect(() => {
    if (!isPlaying) return;
    setElapsedInPhase(1);
    let tick = 1;
    let currentPoseIndex = activeIdx;
    const interval = window.setInterval(() => {
      const targetDur = FLOW_POSES[currentPoseIndex].breath === 'inhale' ? 4 : 6;
      if (tick >= targetDur) {
        currentPoseIndex = (currentPoseIndex + 1) % FLOW_POSES.length;
        tick = 1;
        setActiveIdx(currentPoseIndex);
        setElapsedInPhase(1);
      } else {
        tick += 1;
        setElapsedInPhase(tick);
      }
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  const jumpToPose = (idx: number) => {
    setActiveIdx(idx);
    if (!prefersReduced && !isPlaying && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const scrollable = Math.max(0, triggerRef.current.offsetHeight - window.innerHeight);
      const targetP = (idx + 0.5) / FLOW_POSES.length;
      window.scrollTo({ top: top + scrollable * targetP, behavior: 'smooth' });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const chakraColors = useMemo(
    () => ['#4DE3D0', '#70E4CF', '#E89B37', '#C8643B'],
    []
  );

  // Subtle dynamic glow shift between amber (Agni) and teal (Grounding)
  const ambientGlow =
    activePose.temp === 'amber'
      ? 'radial-gradient(circle at 68% 50%, rgba(232,155,55,0.22) 0%, rgba(77,227,208,0.06) 42%, rgba(17,19,38,0) 70%)'
      : activePose.temp === 'teal'
        ? 'radial-gradient(circle at 68% 50%, rgba(77,227,208,0.20) 0%, rgba(232,155,55,0.07) 42%, rgba(17,19,38,0) 70%)'
        : 'radial-gradient(circle at 68% 50%, rgba(232,155,55,0.16) 0%, rgba(77,227,208,0.12) 40%, rgba(17,19,38,0) 72%)';

  // Breath timer ring progress (circumference of r=34 is ~213.6)
  const timerCircumference = 2 * Math.PI * 34;
  const timerFraction = Math.min(1, Math.max(0.08, elapsedInPhase / totalPhaseSec));
  const timerOffset = timerCircumference * (1 - timerFraction);

  const heroBody = (
    <div
      ref={stageRef}
      style={{ backgroundColor: '#111326' }}
      className={`${
        prefersReduced ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]'
      } flex w-full flex-col justify-between overflow-hidden text-cream`}
    >
      {/* Atmospheric cosmic indigo gradient + dynamic temperature aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 20%, rgba(28,36,74,0.65) 0%, rgba(17,19,38,0) 50%), linear-gradient(155deg, #111326 0%, #0E1530 58%, #1A162D 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: ambientGlow }}
      />

      {/* Main Responsive Grid */}
      <div className="section-container relative z-10 flex min-h-0 flex-1 flex-col justify-between pb-14 pt-[88px] lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 lg:pb-12 lg:pt-20">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-start lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E89B37] sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" /> THE RHYTHM OF PRANA
          </span>

          <h1 className="mt-2 font-display text-[clamp(1.65rem,5.2vw,2.6rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-white lg:text-[clamp(2.4rem,3.8vw,3.55rem)]">
            Breathe in rhythm. Flow in{' '}
            <span className="font-accent font-semibold italic text-[#E89B37]">harmony.</span>
          </h1>

          <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-cream/75 sm:text-sm lg:mt-4 lg:text-base">
            Synchronize your breath with Surya Namaskar. Yoga moves your body, Ayurveda balances your Doshas.
          </p>

          {/* Desktop Dynamic State & Step Title */}
          <div className="mt-5 hidden w-full max-w-xl lg:block">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold backdrop-blur-sm transition-colors duration-300 ${
                isInhale
                  ? 'border-[#4DE3D0]/45 bg-[#102E35]/70 text-[#B8F6EE]'
                  : 'border-[#E89B37]/45 bg-[#332411]/70 text-[#FFE0A3]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isInhale ? 'bg-[#4DE3D0]' : 'bg-[#E89B37]'
                } ${!prefersReduced ? 'animate-pulse' : ''}`}
              />
              {activePose.breathPill}
            </span>

            <div className="mt-3.5 flex items-baseline gap-2.5 font-display text-[clamp(1.55rem,2.6vw,2.35rem)] font-extrabold uppercase leading-[1.05] tracking-[-0.02em]">
              <span className="shrink-0 text-[#E89B37]">{activePose.num}.</span>
              <span className="text-white">{activePose.transitionTitle}</span>
            </div>

            <p className="mt-2 text-sm text-cream/80">{activePose.helper}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="btn-primary px-6 py-3 text-sm lg:text-base"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" /> Pause Breath Flow
                  </>
                ) : (
                  <>
                    Begin Breath Flow <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('prakriti-section')}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[20px] border border-cream/25 bg-[#111326]/55 px-5 py-3 text-sm font-bold text-cream backdrop-blur-sm transition-colors hover:border-[#4DE3D0] hover:text-[#4DE3D0]"
              >
                Explore Dosha Benefits
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Celestial Prana & Asana Flow Mandala */}
        <div className="my-auto flex items-center justify-center lg:col-span-6">
          <div className="relative h-[min(68vw,38svh,300px)] w-[min(68vw,38svh,300px)] sm:h-[340px] sm:w-[340px] lg:h-[min(45vw,70vh,520px)] lg:w-[min(45vw,70vh,520px)]">
            <svg
              viewBox="0 0 600 600"
              className="block h-full w-full overflow-visible"
              role="img"
              aria-label={`Prana and Asana Flow celestial mandala showing ${activePose.num}. ${activePose.shortName} (${activePose.breathPill}).`}
            >
              <defs>
                <radialGradient id="mandalaCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={activePose.temp === 'teal' ? '#4DE3D0' : '#E89B37'} stopOpacity="0.28" />
                  <stop offset="55%" stopColor="#1B2A4A" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#111326" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="figureRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFE0A3" />
                  <stop offset="52%" stopColor="#E89B37" />
                  <stop offset="100%" stopColor="#4DE3D0" />
                </linearGradient>
                <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Curved label paths */}
                <path id="labelSurya" d={arcPath(300, 300, 266, 290, 342, 1)} />
                <path id="labelVata" d={arcPath(300, 300, 266, 24, 72, 1)} />
                <path id="labelAgni" d={arcPath(300, 300, 274, 152, 108, 0)} />
                <path id="labelPrana" d={arcPath(300, 300, 274, 248, 200, 0)} />
              </defs>

              {/* Soft outer halo & celestial orbital rings */}
              <circle cx="300" cy="300" r="286" fill="none" stroke="rgba(244,237,224,0.08)" strokeWidth="1" />
              <circle cx="300" cy="300" r="252" fill="none" stroke="rgba(232,155,55,0.14)" strokeWidth="1" strokeDasharray="3 8" />
              <circle cx="300" cy="300" r="180" fill="url(#mandalaCoreGlow)" />

              {/* Curved glowing Ayurvedic quadrant arcs & labels */}
              <g>
                <path
                  d={arcPath(300, 300, 252, 286, 348, 1)}
                  fill="none"
                  stroke="#E89B37"
                  strokeWidth={activePose.highlightZone === 'surya' ? '3' : '1.5'}
                  opacity={activePose.highlightZone === 'surya' ? '0.95' : '0.45'}
                  strokeLinecap="round"
                  filter="url(#softGlow)"
                />
                <text fill="#FFD08A" fontSize="11.5" fontWeight="700" letterSpacing="1.6" opacity={activePose.highlightZone === 'surya' ? 1 : 0.65}>
                  <textPath href="#labelSurya" startOffset="50%" textAnchor="middle">
                    SURYA NADI • SOLAR ENERGY
                  </textPath>
                </text>

                <path
                  d={arcPath(300, 300, 252, 18, 76, 1)}
                  fill="none"
                  stroke="#4DE3D0"
                  strokeWidth={activePose.highlightZone === 'vata' ? '3' : '1.5'}
                  opacity={activePose.highlightZone === 'vata' ? '0.95' : '0.45'}
                  strokeLinecap="round"
                  filter="url(#softGlow)"
                />
                <text fill="#8EF0E4" fontSize="11.5" fontWeight="700" letterSpacing="1.6" opacity={activePose.highlightZone === 'vata' ? 1 : 0.65}>
                  <textPath href="#labelVata" startOffset="50%" textAnchor="middle">
                    VATA PACIFYING
                  </textPath>
                </text>

                <path
                  d={arcPath(300, 300, 252, 102, 160, 1)}
                  fill="none"
                  stroke="#E89B37"
                  strokeWidth={activePose.highlightZone === 'agni' ? '3' : '1.5'}
                  opacity={activePose.highlightZone === 'agni' ? '0.95' : '0.45'}
                  strokeLinecap="round"
                  filter="url(#softGlow)"
                />
                <text fill="#FFD08A" fontSize="11.5" fontWeight="700" letterSpacing="1.6" opacity={activePose.highlightZone === 'agni' ? 1 : 0.65}>
                  <textPath href="#labelAgni" startOffset="50%" textAnchor="middle">
                    AGNI IGNITION • PITTA
                  </textPath>
                </text>

                <path
                  d={arcPath(300, 300, 252, 196, 256, 1)}
                  fill="none"
                  stroke="#4DE3D0"
                  strokeWidth={activePose.highlightZone === 'prana' ? '3' : '1.5'}
                  opacity={activePose.highlightZone === 'prana' ? '0.95' : '0.45'}
                  strokeLinecap="round"
                  filter="url(#softGlow)"
                />
                <text fill="#8EF0E4" fontSize="11.5" fontWeight="700" letterSpacing="1.6" opacity={activePose.highlightZone === 'prana' ? 1 : 0.65}>
                  <textPath href="#labelPrana" startOffset="50%" textAnchor="middle">
                    PRANA VAYU
                  </textPath>
                </text>
              </g>

              {/* Floating subtle botanical motifs (tulsi leaves & lotus petals) */}
              <g opacity="0.65">
                <g transform="translate(82 142) rotate(-32)">
                  <path d="M0 14 C-10 2, -8 -14, 0 -20 C8 -14, 10 2, 0 14 Z" fill="none" stroke="#4DE3D0" strokeWidth="1.2" />
                  <path d="M0 12 L0 -16" stroke="#4DE3D0" strokeWidth="0.9" opacity="0.6" />
                </g>
                <g transform="translate(518 148) rotate(36)">
                  <path d="M0 14 C-10 2, -8 -14, 0 -20 C8 -14, 10 2, 0 14 Z" fill="none" stroke="#E89B37" strokeWidth="1.2" />
                  <path d="M0 12 L0 -16" stroke="#E89B37" strokeWidth="0.9" opacity="0.6" />
                </g>
                <g transform="translate(96 470) rotate(-18)">
                  <path d="M0 10 C-10 2, -10 -12, 0 -16 C10 -12, 10 2, 0 10 Z" fill="none" stroke="#4DE3D0" strokeWidth="1.2" />
                </g>
                <g transform="translate(502 470)">
                  <path d="M0 6 C-8 -2, -10 -14, 0 -22 C10 -14, 8 -2, 0 6 Z" fill="none" stroke="#E89B37" strokeWidth="1.2" />
                  <path d="M0 6 C-16 4, -22 -4, -18 -14 C-10 -8, -4 -2, 0 6 Z" fill="none" stroke="#E89B37" strokeWidth="1" opacity="0.7" />
                  <path d="M0 6 C16 4, 22 -4, 18 -14 C10 -8, 4 -2, 0 6 Z" fill="none" stroke="#E89B37" strokeWidth="1" opacity="0.7" />
                </g>
                {/* Tiny stardust sparkles */}
                <circle cx="110" cy="240" r="1.8" fill="#FFE0A3" />
                <circle cx="496" cy="250" r="1.5" fill="#4DE3D0" />
                <circle cx="242" cy="54" r="1.6" fill="#FFE0A3" />
                <circle cx="388" cy="544" r="1.8" fill="#4DE3D0" />
              </g>

              {/* Concentric Breath Ripple Waves (GPU transform-scaled gently) */}
              <g>
                {[118, 134, 150].map((r, i) => (
                  <circle
                    key={r}
                    cx="300"
                    cy="300"
                    r={r}
                    fill="none"
                    stroke={i % 2 === 0 ? '#4DE3D0' : '#E89B37'}
                    strokeWidth={i === 0 ? '2' : '1.2'}
                    opacity={prefersReduced ? 0.25 : 0.35 - i * 0.08}
                    className={!prefersReduced ? 'animate-hero-breathe' : ''}
                    style={{
                      transformOrigin: '300px 300px',
                      animationDelay: `${i * 0.45}s`,
                    }}
                  />
                ))}
                {/* Bright inner halo ring */}
                <circle
                  cx="300"
                  cy="300"
                  r="102"
                  fill="none"
                  stroke="url(#figureRimGrad)"
                  strokeWidth="2"
                  opacity="0.75"
                  filter="url(#softGlow)"
                />
              </g>

              {/* 12 Outer Ring Surya Namaskar Pose Icons & Connecting Arcs */}
              {FLOW_POSES.map((pose, idx) => {
                const angle = idx * 30;
                const nextAngle = (idx + 1) * 30;
                const pos = polar(300, 300, 212, angle);
                const isActive = idx === activeIdx;
                const isPrevArcActive = idx === activeIdx;

                return (
                  <g key={pose.id}>
                    {/* Connecting light arc to next pose */}
                    <path
                      d={arcPath(300, 300, 212, angle + 8, nextAngle - 8, 1)}
                      fill="none"
                      stroke={isPrevArcActive ? '#E89B37' : 'rgba(244,237,224,0.2)'}
                      strokeWidth={isPrevArcActive ? '2.4' : '1'}
                      strokeLinecap="round"
                      filter={isPrevArcActive ? 'url(#softGlow)' : undefined}
                    />

                    {/* Clickable Pose Icon Node */}
                    <g
                      transform={`translate(${pos.x - 20} ${pos.y - 20})`}
                      onClick={() => jumpToPose(idx)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Jump to pose ${pose.num}: ${pose.shortName}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          jumpToPose(idx);
                        }
                      }}
                    >
                      {isActive && (
                        <circle
                          cx="20"
                          cy="20"
                          r="23"
                          fill="#E89B37"
                          opacity="0.24"
                          filter="url(#softGlow)"
                        />
                      )}
                      <circle
                        cx="20"
                        cy="20"
                        r="19"
                        fill={isActive ? 'rgba(232,155,55,0.28)' : 'rgba(17,19,38,0.78)'}
                        stroke={isActive ? '#FFB547' : 'rgba(244,237,224,0.3)'}
                        strokeWidth={isActive ? '1.8' : '1'}
                      />
                      <circle
                        cx={pose.iconHead[0]}
                        cy={pose.iconHead[1]}
                        r="2.4"
                        fill={isActive ? '#FFE0A3' : '#F4EDE0'}
                      />
                      <path
                        d={pose.iconBody}
                        fill="none"
                        stroke={isActive ? '#FFE0A3' : '#E89B37'}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={isActive ? 1 : 0.72}
                      />
                    </g>
                  </g>
                );
              })}

              {/* CENTRAL GLOWING YOGA PRACTITIONER (smooth pose morph crossfade) */}
              <g transform="translate(180 180)">
                <circle
                  cx={activePose.head[0]}
                  cy={activePose.head[1]}
                  r="14"
                  fill="rgba(232,155,55,0.16)"
                  stroke="url(#figureRimGrad)"
                  strokeWidth="3.2"
                  filter="url(#softGlow)"
                />
                {/* Energy limbs */}
                {activePose.limbs.map((d, lIdx) => (
                  <path
                    key={lIdx}
                    d={d}
                    fill="none"
                    stroke="url(#figureRimGrad)"
                    strokeWidth={lIdx < 2 ? '6' : '7'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.92"
                    filter="url(#softGlow)"
                  />
                ))}
                {/* Glowing central spine energy pathway */}
                <path
                  d={activePose.spine}
                  fill="none"
                  stroke="#FFE0A3"
                  strokeWidth="11"
                  strokeLinecap="round"
                  opacity="0.95"
                  filter="url(#softGlow)"
                />
                <path
                  d={activePose.spine}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Pulsing Spine Chakra Points */}
                {activePose.chakras.map(([cx, cy], cIdx) => (
                  <circle
                    key={cIdx}
                    cx={cx}
                    cy={cy}
                    r="4.2"
                    fill={chakraColors[cIdx % chakraColors.length]}
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    filter="url(#softGlow)"
                    className={!prefersReduced ? 'animate-pulse' : ''}
                  />
                ))}
              </g>

              {/* COMPACT CIRCULAR BREATH TIMER OVERLAY */}
              <g transform="translate(362 356)">
                <circle cx="42" cy="42" r="40" fill="rgba(17,19,38,0.88)" stroke="rgba(244,237,224,0.18)" strokeWidth="1.2" />
                <circle
                  cx="42"
                  cy="42"
                  r="34"
                  fill="none"
                  stroke={isInhale ? '#4DE3D0' : '#E89B37'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={timerCircumference}
                  strokeDashoffset={timerOffset}
                  transform="rotate(-90 42 42)"
                  style={{ transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.35s ease' }}
                />
                <text x="42" y="36" textAnchor="middle" fill="#F4EDE0" fontSize="9.5" fontWeight="700" letterSpacing="0.12em" opacity="0.85">
                  {isInhale ? 'INHALE:' : 'EXHALE:'}
                </text>
                <text x="42" y="53" textAnchor="middle" fill={isInhale ? '#8EF0E4' : '#FFE0A3'} fontSize="13.5" fontWeight="800">
                  {`${elapsedInPhase}s / ${totalPhaseSec}s`}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* MOBILE DYNAMIC STATE, TITLE & CTA (below mandala — zero overlap at 360px) */}
        <div className="w-full lg:hidden">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isInhale
                ? 'border-[#4DE3D0]/45 bg-[#102E35]/70 text-[#B8F6EE]'
                : 'border-[#E89B37]/45 bg-[#332411]/70 text-[#FFE0A3]'
            }`}
          >
            {activePose.breathPill}
          </span>

          <div className="mt-2 flex items-baseline gap-2 font-display text-xl font-extrabold uppercase leading-tight text-white sm:text-2xl">
            <span className="shrink-0 text-[#E89B37]">{activePose.num}.</span>
            <span className="truncate">{activePose.transitionTitle}</span>
          </div>
          <p className="mt-0.5 truncate text-xs text-cream/80">{activePose.helper}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="btn-primary min-h-[42px] px-4 py-2 text-xs"
            >
              {isPlaying ? 'Pause Flow' : 'Begin Breath Flow →'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('prakriti-section')}
              className="inline-flex min-h-[42px] items-center rounded-[16px] border border-cream/30 bg-[#111326]/65 px-3.5 py-2 text-xs font-bold text-cream"
            >
              Explore Dosha Benefits
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR: 12 pose dots, caption & Skip button (offset left of floating scroll-to-top arrow) */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-between px-4 sm:bottom-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-1 sm:gap-1.5" role="tablist" aria-label="12 Surya Namaskar poses">
          {FLOW_POSES.map((pose, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={pose.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${pose.num}. ${pose.shortName}`}
                onClick={() => jumpToPose(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 sm:h-2 ${
                  active ? 'w-6 bg-[#E89B37]' : 'w-1.5 bg-cream/30 hover:bg-cream/65 sm:w-2'
                }`}
              />
            );
          })}
          <span className="ml-2 hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/70 md:inline">
            SCROLL OR BREATHE TO FLOW THROUGH 12 POSES
          </span>
        </div>

        <button
          type="button"
          onClick={() => scrollToSection('marquee-strip')}
          className="mr-12 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E89B37]/50 bg-[#111326]/85 px-3 py-1.5 text-[11px] font-bold text-cream shadow-card backdrop-blur-sm transition-colors hover:bg-[#E89B37] hover:text-[#111326] sm:mr-14 sm:px-3.5 sm:text-xs"
        >
          Skip <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return heroBody;
}
