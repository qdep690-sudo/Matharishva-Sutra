import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flame,
  Flower2,
  Leaf,
  RotateCcw,
  Sparkles,
  Utensils,
  Wind,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FadeUp, PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import { PrakritiAccordionSection } from '../components/PrakritiAccordionSection';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';

type DoshaKey = 'vata' | 'pitta' | 'kapha';

interface Question {
  id: string;
  prompt: string;
  options: { dosha: DoshaKey; label: string }[];
}

const QUESTIONS: Question[] = [
  {
    id: 'frame',
    prompt: '1. Lifelong body frame & bone structure',
    options: [
      { dosha: 'vata', label: 'Slender, light joints, difficulty gaining weight' },
      { dosha: 'pitta', label: 'Medium, athletic proportions, moderate muscle tone' },
      { dosha: 'kapha', label: 'Broad, sturdy build, gains weight easily' },
    ],
  },
  {
    id: 'skin',
    prompt: '2. Natural skin texture & temperature tendency',
    options: [
      { dosha: 'vata', label: 'Tends toward dryness, roughness, cool hands & feet' },
      { dosha: 'pitta', label: 'Warm, sensitive, flushes or sunburns easily' },
      { dosha: 'kapha', label: 'Smooth, naturally hydrated, cool to touch' },
    ],
  },
  {
    id: 'appetite',
    prompt: '3. Digestive pattern & appetite rhythm',
    options: [
      { dosha: 'vata', label: 'Variable appetite; sometimes forgets meals or experiences bloating' },
      { dosha: 'pitta', label: 'Strong, sharp hunger; irritable if a meal is delayed' },
      { dosha: 'kapha', label: 'Steady but mild appetite; comfortable skipping a meal' },
    ],
  },
  {
    id: 'climate',
    prompt: '4. Weather & climate preference',
    options: [
      { dosha: 'vata', label: 'Dislikes cold, windy, or dry weather; prefers warmth' },
      { dosha: 'pitta', label: 'Dislikes intense summer heat; prefers cool spaces' },
      { dosha: 'kapha', label: 'Dislikes damp, cold, humid days; prefers warm dry air' },
    ],
  },
  {
    id: 'sleep',
    prompt: '5. Typical sleep pattern',
    options: [
      { dosha: 'vata', label: 'Light sleeper, active dreams, wakes easily' },
      { dosha: 'pitta', label: 'Moderate, sound sleep for 6–7 hours, wakes alert' },
      { dosha: 'kapha', label: 'Deep, prolonged sleep; prefers slow mornings' },
    ],
  },
  {
    id: 'energy',
    prompt: '6. Daily energy & movement pace',
    options: [
      { dosha: 'vata', label: 'Fast bursts of energy followed by quick fatigue' },
      { dosha: 'pitta', label: 'Focused, driven, purposeful pace throughout tasks' },
      { dosha: 'kapha', label: 'Steady stamina, unhurried and methodical pace' },
    ],
  },
  {
    id: 'stress',
    prompt: '7. Usual response under prolonged pressure',
    options: [
      { dosha: 'vata', label: 'Restlessness, racing thoughts, worry or overwhelm' },
      { dosha: 'pitta', label: 'Impatience, perfectionism, sharp frustration' },
      { dosha: 'kapha', label: 'Withdrawal, heaviness, quiet procrastination' },
    ],
  },
  {
    id: 'learning',
    prompt: '8. Learning & memory style',
    options: [
      { dosha: 'vata', label: 'Learns very quickly, also forgets details quickly' },
      { dosha: 'pitta', label: 'Sharp analytical recall and structured retention' },
      { dosha: 'kapha', label: 'Takes time to absorb, retains knowledge long-term' },
    ],
  },
];

const STORAGE_KEY = 'ahl_prakriti_quiz_v1';
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DOSHA_GUIDANCE: Record<
  DoshaKey,
  {
    colorClass: string;
    description: string;
    tips: { label: string; text: string; icon: 'diet' | 'routine' | 'yoga' }[];
  }
> = {
  vata: {
    colorClass: 'text-pearl',
    description:
      'Governs movement, breath, nerve conduction, circulation, and creative alertness. When balanced, promotes adaptability and clarity.',
    tips: [
      {
        label: 'Diet',
        text: 'Favor warm, freshly cooked, lightly oiled meals with grounding spices.',
        icon: 'diet',
      },
      {
        label: 'Routine',
        text: 'Keep regular meal and sleep times, paired with warm oil massage (Abhyanga).',
        icon: 'routine',
      },
      {
        label: 'Yoga',
        text: 'Practice slow, grounding restorative postures and calm nasal pranayama.',
        icon: 'yoga',
      },
    ],
  },
  pitta: {
    colorClass: 'text-gold-light',
    description:
      'Governs digestion (Agni), enzymatic metabolism, thermal regulation, and sharp intellect. In balance, supports discernment and vitality.',
    tips: [
      {
        label: 'Diet',
        text: 'Choose cooling whole foods, sweet ripe fruits, and steady hydration.',
        icon: 'diet',
      },
      {
        label: 'Routine',
        text: 'Avoid skipping meals and step away from intense midday heat or overwork.',
        icon: 'routine',
      },
      {
        label: 'Yoga',
        text: 'Favor moderate, non-competitive movement and cooling breathwork.',
        icon: 'yoga',
      },
    ],
  },
  kapha: {
    colorClass: 'text-gold',
    description:
      'Governs structural stability, joint lubrication, immunity, and emotional steadiness. In balance, offers deep endurance and calm.',
    tips: [
      {
        label: 'Diet',
        text: 'Prefer light, warm, gently spiced meals and avoid heavy late-night eating.',
        icon: 'diet',
      },
      {
        label: 'Routine',
        text: 'Wake near sunrise and build brisk daily movement into your morning.',
        icon: 'routine',
      },
      {
        label: 'Yoga',
        text: 'Practice energizing sun salutations and invigorating breathwork.',
        icon: 'yoga',
      },
    ],
  },
};

function DoshaTileIcon({ dosha }: { dosha: DoshaKey }) {
  if (dosha === 'vata') return <Wind className="h-14 w-14" strokeWidth={1.5} />;
  if (dosha === 'pitta') return <Flame className="h-14 w-14" strokeWidth={1.5} />;
  return <Leaf className="h-14 w-14" strokeWidth={1.5} />;
}

function LeafBurst({ reduced }: { reduced: boolean | null }) {
  if (reduced) return null;
  const particles = [
    { x: -130, y: -70, rotate: -35, color: 'text-sage', delay: 0 },
    { x: -70, y: -110, rotate: 25, color: 'text-turmeric', delay: 0.05 },
    { x: 0, y: -125, rotate: -15, color: 'text-clay', delay: 0.08 },
    { x: 75, y: -105, rotate: 40, color: 'text-sage', delay: 0.04 },
    { x: 135, y: -65, rotate: -25, color: 'text-turmeric', delay: 0.1 },
    { x: -105, y: 20, rotate: 50, color: 'text-clay', delay: 0.07 },
    { x: 110, y: 25, rotate: -45, color: 'text-sage', delay: 0.06 },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-12 z-20 -translate-x-1/2"
    >
      {particles.map((p, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: p.x,
            y: p.y,
            scale: [0.4, 1.1, 0.9],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.4, delay: p.delay, ease: EASE_OUT_EXPO }}
          className={`absolute ${p.color}`}
        >
          <Leaf className="h-5 w-5" />
        </motion.div>
      ))}
    </div>
  );
}

function PrakritiDonutChart({
  vata,
  pitta,
  kapha,
  dominantLabel,
  reduced,
}: {
  vata: number;
  pitta: number;
  kapha: number;
  dominantLabel: string;
  reduced: boolean | null;
}) {
  const total = Math.max(vata + pitta + kapha, 1);
  const size = 200;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { key: 'Vata', count: vata, pct: Math.round((vata / total) * 100), color: '#223A69' },
    { key: 'Pitta', count: pitta, pct: Math.round((pitta / total) * 100), color: '#C8643B' },
    { key: 'Kapha', count: kapha, pct: Math.round((kapha / total) * 100), color: '#1B5E55' },
  ];

  let cumulativeFraction = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
      <div className="relative h-[200px] w-[200px] shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(244, 237, 224, 0.12)"
            strokeWidth={stroke}
          />
          {segments.map((seg) => {
            const fraction = seg.count / total;
            const dashLength = fraction * circumference;
            const offset = -cumulativeFraction * circumference;
            cumulativeFraction += fraction;
            if (seg.count === 0) return null;

            return (
              <motion.circle
                key={seg.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeLinecap="butt"
                strokeDasharray={`${dashLength} ${circumference}`}
                initial={
                  reduced
                    ? { strokeDashoffset: offset }
                    : { strokeDashoffset: offset + dashLength }
                }
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: reduced ? 0 : 0.9, ease: EASE_OUT_EXPO }}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ivory/60">
            Dominant
          </span>
          <span className="mt-0.5 font-display text-lg font-extrabold leading-tight text-ivory">
            {dominantLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 sm:flex-col sm:justify-start">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-3 text-sm">
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            <span className="font-bold text-ivory">{seg.key}</span>
            <span className="text-ivory/75">
              {seg.count} / {total} ({seg.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrakritiPage() {
  const { settings } = useSite();
  const shouldReduceMotion = useReducedMotion();

  const [answers, setAnswers] = useState<Record<string, DoshaKey>>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.answers || {};
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.currentStep === 'number') {
          return Math.max(0, Math.min(QUESTIONS.length, parsed.currentStep));
        }
      }
    } catch {
      // Ignore storage errors
    }
    return 0;
  });

  const [customerName, setCustomerName] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw).customerName || '' : '';
    } catch {
      return '';
    }
  });

  const [customerEmail, setCustomerEmail] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw).customerEmail || '' : '';
    } catch {
      return '';
    }
  });

  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    vata: number;
    pitta: number;
    kapha: number;
    dominant: string;
    primaryDosha: DoshaKey;
  } | null>(null);

  const quizSectionRef = useRef<HTMLElement>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Persist to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ answers, currentStep, customerName, customerEmail })
      );
    } catch {
      // Ignore storage errors
    }
  }, [answers, currentStep, customerName, customerEmail]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUESTIONS.length;
  const isAlmostThereStep = currentStep >= QUESTIONS.length;
  const currentQuestion = QUESTIONS[Math.min(currentStep, QUESTIONS.length - 1)];

  const scrollToQuiz = useCallback(() => {
    quizSectionRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [shouldReduceMotion]);

  const goBack = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const selectOption = useCallback(
    (questionId: string, dosha: DoshaKey) => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
      setAnswers((prev) => ({ ...prev, [questionId]: dosha }));
      setDirection(1);
      advanceTimerRef.current = window.setTimeout(() => {
        setCurrentStep((prev) => Math.min(QUESTIONS.length, prev + 1));
      }, 500);
    },
    []
  );

  // Keyboard support: 1/2/3 select, Arrow keys move focus, Enter confirms
  useEffect(() => {
    if (result || isAlmostThereStep) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const opt = currentQuestion.options[idx];
        if (opt) {
          e.preventDefault();
          selectOption(currentQuestion.id, opt.dosha);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const activeIdx = tileRefs.current.findIndex((el) => el === document.activeElement);
        const nextIdx = (activeIdx + 1) % 3;
        tileRefs.current[nextIdx]?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const activeIdx = tileRefs.current.findIndex((el) => el === document.activeElement);
        const prevIdx = (activeIdx <= 0 ? 2 : activeIdx - 1) % 3;
        tileRefs.current[prevIdx]?.focus();
      } else if (e.key === 'Enter') {
        const activeIdx = tileRefs.current.findIndex((el) => el === document.activeElement);
        if (activeIdx >= 0) {
          e.preventDefault();
          const opt = currentQuestion.options[activeIdx];
          if (opt) selectOption(currentQuestion.id, opt.dosha);
        } else if (answers[currentQuestion.id]) {
          e.preventDefault();
          setDirection(1);
          setCurrentStep((prev) => Math.min(QUESTIONS.length, prev + 1));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result, isAlmostThereStep, currentQuestion, selectOption, answers]);

  const submitAssessment = async (skipUserDetails = false) => {
    if (!allAnswered) return;

    let vata = 0;
    let pitta = 0;
    let kapha = 0;
    Object.values(answers).forEach((d) => {
      if (d === 'vata') vata += 1;
      if (d === 'pitta') pitta += 1;
      if (d === 'kapha') kapha += 1;
    });

    const doshaTotals: { key: DoshaKey; name: string; score: number }[] = [
      { key: 'vata', name: 'Vata', score: vata },
      { key: 'pitta', name: 'Pitta', score: pitta },
      { key: 'kapha', name: 'Kapha', score: kapha },
    ];
    const sorted = [...doshaTotals].sort((a, b) => b.score - a.score);

    const dominant =
      sorted[0].score === sorted[1].score
        ? `${sorted[0].name}-${sorted[1].name} Dual Tendency`
        : `${sorted[0].name} Predominant`;

    setSubmitting(true);
    try {
      await apiRequest('/public/prakriti', {
        method: 'POST',
        body: JSON.stringify({
          customerName: skipUserDetails ? undefined : customerName || undefined,
          customerEmail: skipUserDetails ? undefined : customerEmail || undefined,
          vataScore: vata,
          pittaScore: pitta,
          kaphaScore: kapha,
          dominantDosha: dominant,
          answers,
        }),
      });
    } catch {
      // Still display educational breakdown even if backend offline
    } finally {
      setSubmitting(false);
      setResult({
        vata,
        pitta,
        kapha,
        dominant,
        primaryDosha: sorted[0].key,
      });
    }
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitAssessment(false);
  };

  const resetQuiz = () => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setAnswers({});
    setCurrentStep(0);
    setDirection(-1);
    setResult(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const progressPct = isAlmostThereStep
    ? 100
    : Math.round(((currentStep + 1) / QUESTIONS.length) * 100);

  const slideVariants = {
    enter: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? 48 : -48 },
    center: shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 },
    exit: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? -48 : 48 },
  };

  const primaryGuidance = result ? DOSHA_GUIDANCE[result.primaryDosha] : null;
  const primaryWord = result
    ? result.dominant.replace(/\s*Predominant$/i, '')
    : '';
  const hasPredominantSuffix = result ? /Predominant$/i.test(result.dominant) : false;

  return (
    <PageTransition>
      <PageHeroBanner
        kicker="Tridosha & Constitutional Science"
        title={
          <>
            Understand Your{' '}
            <span className="font-accent font-semibold italic text-turmeric">Prakriti</span>
          </>
        }
        description="Explore Vata, Pitta, and Kapha below and complete our educational constitutional self-assessment."
      />

      {/* SECTION 1: Compact "The Three Doshas" Intro */}
      <PrakritiAccordionSection
        showHeader={false}
        showCta={false}
        compact
        onTakeAssessment={scrollToQuiz}
        id="prakriti-explorer"
      />

      {/* SECTION 2 & 3: Guided One-Question-at-a-Time Quiz & Result */}
      <section
        id="prakriti-quiz"
        ref={quizSectionRef}
        className="dark-section-bg py-[clamp(48px,7vw,96px)] text-cream"
      >
        <div className="mx-auto max-w-[880px] px-4 sm:px-6">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="quiz-flow"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              >
                {/* Sticky Mobile Progress Bar + Step Header */}
                <div className="sticky top-20 z-30 -mx-4 bg-forest/95 px-4 py-3 backdrop-blur-md sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory/15">
                    <motion.div
                      className="h-full rounded-full bg-turmeric"
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: EASE_OUT_EXPO }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-4">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-turmeric sm:text-sm">
                      {isAlmostThereStep
                        ? 'Almost there'
                        : `Question ${currentStep + 1} of ${QUESTIONS.length}`}
                    </span>

                    {currentStep > 0 && (
                      <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 px-3 py-1 text-xs font-bold text-ivory transition-colors hover:border-turmeric hover:text-turmeric focus:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back
                      </button>
                    )}
                  </div>
                </div>

                {/* Question or Step 9 Content */}
                <div className="mt-8 sm:mt-10">
                  <AnimatePresence mode="wait" custom={direction}>
                    {!isAlmostThereStep ? (
                      <motion.div
                        key={currentQuestion.id}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.3,
                          ease: EASE_OUT_EXPO,
                        }}
                      >
                        <h2 className="font-display text-[clamp(1.6rem,4vw,2.6rem)] font-extrabold leading-[1.15] text-ivory">
                          {currentQuestion.prompt}
                        </h2>

                        <div className="mt-7 grid gap-4 sm:grid-cols-3">
                          {currentQuestion.options.map((opt, idx) => {
                            const isSelected = answers[currentQuestion.id] === opt.dosha;
                            return (
                              <button
                                key={opt.dosha}
                                ref={(el) => {
                                  tileRefs.current[idx] = el;
                                }}
                                type="button"
                                onClick={() => selectOption(currentQuestion.id, opt.dosha)}
                                className={`group relative flex min-h-[64px] flex-col justify-between overflow-hidden rounded-[20px] border p-5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-turmeric sm:min-h-[190px] sm:p-6 ${
                                  isSelected
                                    ? 'border-turmeric bg-turmeric text-forest shadow-soft'
                                    : 'border-ivory/15 bg-forest-2/60 text-ivory hover:-translate-y-1 hover:border-turmeric/60 hover:bg-forest-2'
                                }`}
                              >
                                <div
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute -bottom-2 -right-2 transition-opacity ${
                                    isSelected ? 'text-forest/15' : 'text-ivory/10'
                                  }`}
                                >
                                  <DoshaTileIcon dosha={opt.dosha} />
                                </div>

                                <div className="relative z-10 flex items-start justify-between gap-3">
                                  <span
                                    className={`text-[17px] font-semibold leading-snug sm:text-base ${
                                      isSelected ? 'text-forest' : 'text-ivory'
                                    }`}
                                  >
                                    {opt.label}
                                  </span>

                                  <span
                                    aria-hidden="true"
                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                      isSelected
                                        ? 'border-forest bg-forest text-turmeric'
                                        : 'border-ivory/25 bg-transparent text-transparent'
                                    }`}
                                  >
                                    <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-6 flex items-center justify-between text-xs text-ivory/55">
                          <span>Tip: Press 1, 2, or 3 to select</span>
                          {answeredCount > 0 && (
                            <button
                              type="button"
                              onClick={resetQuiz}
                              className="inline-flex items-center gap-1.5 font-semibold text-ivory/70 transition-colors hover:text-turmeric"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Reset answers
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="step-9"
                        onSubmit={handleCalculate}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.3,
                          ease: EASE_OUT_EXPO,
                        }}
                        className="rounded-[24px] border border-ivory/15 bg-forest-2/50 p-6 sm:p-8"
                      >
                        <h2 className="font-display text-[clamp(1.6rem,4vw,2.6rem)] font-extrabold leading-tight text-ivory">
                          Almost there
                        </h2>
                        <p className="mt-2 text-sm text-ivory/75 sm:text-base">
                          Optionally enter your name and email to link this reflection with a future consultation, or skip straight to your result.
                        </p>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-ivory/85">
                              Your Name (optional)
                            </label>
                            <input
                              type="text"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Optional for saving your profile"
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-ivory/85">
                              Email (optional)
                            </label>
                            <input
                              type="email"
                              value={customerEmail}
                              onChange={(e) => setCustomerEmail(e.target.value)}
                              placeholder="Optional to link with consultation"
                              className="input-field"
                            />
                          </div>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                          <button
                            type="button"
                            onClick={resetQuiz}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-ivory/70 transition-colors hover:text-turmeric sm:text-sm"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reset answers
                          </button>

                          <div className="flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              disabled={!allAnswered || submitting}
                              onClick={() => submitAssessment(true)}
                              className="text-sm font-bold text-ivory/80 underline underline-offset-4 transition-colors hover:text-turmeric disabled:opacity-50"
                            >
                              Skip
                            </button>
                            <button
                              type="submit"
                              disabled={!allAnswered || submitting}
                              className="btn-primary"
                            >
                              <Sparkles className="h-4 w-4" />
                              {submitting ? 'Calculating...' : 'See my result'}
                            </button>
                          </div>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              /* SECTION 3: Result View */
              <motion.div
                key="quiz-result"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: EASE_OUT_EXPO }}
                className="relative"
              >
                <LeafBurst reduced={shouldReduceMotion} />

                <FadeUp>
                  <div className="text-xs font-bold uppercase tracking-[0.12em] text-turmeric">
                    Educational Prakriti Result
                  </div>

                  <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.08] text-ivory">
                    You are{' '}
                    <span
                      className={`font-accent font-semibold italic ${
                        primaryGuidance?.colorClass || 'text-turmeric'
                      }`}
                    >
                      {primaryWord}
                    </span>
                    {hasPredominantSuffix ? ' predominant' : ''}
                  </h2>

                  <div className="mt-8 rounded-[24px] border border-ivory/15 bg-forest-2/50 p-6 sm:p-8">
                    <PrakritiDonutChart
                      vata={result.vata}
                      pitta={result.pitta}
                      kapha={result.kapha}
                      dominantLabel={result.dominant}
                      reduced={shouldReduceMotion}
                    />
                  </div>

                  {primaryGuidance && (
                    <div className="mt-8 space-y-5">
                      <p className="max-w-2xl text-base leading-relaxed text-ivory/85">
                        {primaryGuidance.description}
                      </p>

                      <div>
                        <div className="text-xs font-bold uppercase tracking-[0.12em] text-turmeric">
                          Balancing Anchor Tips
                        </div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-3">
                          {primaryGuidance.tips.map((tip) => (
                            <div
                              key={tip.label}
                              className="flex items-start gap-3 rounded-[16px] border border-ivory/15 bg-forest-2/40 p-4"
                            >
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-turmeric/20 text-turmeric">
                                {tip.icon === 'diet' && <Utensils className="h-4 w-4" />}
                                {tip.icon === 'routine' && <Clock className="h-4 w-4" />}
                                {tip.icon === 'yoga' && <Flower2 className="h-4 w-4" />}
                              </span>
                              <div>
                                <div className="text-xs font-bold uppercase tracking-[0.08em] text-turmeric">
                                  {tip.label}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-ivory/80">
                                  {tip.text}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="mt-6 text-xs leading-relaxed text-ivory/60">
                    <strong>Educational Notice:</strong> {settings.medical_disclaimer}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/book?category=ayurveda&service=initial-ayurveda-consultation&prakriti=${encodeURIComponent(result.dominant)}`}
                      className="btn-primary"
                    >
                      Consult Ayurveda Doctor <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-amber bg-transparent px-6 py-3 text-base font-bold text-amber transition-colors hover:bg-amber hover:text-night"
                    >
                      Retake Assessment
                    </button>
                  </div>

                  {/* Slim Ivory Strip Under Buttons */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-ivory px-4 py-3 text-xs font-medium text-forest sm:text-sm">
                    <span>
                      Share this educational reflection with an Ayurveda physician inside your{' '}
                      {settings.brand_short_code} digital case file.
                    </span>
                  </div>
                </FadeUp>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </PageTransition>
  );
}
