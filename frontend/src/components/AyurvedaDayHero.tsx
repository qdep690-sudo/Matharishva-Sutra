import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Clock } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

interface AyurvedaDayHeroProps {
  triggerRef: React.RefObject<HTMLElement | null>;
}

export interface DoshaStage {
  index: number;
  id: string;
  timeLabel: string;
  dosha: 'Vata' | 'Kapha' | 'Pitta';
  word: string;
  practice: string;
  startHour: number;
  endHour: number;
  centerHour: number;
  arcColor: string;
  badgeClass: string;
  skyGradient: string;
}

export const DOSHA_STAGES: DoshaStage[] = [
  {
    index: 0,
    id: 'wake',
    timeLabel: 'Before 6 AM',
    dosha: 'Vata',
    word: 'WAKE',
    practice: 'Wake gently',
    startHour: 2,
    endHour: 6,
    centerHour: 4,
    arcColor: '#8A7EC7',
    badgeClass: 'border-[#B8AFE6]/50 bg-[#232046]/80 text-[#E6E2FA]',
    skyGradient: 'linear-gradient(170deg, #1B2748 0%, #3C3156 54%, #7A4B4E 100%)',
  },
  {
    index: 1,
    id: 'move',
    timeLabel: '6–10 AM',
    dosha: 'Kapha',
    word: 'MOVE',
    practice: 'Cleanse and move',
    startHour: 6,
    endHour: 10,
    centerHour: 8,
    arcColor: '#4BA392',
    badgeClass: 'border-[#7FD1C0]/50 bg-[#143736]/80 text-[#DDF7F1]',
    skyGradient: 'linear-gradient(170deg, #1E3A5F 0%, #2B5672 56%, #5D6A5B 100%)',
  },
  {
    index: 2,
    id: 'nourish',
    timeLabel: '10 AM–2 PM',
    dosha: 'Pitta',
    word: 'NOURISH',
    practice: 'Main meal',
    startHour: 10,
    endHour: 14,
    centerHour: 12,
    arcColor: '#FFB547',
    badgeClass: 'border-amber/60 bg-[#4A2E0B]/80 text-amber-light',
    skyGradient: 'linear-gradient(170deg, #19375C 0%, #285174 52%, #8A5D2E 100%)',
  },
  {
    index: 3,
    id: 'create',
    timeLabel: '2–6 PM',
    dosha: 'Vata',
    word: 'CREATE',
    practice: 'Focused work, warm sips',
    startHour: 14,
    endHour: 18,
    centerHour: 16,
    arcColor: '#9E8FD8',
    badgeClass: 'border-[#C5BCEB]/50 bg-[#272347]/80 text-[#ECE9FB]',
    skyGradient: 'linear-gradient(170deg, #1B2E4D 0%, #3E3E59 54%, #8B4E37 100%)',
  },
  {
    index: 4,
    id: 'unwind',
    timeLabel: '6–10 PM',
    dosha: 'Kapha',
    word: 'UNWIND',
    practice: 'Light dinner, slow down',
    startHour: 18,
    endHour: 22,
    centerHour: 20,
    arcColor: '#3E8F85',
    badgeClass: 'border-[#73C7BC]/50 bg-[#143336]/80 text-[#DCF6F3]',
    skyGradient: 'linear-gradient(170deg, #111E3A 0%, #2A294E 56%, #5E3645 100%)',
  },
  {
    index: 5,
    id: 'restore',
    timeLabel: '10 PM–2 AM',
    dosha: 'Pitta',
    word: 'RESTORE',
    practice: 'Deep sleep',
    startHour: 22,
    endHour: 2,
    centerHour: 24,
    arcColor: '#E8962A',
    badgeClass: 'border-amber/55 bg-[#31210E]/85 text-amber-light',
    skyGradient: 'linear-gradient(170deg, #080F20 0%, #0C1830 56%, #1B2C4E 100%)',
  },
];

export function getStageIndexForHour(hourFloat: number): number {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 2 && h < 6) return 0; // Before 6 AM (2–6 AM), Vata
  if (h >= 6 && h < 10) return 1; // 6–10 AM, Kapha
  if (h >= 10 && h < 14) return 2; // 10 AM–2 PM, Pitta
  if (h >= 14 && h < 18) return 3; // 2–6 PM, Vata
  if (h >= 18 && h < 22) return 4; // 6–10 PM, Kapha
  return 5; // 10 PM–2 AM, Pitta
}

// Solar 24h dial geometry: 12:00 (noon) at 0° top, 18:00 at 90° right, 00:00 at 180° bottom, 06:00 at 270° left
export function hourToDialDeg(hourFloat: number): number {
  return ((hourFloat - 12) / 24) * 360;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function StageIllustration({ id, className = 'h-10 w-10' }: { id: string; className?: string }) {
  switch (id) {
    case 'wake':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M8 32H40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <path d="M14 32A10 10 0 0 1 34 32" stroke="#FFD08A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 12V16M13 18L16 21M35 18L32 21" stroke="#FFB547" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'move':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="17" r="6" stroke="#FFB547" strokeWidth="2" />
          <path d="M8 29C12 25 16 25 20 29C24 33 28 33 32 29C36 25 38 26 40 28" stroke="#7FD1C0" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 36C15 33 19 33 22 36C25 39 29 39 32 36C34 34 36 34 37 35" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'nourish':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M11 26H37C37 33 31.2 38 24 38C16.8 38 11 33 11 26Z" stroke="#FFB547" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M19 20C19 17 21 17 21 14" stroke="#FFD08A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M27 20C27 17 29 17 29 14" stroke="#FFD08A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14 40H34" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'create':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 22H31V31C31 35 27.6 38 23.5 38H19.5C15.4 38 12 35 12 31V22Z" stroke="#E6E2FA" strokeWidth="2" strokeLinejoin="round" />
          <path d="M31 25H34C36.2 25 38 26.8 38 29C38 31.2 36.2 33 34 33H31" stroke="#E6E2FA" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 17C18 14 20 14 20 11M25 17C25 14 27 14 27 11" stroke="#FFB547" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'unwind':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M8 31H40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <path d="M16 31C16 24 20 19 24 19C28 19 32 24 32 31" stroke="#73C7BC" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 14C20 19 20 25 24 31C28 25 28 19 24 14Z" stroke="#FFD08A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 37H34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M30 12C22 13 16 19.8 16 28C16 34.6 20.6 40 27 40C31.8 40 36 37.2 37.6 33C31 34.4 24.8 29.4 24.8 22.8C24.8 18.2 26.8 14.4 30 12Z" stroke="#FFB547" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="14" cy="14" r="1.5" fill="#FFD08A" />
          <circle cx="34" cy="17" r="1.2" fill="#F4EDE0" />
          <circle cx="39" cy="24" r="1.4" fill="#FFD08A" />
        </svg>
      );
  }
}

function formatClockLabel(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function AyurvedaDayHero({ triggerRef }: AyurvedaDayHeroProps) {
  const stageElRef = useRef<HTMLDivElement>(null);
  const dialGroupRef = useRef<SVGGElement>(null);

  const [nowDate, setNowDate] = useState<Date>(() => new Date());
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Keep local time & "Now" marker live if page stays open across a stage boundary
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowDate(new Date());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const currentHourFloat = nowDate.getHours() + nowDate.getMinutes() / 60;
  const nowStageIdx = getStageIndexForHour(currentHourFloat);
  const nowDialAngle = hourToDialDeg(currentHourFloat);
  const nowPinPos = useMemo(() => polarToCartesian(160, 160, 128, nowDialAngle), [nowDialAngle]);

  const [activeIdx, setActiveIdx] = useState<number>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? nowStageIdx
      : 0
  );
  const [scrollProgress, setScrollProgress] = useState(0);

  // When reduced motion is on, default displayed stage to current local time stage
  useEffect(() => {
    if (prefersReduced) {
      setActiveIdx(nowStageIdx);
    }
  }, [prefersReduced, nowStageIdx]);

  // Scrubbed dial rotation across 6 stages (0 -> 5), synced with Lenis on HomePage
  useEffect(() => {
    const triggerEl = triggerRef.current;
    const dialEl = dialGroupRef.current;
    const stageEl = stageElRef.current;
    if (!triggerEl || !stageEl || prefersReduced) return;

    const ctx = gsap.context(() => {
      // Rotate from stage 0 (center 240° -> rotation +120°) to stage 5 (center 540° -> rotation -180°)
      if (dialEl) {
        gsap.set(dialEl, { rotation: 120, svgOrigin: '160 160' });
        gsap.to(dialEl, {
          rotation: -180,
          svgOrigin: '160 160',
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });
      }

      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          setScrollProgress(p);
          const next = Math.min(DOSHA_STAGES.length - 1, Math.floor(p * DOSHA_STAGES.length));
          setActiveIdx((prev) => (prev === next ? prev : next));
        },
      });
    }, stageEl);

    return () => ctx.revert();
  }, [triggerRef, prefersReduced]);

  const jumpPastHero = () => {
    const next = document.getElementById('marquee-strip') || document.getElementById('ayurveda-section');
    next?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const jumpToStage = (idx: number) => {
    if (prefersReduced || !triggerRef.current) {
      setActiveIdx(idx);
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const scrollable = Math.max(0, triggerRef.current.offsetHeight - window.innerHeight);
    const targetP = (idx + 0.5) / DOSHA_STAGES.length;
    window.scrollTo({
      top: top + scrollable * targetP,
      behavior: 'smooth',
    });
  };

  const activeStage = DOSHA_STAGES[activeIdx] || DOSHA_STAGES[0];
  const isActiveNow = activeIdx === nowStageIdx;
  const showFinalCta = prefersReduced || scrollProgress >= 0.78 || activeIdx === DOSHA_STAGES.length - 1;

  const dialSvg = (
    <svg
      viewBox="0 0 320 320"
      className="block h-full w-full overflow-visible"
      role="img"
      aria-label={`24-hour Ayurvedic dosha clock showing ${activeStage.timeLabel}, ${activeStage.dosha}, ${activeStage.word}. Current local time is ${formatClockLabel(nowDate)}.`}
    >
      {/* Fixed Zenith Pointer at 12 o'clock */}
      <polygon points="160,6 153,20 167,20" fill="#FFB547" />
      <circle cx="160" cy="160" r="144" stroke="rgba(244,237,224,0.16)" strokeWidth="1" fill="none" />

      {/* Rotating 24-hour Dial Group */}
      <g
        ref={dialGroupRef}
        transform={prefersReduced ? `rotate(${120 - activeIdx * 60} 160 160)` : undefined}
        style={{ transition: prefersReduced ? 'transform 350ms ease-out' : undefined }}
      >
        <circle
          cx="160"
          cy="160"
          r="128"
          fill="rgba(8, 15, 32, 0.38)"
          stroke="rgba(244,237,224,0.18)"
          strokeWidth="1.2"
        />

        {/* 6 Equal 60° Dosha Arcs */}
        {DOSHA_STAGES.map((stage, idx) => {
          const startDeg = hourToDialDeg(stage.startHour) + 2;
          const endDeg = startDeg + 56;
          const isCurrent = idx === activeIdx;
          const isNow = idx === nowStageIdx;
          const midDeg = startDeg + 28;
          const labelPos = polarToCartesian(160, 160, 95, midDeg);

          return (
            <g key={stage.id}>
              <path
                d={describeArcPath(160, 160, 128, startDeg, endDeg)}
                fill="none"
                stroke={stage.arcColor}
                strokeWidth={isCurrent ? 16 : 9}
                strokeLinecap="round"
                opacity={isCurrent ? 0.98 : isNow ? 0.72 : 0.34}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isCurrent ? '#FFFFFF' : 'rgba(244,237,224,0.72)'}
                fontSize={isCurrent ? '12' : '10'}
                fontWeight={isCurrent ? '800' : '600'}
                letterSpacing="0.08em"
                transform={`rotate(${-(prefersReduced ? 120 - activeIdx * 60 : 0)} ${labelPos.x} ${labelPos.y})`}
              >
                {stage.dosha.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Hour Ticks: 2, 6, 10, 14, 18, 22 */}
        {[2, 6, 10, 14, 18, 22].map((hr) => {
          const deg = hourToDialDeg(hr);
          const p1 = polarToCartesian(160, 160, 113, deg);
          const p2 = polarToCartesian(160, 160, 119, deg);
          return (
            <line
              key={hr}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="rgba(244,237,224,0.55)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}

        {/* Live "Now" Marker Pin positioned at visitor's exact local time */}
        <g>
          <line
            x1="160"
            y1="160"
            x2={nowPinPos.x}
            y2={nowPinPos.y}
            stroke="#FFB547"
            strokeWidth="1.8"
            strokeDasharray="3 4"
            opacity="0.7"
          />
          <circle cx={nowPinPos.x} cy={nowPinPos.y} r="11" fill="#C8643B" opacity="0.35" />
          <circle cx={nowPinPos.x} cy={nowPinPos.y} r="6.5" fill="#FFB547" stroke="#0C1830" strokeWidth="2" />
        </g>
      </g>

      {/* Stationary Center Core */}
      <circle
        cx="160"
        cy="160"
        r="58"
        fill="rgba(12, 24, 48, 0.88)"
        stroke="rgba(255, 181, 71, 0.45)"
        strokeWidth="1.5"
      />
      <text
        x="160"
        y="148"
        textAnchor="middle"
        fill="#FFB547"
        fontSize="10"
        fontWeight="700"
        letterSpacing="0.16em"
      >
        {isActiveNow ? 'NOW · ' + activeStage.dosha.toUpperCase() : activeStage.dosha.toUpperCase()}
      </text>
      <text
        x="160"
        y="168"
        textAnchor="middle"
        fill="#F4EDE0"
        fontSize="16"
        fontWeight="800"
        letterSpacing="0.06em"
      >
        {activeStage.word}
      </text>
      <text
        x="160"
        y="186"
        textAnchor="middle"
        fill="rgba(244,237,224,0.75)"
        fontSize="9.5"
        fontWeight="600"
      >
        {formatClockLabel(nowDate)}
      </text>
    </svg>
  );

  // Reduced-motion static fallback (zero scroll scrub, all 6 stages readable)
  if (prefersReduced) {
    return (
      <div
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-4 pb-10 pt-24 text-cream sm:px-8"
        style={{ background: activeStage.skyGradient }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_45%,rgba(8,15,32,0.45)_0%,rgba(8,15,32,0.18)_65%,rgba(8,15,32,0.52)_100%)]"
        />
        <div className="section-container relative z-10 my-auto grid items-center gap-8 py-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-light">
              <Clock className="h-3.5 w-3.5" /> A Day with Ayurveda
            </span>
            <h1 className="font-display text-[clamp(2.1rem,5vw,3.75rem)] font-extrabold leading-[1.06] text-cream">
              Your body keeps time.{' '}
              <span className="font-accent font-semibold italic text-amber">Ayurveda reads it.</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${activeStage.badgeClass}`}>
                {activeStage.timeLabel} · {activeStage.dosha}
              </span>
              {isActiveNow && (
                <span className="inline-flex items-center gap-1 rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cream">
                  Now
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <StageIllustration id={activeStage.id} className="h-12 w-12 shrink-0 text-cream" />
              <div>
                <div className="font-display text-3xl font-extrabold tracking-tight text-cream">
                  {activeStage.word}
                </div>
                <p className="text-sm text-cream/90">{activeStage.practice}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/prakriti" className="btn-primary">
                Discover your Prakriti <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={jumpPastHero}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-[20px] border border-cream/35 bg-night/45 px-5 py-2.5 text-sm font-bold text-cream backdrop-blur-sm transition-colors hover:border-amber hover:text-amber"
              >
                Skip <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mx-auto w-[min(74vw,300px)] sm:w-[320px] lg:col-span-6 lg:w-[380px]">
            {dialSvg}
          </div>
        </div>

        {/* All 6 stages grid for static reading */}
        <div className="section-container relative z-10 mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {DOSHA_STAGES.map((st) => {
            const isSel = st.index === activeIdx;
            const isCurrentNow = st.index === nowStageIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => jumpToStage(st.index)}
                className={`rounded-[16px] border p-3 text-left transition-colors ${
                  isSel
                    ? 'border-amber bg-night/80 text-cream'
                    : 'border-cream/20 bg-night/45 text-cream/85 hover:border-cream/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-light">
                  <span>{st.dosha}</span>
                  {isCurrentNow && <span className="rounded bg-terracotta px-1.5 py-0.5 text-[9px] text-cream">Now</span>}
                </div>
                <div className="mt-1 font-display text-sm font-extrabold text-cream">{st.word}</div>
                <div className="mt-0.5 text-[11px] text-cream/75">{st.timeLabel}</div>
                <div className="mt-1 text-[11px] text-cream/85">{st.practice}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageElRef}
      className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden text-cream"
    >
      {/* 6 Stacked Sky Gradient Layers (GPU opacity cross-fade) */}
      {DOSHA_STAGES.map((st, idx) => (
        <div
          key={st.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
          style={{
            background: st.skyGradient,
            opacity: idx === activeIdx ? 1 : 0,
          }}
        />
      ))}

      {/* Subtle Readability Scrim (guarantees high contrast against every sky tone) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_28%_50%,rgba(8,15,32,0.5)_0%,rgba(8,15,32,0.22)_58%,rgba(8,15,32,0.58)_100%)]"
      />

      {/* Main Responsive Layout (zero overlapping elements on 360px phones or short laptops) */}
      <div className="section-container relative z-10 flex min-h-0 flex-1 flex-col justify-between pb-14 pt-[86px] md:grid md:grid-cols-12 md:items-center md:gap-8 md:pb-12 md:pt-20">
        {/* Top/Left: Opening Line + Active Stage Copy */}
        <div className="flex flex-col items-start md:col-span-6 lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-light sm:text-xs">
            <Clock className="h-3.5 w-3.5" /> A Day with Ayurveda
          </span>

          <h1 className="mt-1.5 font-display text-[clamp(1.3rem,4.6vw,2rem)] font-extrabold leading-[1.12] text-cream md:mt-2 md:text-[clamp(1.65rem,2.7vw,2.5rem)]">
            Your body keeps time.{' '}
            <span className="font-accent font-semibold italic text-amber">Ayurveda reads it.</span>
          </h1>

          {/* Desktop Stage Readout */}
          <div className="mt-5 hidden w-full max-w-lg md:block lg:mt-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${activeStage.badgeClass}`}>
                {activeStage.timeLabel} · {activeStage.dosha}
              </span>
              {isActiveNow && (
                <span className="inline-flex items-center gap-1 rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cream">
                  Now
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-4">
              <StageIllustration id={activeStage.id} className="h-12 w-12 shrink-0 text-cream lg:h-14 lg:w-14" />
              <div>
                <div className="font-display text-[clamp(2.6rem,5.2vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-cream">
                  {activeStage.word}
                </div>
                <p className="mt-1.5 text-sm font-medium text-cream/90 lg:text-base">
                  {activeStage.practice}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/prakriti"
                className={`btn-primary transition-opacity duration-300 ${
                  showFinalCta ? 'opacity-100' : 'opacity-90'
                }`}
              >
                Discover your Prakriti <ArrowRight className="h-4 w-4" />
              </Link>
              {!isActiveNow && (
                <button
                  type="button"
                  onClick={() => jumpToStage(nowStageIdx)}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-[20px] border border-cream/35 bg-night/40 px-4 py-2 text-xs font-bold text-cream backdrop-blur-sm transition-colors hover:border-amber hover:text-amber"
                >
                  Jump to Now ({DOSHA_STAGES[nowStageIdx].timeLabel})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Center/Right: Circular 24-Hour Dosha Clock Dial */}
        <div className="my-auto flex flex-col items-center justify-center md:col-span-6 lg:col-span-6">
          <div className="h-[min(58vw,34svh,232px)] w-[min(58vw,34svh,232px)] sm:h-[260px] sm:w-[260px] md:h-[clamp(260px,min(40vw,60vh),430px)] md:w-[clamp(260px,min(40vw,60vh),430px)]">
            {dialSvg}
          </div>
          <div className="mt-2 hidden items-center gap-2 text-[11px] font-semibold text-cream/80 md:flex">
            <span className="h-2.5 w-2.5 rounded-full border border-night bg-amber" />
            <span>
              Now: {formatClockLabel(nowDate)} · {DOSHA_STAGES[nowStageIdx].dosha} window
            </span>
          </div>
        </div>

        {/* Mobile Stage Readout (stacked cleanly below the dial — never overlaps on 360px screens) */}
        <div className="w-full md:hidden">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${activeStage.badgeClass}`}>
              {activeStage.timeLabel} · {activeStage.dosha}
            </span>
            {isActiveNow && (
              <span className="rounded-full bg-terracotta px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cream">
                Now
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-3">
            <StageIllustration id={activeStage.id} className="h-10 w-10 shrink-0 text-cream" />
            <div className="min-w-0">
              <div className="font-display text-3xl font-extrabold leading-none tracking-tight text-cream">
                {activeStage.word}
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-cream/90">
                {activeStage.practice}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              to="/prakriti"
              className="btn-primary min-h-[42px] px-4 py-2 text-xs"
            >
              Discover your Prakriti <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {!isActiveNow && (
              <button
                type="button"
                onClick={() => jumpToStage(nowStageIdx)}
                className="inline-flex min-h-[42px] items-center rounded-[16px] border border-cream/35 bg-night/45 px-3 py-1.5 text-[11px] font-bold text-cream backdrop-blur-sm"
              >
                Now
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Stage Indicator Dots + Always-Visible Skip Button */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-between px-4 sm:bottom-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-1.5 sm:gap-2" role="tablist" aria-label="Day stages">
          {DOSHA_STAGES.map((st, idx) => {
            const isActive = idx === activeIdx;
            const isNow = idx === nowStageIdx;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${st.timeLabel}, ${st.dosha}, ${st.word}${isNow ? ' (Now)' : ''}`}
                onClick={() => jumpToStage(idx)}
                className={`relative h-2 rounded-full transition-all duration-300 ${
                  isActive ? 'w-7 bg-amber' : isNow ? 'w-2.5 bg-terracotta' : 'w-2 bg-cream/35 hover:bg-cream/65'
                }`}
              />
            );
          })}
          <span className="ml-1.5 hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-cream/75 sm:inline">
            Scroll to turn the day
          </span>
        </div>

        <button
          type="button"
          onClick={jumpPastHero}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber/50 bg-night/80 px-3 py-1.5 text-[11px] font-bold text-cream shadow-card backdrop-blur-sm transition-colors hover:bg-amber hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-amber sm:px-3.5 sm:py-1.5 sm:text-xs"
        >
          Skip <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
