import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DoshaPanel {
  id: 'vata' | 'pitta' | 'kapha';
  num: string;
  name: string;
  sanskrit: string;
  elements: string;
  qualities: string[];
  summary: string;
  balanceCue: string;
  panelStyle: string;
  textPrimary: string;
  textSecondary: string;
  accentColor: string;
  pillClass: string;
  anchorClass: string;
  anchorLabelClass: string;
  iconColor: string;
}

const DOSHA_PANELS: DoshaPanel[] = [
  {
    id: 'vata',
    num: '01',
    name: 'Vata',
    sanskrit: 'वात · Motion & Nervous Impulse',
    elements: 'Air & Space (Vayu + Akasha)',
    qualities: ['Light', 'Dry', 'Cool', 'Mobile', 'Subtle'],
    summary:
      'Governs movement, breath, nerve conduction, circulation, and creative alertness. When balanced, promotes adaptability and clarity.',
    balanceCue:
      'Supported by warmth, regular meal times, oil massage (Abhyanga), and grounding restorative yoga.',
    panelStyle: 'bg-navy-2',
    textPrimary: 'text-cream',
    textSecondary: 'text-cream/85',
    accentColor: 'text-amber',
    pillClass: 'bg-[rgba(255,181,71,0.14)] text-amber border border-amber/30',
    anchorClass: 'bg-night/75 border border-amber/25 text-cream',
    anchorLabelClass: 'text-amber',
    iconColor: '#FFB547',
  },
  {
    id: 'pitta',
    num: '02',
    name: 'Pitta',
    sanskrit: 'पित्त · Transformation & Metabolism',
    elements: 'Fire & Water (Agni + Jala)',
    qualities: ['Warm', 'Sharp', 'Fluid', 'Luminous', 'Intense'],
    summary:
      'Governs digestion (Agni), enzymatic metabolism, thermal regulation, and sharp intellect. In balance, supports discernment and vitality.',
    balanceCue:
      'Supported by cooling whole foods, steady hydration, unhurried breathwork, and moderate non-competitive movement.',
    panelStyle: 'bg-terracotta',
    textPrimary: 'text-cream',
    textSecondary: 'text-cream/90',
    accentColor: 'text-cream',
    pillClass: 'bg-night/25 text-cream border border-cream/30',
    anchorClass: 'bg-cream/95 border border-amber/30 text-navy',
    anchorLabelClass: 'text-terracotta',
    iconColor: '#F4EDE0',
  },
  {
    id: 'kapha',
    num: '03',
    name: 'Kapha',
    sanskrit: 'कफ · Structure & Cohesion',
    elements: 'Earth & Water (Prithvi + Jala)',
    qualities: ['Steady', 'Cool', 'Nourishing', 'Smooth', 'Grounded'],
    summary:
      'Governs tissue stability, joint lubrication, immunity (Ojas), and emotional endurance. In balance, fosters calm strength and patience.',
    balanceCue:
      'Supported by morning sunlight, invigorating Surya Namaskar, lighter spiced meals, and consistent daily movement.',
    panelStyle: 'bg-[#1B5E55]',
    textPrimary: 'text-cream',
    textSecondary: 'text-cream/85',
    accentColor: 'text-amber-light',
    pillClass: 'bg-[rgba(255,181,71,0.14)] text-amber-light border border-amber-light/30',
    anchorClass: 'bg-night/60 border border-amber/25 text-cream',
    anchorLabelClass: 'text-amber',
    iconColor: '#FFD08A',
  },
];

function DoshaElementBackdrop({
  id,
  color,
  reduced,
}: {
  id: 'vata' | 'pitta' | 'kapha';
  color: string;
  reduced: boolean | null;
}) {
  if (id === 'vata') {
    return (
      <motion.svg
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : {
                rotate: [0, 360],
                scale: [0.96, 1.04, 0.96],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                rotate: { duration: 28, repeat: Infinity, ease: 'linear' },
                scale: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        className="pointer-events-none h-60 w-60 opacity-20 sm:h-72 sm:w-72"
      >
        <path
          d="M36 105C68 62 128 52 168 84C198 108 194 156 156 172C124 185 88 164 92 130C95 104 124 92 146 108"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M22 148C56 184 118 202 174 176C214 158 224 102 192 66"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="10 12"
        />
        <path
          d="M52 64C92 30 156 32 194 64"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (id === 'pitta') {
    return (
      <motion.svg
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : {
                scaleY: [1, 1.07, 0.96, 1.05, 1],
                scaleX: [1, 0.96, 1.04, 0.98, 1],
                rotate: [-2, 2, -1.5, 1.5, -2],
                opacity: [0.18, 0.27, 0.2, 0.26, 0.18],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                duration: 3.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="pointer-events-none h-60 w-60 origin-bottom opacity-20 sm:h-72 sm:w-72"
      >
        <path
          d="M122 22C132 58 176 82 176 134C176 176 149 208 118 208C86 208 62 178 62 138C62 104 82 78 96 58C98 84 114 94 116 68C118 50 116 36 122 22Z"
          fill={color}
          fillOpacity="0.28"
          stroke={color}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M120 96C136 116 146 132 146 154C146 176 134 192 119 192C104 192 92 176 92 154C92 134 106 116 120 96Z"
          fill={color}
          fillOpacity="0.35"
        />
      </motion.svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-60 w-60 opacity-25 sm:h-72 sm:w-72"
    >
      {[0, 1, 2].map((ring) => (
        <motion.circle
          key={ring}
          cx="120"
          cy="120"
          r={38 + ring * 26}
          stroke={color}
          strokeWidth="4.5"
          initial={{ scale: 0.88, opacity: 0.55 }}
          animate={
            reduced
              ? undefined
              : {
                  scale: [0.88, 1.14, 0.88],
                  opacity: [0.6, 0.15, 0.6],
                }
          }
          transition={
            reduced
              ? undefined
              : {
                  duration: 4.8,
                  delay: ring * 0.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          style={{ transformOrigin: '120px 120px' }}
        />
      ))}
      <circle cx="120" cy="120" r="14" fill={color} fillOpacity="0.45" />
    </svg>
  );
}

export function PrakritiAccordionSection({
  showHeader = true,
  showCta = true,
  compact = false,
  onTakeAssessment,
  id = 'prakriti-section',
  bgClass = 'bg-sand',
}: {
  showHeader?: boolean;
  showCta?: boolean;
  compact?: boolean;
  onTakeAssessment?: () => void;
  id?: string;
  bgClass?: string;
} = {}) {
  const [desktopActiveId, setDesktopActiveId] = useState<'vata' | 'pitta' | 'kapha'>('vata');
  const [mobileActiveId, setMobileActiveId] = useState<'vata' | 'pitta' | 'kapha' | null>('vata');
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.14 });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id={id}
      className={`relative overflow-x-clip border-b border-navy/15 text-ink ${bgClass} ${
        compact
          ? 'py-8 lg:py-10'
          : showHeader
            ? 'py-[clamp(48px,7vw,96px)]'
            : 'pt-[clamp(40px,6vw,72px)] pb-14 lg:pb-24'
      }`}
    >
      <div className="section-container">
        {showHeader && (
          <div className="max-w-2xl">
            <span className="kicker">Tridosha Constitutional Science</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              <span className="heading-accent">Prakriti</span> — Vata, Pitta &amp; Kapha
            </h2>
            <p className="mt-3 text-ink-700">
              Explore the three foundational doshas and take our educational Prakriti self-assessment before consulting a qualified Ayurveda physician.
            </p>
          </div>
        )}

        <div ref={sectionRef} className={showHeader ? 'mt-10' : ''}>
          {/* Desktop (lg+): 3 Tall Side-by-Side Expanding Vertical Panels */}
          <div className={`hidden gap-3 lg:flex ${compact ? 'h-[340px]' : 'h-[520px]'}`}>
            {DOSHA_PANELS.map((dosha, idx) => {
              const isActive = desktopActiveId === dosha.id;
              return (
                <div
                  key={dosha.id}
                  style={{ flexGrow: isActive ? 4.6 : 0.6, flexBasis: 0 }}
                  className={`relative min-w-[96px] overflow-hidden rounded-[20px] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${dosha.panelStyle} ${dosha.textPrimary} shadow-soft`}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setDesktopActiveId(dosha.id)}
                    onFocus={() => setDesktopActiveId(dosha.id)}
                    onClick={() => setDesktopActiveId(dosha.id)}
                    aria-expanded={isActive}
                    className="relative flex h-full w-full flex-col justify-between p-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-inset"
                  >
                    {/* Large Animated Background Element Visual */}
                    <div
                      className={`pointer-events-none absolute -bottom-8 -right-8 transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'opacity-45'
                      }`}
                    >
                      <DoshaElementBackdrop
                        id={dosha.id}
                        color={dosha.iconColor}
                        reduced={shouldReduceMotion}
                      />
                    </div>

                    {/* Narrow Collapsed Strip Layer (Vertical Dosha Name) */}
                    <div
                      aria-hidden={isActive}
                      className={`absolute inset-0 flex flex-col items-center justify-between py-7 transition-opacity duration-300 ${
                        isActive ? 'pointer-events-none opacity-0' : 'opacity-100 delay-100'
                      }`}
                    >
                      <span className={`font-display text-sm font-extrabold tracking-widest ${dosha.accentColor}`}>
                        {dosha.num}
                      </span>
                      <span
                        className={`font-display text-4xl font-extrabold tracking-tight ${dosha.textPrimary}`}
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                      >
                        {dosha.name}
                      </span>
                      <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${dosha.textSecondary}`}>
                        {dosha.elements.split(' ')[0]}
                      </span>
                    </div>

                    {/* Expanded Panel Layer */}
                    <div
                      aria-hidden={!isActive}
                      className={`relative z-10 flex h-full w-full min-w-[420px] flex-col justify-between transition-opacity duration-300 ${
                        isActive ? 'opacity-100 delay-150' : 'pointer-events-none opacity-0'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className={`text-[12px] font-bold uppercase tracking-[0.12em] ${dosha.accentColor}`}>
                            {dosha.num} · {dosha.elements}
                          </span>
                          <span className={`text-xs font-semibold ${dosha.textSecondary}`}>
                            {dosha.sanskrit}
                          </span>
                        </div>

                        <h3 className={`mt-4 font-display text-5xl font-extrabold tracking-tight ${dosha.textPrimary}`}>
                          {dosha.name}
                        </h3>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {dosha.qualities.map((q) => (
                            <span
                              key={q}
                              className={`rounded-[20px] px-3.5 py-1 text-xs font-bold ${dosha.pillClass}`}
                            >
                              {q}
                            </span>
                          ))}
                        </div>

                        <p className={`mt-6 max-w-xl text-base leading-relaxed ${dosha.textSecondary}`}>
                          {dosha.summary}
                        </p>
                      </div>

                      <div className={`mt-6 max-w-xl rounded-[20px] p-5 text-sm leading-relaxed ${dosha.anchorClass}`}>
                        <span className={`font-bold ${dosha.anchorLabelClass}`}>
                          Balancing anchor:{' '}
                        </span>
                        {dosha.balanceCue}
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile & Tablet (< 1024px): Stacked Tappable Accordions */}
          <div className="flex flex-col gap-3 lg:hidden">
            {DOSHA_PANELS.map((dosha) => {
              const isActive = mobileActiveId === dosha.id;
              return (
                <div
                  key={dosha.id}
                  className={`relative overflow-hidden rounded-[20px] ${dosha.panelStyle} ${dosha.textPrimary} shadow-card`}
                >
                  {/* Animated Background Icon inside active mobile panel */}
                  {isActive && (
                    <div className="pointer-events-none absolute -bottom-10 -right-10 opacity-85">
                      <DoshaElementBackdrop
                        id={dosha.id}
                        color={dosha.iconColor}
                        reduced={shouldReduceMotion}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setMobileActiveId((prev) => (prev === dosha.id ? null : dosha.id))}
                    aria-expanded={isActive}
                    className="relative z-10 flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div className="min-w-0">
                      <div className={`text-[12px] font-bold uppercase tracking-[0.12em] ${dosha.accentColor}`}>
                        {dosha.num} · {dosha.elements}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                        <span className={`font-display text-2xl font-extrabold ${dosha.textPrimary}`}>
                          {dosha.name}
                        </span>
                        <span className={`text-xs ${dosha.textSecondary}`}>{dosha.sanskrit}</span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                        isActive ? 'rotate-180' : ''
                      } ${dosha.textPrimary}`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        key="content"
                        initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={shouldReduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                        className="relative z-10 overflow-hidden"
                      >
                        <div className="px-5 pb-6 pt-1">
                          <div className="flex flex-wrap gap-1.5">
                            {dosha.qualities.map((q) => (
                              <span
                                key={q}
                                className={`rounded-[20px] px-3 py-1 text-xs font-bold ${dosha.pillClass}`}
                              >
                                {q}
                              </span>
                            ))}
                          </div>

                          <p className={`mt-4 text-sm leading-relaxed ${dosha.textSecondary}`}>
                            {dosha.summary}
                          </p>

                          <div className={`mt-4 rounded-[20px] p-4 text-xs leading-relaxed ${dosha.anchorClass}`}>
                            <span className={`font-bold ${dosha.anchorLabelClass}`}>
                              Balancing anchor:{' '}
                            </span>
                            {dosha.balanceCue}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Saffron Assessment CTA Underneath */}
          {showCta && (
            <div className="mt-8 sm:mt-10">
              <Link to="/prakriti" className="btn-primary w-full sm:w-auto">
                Take the Prakriti Assessment <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {onTakeAssessment && (
            <div className="mt-6">
              <button
                type="button"
                onClick={onTakeAssessment}
                className="btn-primary w-full sm:w-auto"
              >
                Take the assessment <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
