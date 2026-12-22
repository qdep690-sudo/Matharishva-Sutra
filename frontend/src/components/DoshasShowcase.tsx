import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Flame, Mountain, Wind } from 'lucide-react';
import React, { useState } from 'react';

interface DoshaInfo {
  id: 'vata' | 'pitta' | 'kapha';
  name: string;
  sanskrit: string;
  elements: string;
  qualities: string[];
  summary: string;
  balanceCue: string;
  bgClass: string;
  borderClass: string;
  accentText: string;
  pillBg: string;
  icon: typeof Wind;
}

const DOSHAS: DoshaInfo[] = [
  {
    id: 'vata',
    name: 'Vata',
    sanskrit: 'वात · Motion & Nervous Impulse',
    elements: 'Air & Space (Vayu + Akasha)',
    qualities: ['Light', 'Dry', 'Cool', 'Mobile', 'Subtle'],
    summary:
      'Governs movement, breath, nerve conduction, circulation, and creative alertness. When balanced, promotes adaptability and clarity.',
    balanceCue:
      'Supported by warmth, regular meal times, oil massage (Abhyanga), and grounding restorative yoga.',
    bgClass: 'bg-white',
    borderClass: 'border-navy/20',
    accentText: 'text-navy',
    pillBg: 'bg-sand text-navy',
    icon: Wind,
  },
  {
    id: 'pitta',
    name: 'Pitta',
    sanskrit: 'पित्त · Transformation & Metabolism',
    elements: 'Fire & Water (Agni + Jala)',
    qualities: ['Warm', 'Sharp', 'Fluid', 'Luminous', 'Intense'],
    summary:
      'Governs digestion (Agni), enzymatic metabolism, thermal regulation, and sharp intellect. In balance, supports discernment and vitality.',
    balanceCue:
      'Supported by cooling whole foods, steady hydration, unhurried breathwork, and moderate non-competitive movement.',
    bgClass: 'bg-white',
    borderClass: 'border-terracotta/35',
    accentText: 'text-terracotta',
    pillBg: 'bg-sand text-navy',
    icon: Flame,
  },
  {
    id: 'kapha',
    name: 'Kapha',
    sanskrit: 'कफ · Structure & Cohesion',
    elements: 'Earth & Water (Prithvi + Jala)',
    qualities: ['Steady', 'Cool', 'Nourishing', 'Smooth', 'Grounded'],
    summary:
      'Governs tissue stability, joint lubrication, immunity (Ojas), and emotional endurance. In balance, fosters calm strength and patience.',
    balanceCue:
      'Supported by morning sunlight, invigorating Surya Namaskar, lighter spiced meals, and consistent daily movement.',
    bgClass: 'bg-white',
    borderClass: 'border-[#1B5E55]/35',
    accentText: 'text-[#1B5E55]',
    pillBg: 'bg-sand text-navy',
    icon: Mountain,
  },
];

function PrakritiCard({
  dosha,
  idx,
  isActive,
  onToggle,
}: {
  dosha: DoshaInfo;
  idx: number;
  isActive: boolean;
  onToggle: () => void;
}) {
  const Icon = dosha.icon;
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const hoverLift = useMotionValue(0);
  const hoverScale = useMotionValue(1);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 22,
    mass: 0.6,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 22,
    mass: 0.6,
  });
  const y = useSpring(hoverLift, { stiffness: 300, damping: 24 });
  const scale = useSpring(hoverScale, { stiffness: 300, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
    hoverLift.set(-8);
    hoverScale.set(1.015);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    hoverLift.set(0);
    hoverScale.set(1);
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <motion.article
        onClick={onToggle}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
        style={
          shouldReduceMotion
            ? undefined
            : {
                transformPerspective: 950,
                rotateX,
                rotateY,
                y,
                scale,
              }
        }
        className={`h-full cursor-pointer rounded-[20px] border p-6 sm:p-7 transition-[box-shadow,border-color] duration-300 will-change-transform hover:border-saffron hover:shadow-soft ${dosha.bgClass} ${dosha.borderClass} ${
          isActive ? 'ring-2 ring-saffron shadow-soft' : 'shadow-card'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className={`text-[12px] font-bold uppercase tracking-[0.12em] ${dosha.accentText}`}>
              {dosha.elements}
            </div>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-ink">{dosha.name}</h3>
            <div className="text-xs font-medium text-ink-600">{dosha.sanskrit}</div>
          </div>
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[20px] ${dosha.pillBg}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {dosha.qualities.map((q) => (
            <span key={q} className={`rounded-[20px] px-3 py-1 text-xs font-bold ${dosha.pillBg}`}>
              {q}
            </span>
          ))}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-ink-700">{dosha.summary}</p>

        <div className="mt-5 rounded-[20px] bg-cream p-4 text-xs leading-relaxed text-ink">
          <span className={`font-bold ${dosha.accentText}`}>Balancing anchor: </span>
          {dosha.balanceCue}
        </div>
      </motion.article>
    </motion.div>
  );
}

export function DoshasShowcase() {
  const [selected, setSelected] = useState<'vata' | 'pitta' | 'kapha' | null>(null);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {DOSHAS.map((dosha, idx) => {
        const isActive = selected === dosha.id;
        return (
          <PrakritiCard
            key={dosha.id}
            dosha={dosha}
            idx={idx}
            isActive={isActive}
            onToggle={() => setSelected(isActive ? null : dosha.id)}
          />
        );
      })}
    </div>
  );
}
