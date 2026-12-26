import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

interface SuryaHeroSequenceProps {
  triggerRef: React.RefObject<HTMLElement | null>;
  ctaLabel?: string;
  onCtaClick?: () => void;
  skipLabel?: string;
  onSkipClick?: () => void;
}

const DESKTOP_BASE = '/hero/seq/frames/';
const MOBILE_BASE = '/hero/seq/frames_m/';
const MANIFEST_URL = `${DESKTOP_BASE}frames.json`;

const HOLD_START = 0.04;
const HOLD_END = 0.04;
const ACTIVE_SPAN = 1 - HOLD_START - HOLD_END; // 0.92
const MAX_UPSCALE = 1.25;

interface HeroFramesManifest {
  width: number;
  height: number;
  floorY: number;
  mobileWidth?: number;
  mobileHeight?: number;
  mobileFloorY?: number;
  desktop: string[];
  mobile?: string[];
}

interface PoseStop {
  id: number;
  word: string;
  name: string;
  meaning: string;
  benefit: string;
  minP: number;
  maxP: number;
  driftDir: -1 | 1 | 0;
}

const POSE_STOPS: PoseStop[] = [
  {
    id: 1,
    word: 'CENTRE',
    name: 'Pranamasana',
    meaning: 'Centre',
    benefit: 'Grounds awareness and steadies breath.',
    minP: 0.12,
    maxP: 0.16,
    driftDir: -1,
  },
  {
    id: 2,
    word: 'RISE',
    name: 'Hasta Uttanasana',
    meaning: 'Raise',
    benefit: 'Lengthens the spine and opens the lungs.',
    minP: 0.16,
    maxP: 0.205,
    driftDir: -1,
  },
  {
    id: 3,
    word: 'RELEASE',
    name: 'Padahastasana',
    meaning: 'Release',
    benefit: 'Calms nerves and releases tension.',
    minP: 0.205,
    maxP: 0.265,
    driftDir: -1,
  },
  {
    id: 4,
    word: 'STRIDE',
    name: 'Ashwa Sanchalanasana',
    meaning: 'Step back',
    benefit: 'Opens hip flexors and steadies stance.',
    minP: 0.265,
    maxP: 0.39,
    driftDir: -1,
  },
  {
    id: 5,
    word: 'HOLD',
    name: 'Phalakasana',
    meaning: 'Hold',
    benefit: 'Builds core alignment and endurance.',
    minP: 0.39,
    maxP: 0.455,
    driftDir: -1,
  },
  {
    id: 6,
    word: 'LOWER',
    name: 'Ashtanga Namaskara',
    meaning: 'Lower',
    benefit: 'Cultivates upper-body control.',
    minP: 0.455,
    maxP: 0.495,
    driftDir: -1,
  },
  {
    id: 7,
    word: 'OPEN',
    name: 'Bhujangasana',
    meaning: 'Open the chest',
    benefit: 'Opens the chest and energizes the spine.',
    minP: 0.495,
    maxP: 0.555,
    driftDir: -1,
  },
  {
    id: 8,
    word: 'LIFT',
    name: 'Adho Mukha Svanasana',
    meaning: 'Lift',
    benefit: 'Decompresses the spine and restores flow.',
    minP: 0.555,
    maxP: 0.635,
    driftDir: -1,
  },
  {
    id: 9,
    word: 'RETURN',
    name: 'Lunge',
    meaning: 'Step forward',
    benefit: 'Balances hip mobility with focus.',
    minP: 0.635,
    maxP: 0.735,
    driftDir: 1,
  },
  {
    id: 10,
    word: 'SOFTEN',
    name: 'Fold',
    meaning: 'Return',
    benefit: 'Releases lower-back tension before rising.',
    minP: 0.735,
    maxP: 0.815,
    driftDir: 1,
  },
  {
    id: 11,
    word: 'REACH',
    name: 'Raise',
    meaning: 'Reach up',
    benefit: 'Draws fresh energy through the ribs.',
    minP: 0.815,
    maxP: 0.9,
    driftDir: 1,
  },
  {
    id: 12,
    word: 'BREATHE',
    name: 'Pranamasana',
    meaning: 'Centre',
    benefit: 'Integrates movement back into stillness.',
    minP: 0.9,
    maxP: 1.01,
    driftDir: 0,
  },
];

function getPoseIndex(p: number): number {
  if (p < POSE_STOPS[0].minP) return 0;
  for (let i = 0; i < POSE_STOPS.length; i++) {
    if (p < POSE_STOPS[i].maxP) return i;
  }
  return POSE_STOPS.length - 1;
}

const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

export function SuryaHeroSequence({
  triggerRef,
  ctaLabel,
  onCtaClick,
  skipLabel,
  onSkipClick,
}: SuryaHeroSequenceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);

  // Intro & choreography wrappers
  const womanIntroRef = useRef<HTMLDivElement>(null);
  const womanGlideRef = useRef<HTMLDivElement>(null);
  const womanParallaxRef = useRef<HTMLDivElement>(null);
  const spotlightGlideRef = useRef<HTMLDivElement>(null);
  const shadowGlideRef = useRef<HTMLDivElement>(null);

  // Left headline + scroll cue
  const headlineBlockRef = useRef<HTMLDivElement>(null);
  const introLine1Ref = useRef<HTMLSpanElement>(null);
  const introLine2Ref = useRef<HTMLSpanElement>(null);
  const introSubRef = useRef<HTMLParagraphElement>(null);
  const introCtaRef = useRef<HTMLDivElement>(null);
  const leftScrollRailRef = useRef<HTMLDivElement>(null);

  // SVG line-art stage
  const lineArtGroupRef = useRef<HTMLDivElement>(null);
  const circlesParallaxRef = useRef<HTMLDivElement>(null);
  const circlesRotateRef = useRef<SVGGElement>(null);
  const axisLineRef = useRef<SVGLineElement>(null);
  const outerCircleRef = useRef<SVGCircleElement>(null);
  const innerCircleRef = useRef<SVGCircleElement>(null);
  const tickLinesRef = useRef<SVGGElement>(null);
  const bracketGroupRef = useRef<SVGGElement>(null);

  // Kinetic typography refs (pre-split spans, zero per-frame DOM creation)
  const kineticContainerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const kineticFillDriftRefs = useRef<Array<HTMLDivElement | null>>([]);
  const kineticOutlineDriftRefs = useRef<Array<HTMLDivElement | null>>([]);
  const kineticFillLetterRefs = useRef<Array<Array<HTMLSpanElement | null>>>(
    POSE_STOPS.map(() => [])
  );
  const kineticOutlineLetterRefs = useRef<Array<Array<HTMLSpanElement | null>>>(
    POSE_STOPS.map(() => [])
  );
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const flashLineRef = useRef<HTMLDivElement>(null);

  // Editorial pose HUD (12..92%) + end statement (92..100%)
  const poseHudRef = useRef<HTMLDivElement>(null);
  const poseMaskRef = useRef<HTMLDivElement>(null);
  const benefitWrapRef = useRef<HTMLDivElement>(null);
  const leaderLineRef = useRef<SVGPathElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const endStatementRef = useRef<HTMLDivElement>(null);

  // Frame bitmaps + sizing refs
  const framesRef = useRef<Array<ImageBitmap | null>>([]);
  const targetIdxRef = useRef(0);
  const lastDrawnIdxRef = useRef(-1);
  const frameDimsRef = useRef({ w: 1020, h: 786, floorY: 743 });
  const redrawFnRef = useRef<(() => void) | null>(null);
  const hasMountedPoseRef = useRef(false);

  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [activePose, setActivePose] = useState(0);
  const [poseHudVisible, setPoseHudVisible] = useState(false);
  const [boxAspect, setBoxAspect] = useState('1020 / 786');
  const [maxCssHeightPx, setMaxCssHeightPx] = useState<number>(982);
  const [floorShiftPx, setFloorShiftPx] = useState<number>(38);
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

  // Load frames.json -> load frame 1 immediately -> progressively decode rest in background
  useEffect(() => {
    const abortCtrl = new AbortController();
    let active = true;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    framesRef.current = [];
    targetIdxRef.current = 0;
    lastDrawnIdxRef.current = -1;
    setFirstFrameReady(false);

    const decodeBitmap = async (url: string): Promise<ImageBitmap | null> => {
      try {
        const res = await fetch(url, { signal: abortCtrl.signal });
        if (!res.ok) return null;
        const blob = await res.blob();
        if (!active) return null;
        return await createImageBitmap(blob);
      } catch {
        return null;
      }
    };

    const run = async () => {
      try {
        const res = await fetch(MANIFEST_URL, { signal: abortCtrl.signal });
        if (!res.ok) throw new Error('Failed to load hero frames.json');
        const manifest: HeroFramesManifest = await res.json();
        if (!active) return;

        const useMobile =
          isMobile && Array.isArray(manifest.mobile) && manifest.mobile.length > 0;
        const fw = useMobile ? (manifest.mobileWidth ?? 700) : manifest.width;
        const fh = useMobile ? (manifest.mobileHeight ?? 539) : manifest.height;
        const fy = useMobile ? (manifest.mobileFloorY ?? 510) : manifest.floorY;

        frameDimsRef.current = { w: fw, h: fh, floorY: fy };
        setBoxAspect(`${fw} / ${fh}`);

        const dpr = window.devicePixelRatio || 1;
        setMaxCssHeightPx(Math.floor((fh * MAX_UPSCALE) / (dpr * 1.12)));

        const chosenList = useMobile ? manifest.mobile! : manifest.desktop;
        const frameBase = useMobile ? MOBILE_BASE : DESKTOP_BASE;
        const urls = prefersReduced
          ? [`${frameBase}${chosenList[0]}`]
          : chosenList.map((name) => `${frameBase}${name}`);

        const total = urls.length;
        if (total === 0) {
          setFirstFrameReady(true);
          return;
        }

        const bitmaps: Array<ImageBitmap | null> = new Array(total).fill(null);
        framesRef.current = bitmaps;

        const firstBmp = await decodeBitmap(urls[0]);
        if (!active) {
          firstBmp?.close();
          return;
        }
        bitmaps[0] = firstBmp;
        lastDrawnIdxRef.current = -1;
        redrawFnRef.current?.();
        setFirstFrameReady(true);

        if (prefersReduced || total <= 1) return;

        let nextIndex = 1;
        const CONCURRENCY = 4;
        const worker = async () => {
          while (active) {
            const idx = nextIndex;
            nextIndex += 1;
            if (idx >= total) break;
            const bmp = await decodeBitmap(urls[idx]);
            if (!active) {
              bmp?.close();
              break;
            }
            bitmaps[idx] = bmp;
            if (idx === targetIdxRef.current && lastDrawnIdxRef.current !== idx) {
              redrawFnRef.current?.();
            }
          }
        };

        await Promise.all(
          Array.from({ length: Math.min(CONCURRENCY, total - 1) }, () => worker())
        );
      } catch {
        if (active) setFirstFrameReady(true);
      }
    };

    run();

    return () => {
      active = false;
      abortCtrl.abort();
      for (const bmp of framesRef.current) {
        bmp?.close();
      }
      framesRef.current = [];
      lastDrawnIdxRef.current = -1;
    };
  }, [prefersReduced]);

  // Crisp single-frame Canvas renderer (NO blending, NO ghosting, <= 1.25x native height, integer coords)
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvasBoxRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cw = 0;
    let ch = 0;
    let pixelScale = 1;

    const resize = () => {
      const rect = box.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const maxFramePxH = frameDimsRef.current.h * MAX_UPSCALE;

      setMaxCssHeightPx(Math.floor(maxFramePxH / (dpr * 1.12)));

      cw = Math.max(1, Math.round(rect.width));
      ch = Math.max(1, Math.round(rect.height));

      const { w: fw, h: fh, floorY: fy } = frameDimsRef.current;
      const drawScale = Math.min(cw / fw, ch / fh, MAX_UPSCALE);
      const renderedH = fh * drawScale;
      setFloorShiftPx(Math.round(renderedH * ((fh - fy) / fh)));

      const maxScaleByFrame = maxFramePxH / Math.max(1, ch * 1.12);
      pixelScale = Math.min(dpr, maxScaleByFrame);

      canvas.width = Math.max(1, Math.round(cw * pixelScale));
      canvas.height = Math.max(1, Math.round(ch * pixelScale));
      ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      lastDrawnIdxRef.current = -1;
      drawFrame();
    };

    const drawFrame = () => {
      const frames = framesRef.current;
      const count = frames.length;
      if (count === 0 || cw === 0 || ch === 0) return;

      const wanted = prefersReduced
        ? 0
        : Math.max(0, Math.min(count - 1, targetIdxRef.current));

      let resolvedIdx = wanted;
      let bmp = frames[wanted];
      if (!bmp) {
        for (let offset = 1; offset < count; offset++) {
          if (wanted - offset >= 0 && frames[wanted - offset]) {
            resolvedIdx = wanted - offset;
            bmp = frames[resolvedIdx];
            break;
          }
          if (wanted + offset < count && frames[wanted + offset]) {
            resolvedIdx = wanted + offset;
            bmp = frames[resolvedIdx];
            break;
          }
        }
      }

      if (!bmp || lastDrawnIdxRef.current === resolvedIdx) return;

      ctx.clearRect(0, 0, cw, ch);
      const maxW = bmp.width * MAX_UPSCALE;
      const maxH = bmp.height * MAX_UPSCALE;
      const scale = Math.min(cw / bmp.width, ch / bmp.height, maxW / bmp.width, maxH / bmp.height);
      const drawW = Math.round(bmp.width * scale);
      const drawH = Math.round(bmp.height * scale);
      const dx = Math.round((cw - drawW) * 0.5);
      const dy = Math.round(ch - drawH);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.save();
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(bmp, dx, dy, drawW, drawH);
      ctx.restore();
      lastDrawnIdxRef.current = resolvedIdx;
    };

    redrawFnRef.current = drawFrame;
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(box);

    let rafId = 0;
    const tick = () => {
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      redrawFnRef.current = null;
    };
  }, [prefersReduced]);

  // Intro on load: headline mask slide-up + woman slow 1.2s opacity ease
  useEffect(() => {
    if (!firstFrameReady) return;
    if (prefersReduced) {
      if (womanIntroRef.current) womanIntroRef.current.style.opacity = '1';
      return;
    }

    const lines = [
      introLine1Ref.current,
      introLine2Ref.current,
      introSubRef.current,
      introCtaRef.current,
    ].filter(Boolean);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        womanIntroRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1.2, ease: 'power2.out' }
      );
      gsap.fromTo(
        lines,
        { opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.75,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'clipPath',
        }
      );
    });

    return () => ctx.revert();
  }, [firstFrameReady, prefersReduced]);

  // Single scrubbed ScrollTrigger timeline (scrub: 0.6, no pin)
  useEffect(() => {
    const triggerEl = triggerRef.current;
    const stageEl = stageRef.current;
    if (!triggerEl || !stageEl || prefersReduced) return;

    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const startOffsetVw = isDesktop ? 22 : 14;
    const outlineOffsetPx = isDesktop ? 14 : 6;

    const ctx = gsap.context(() => {
      gsap.set([womanGlideRef.current, spotlightGlideRef.current, shadowGlideRef.current], {
        x: `${startOffsetVw}vw`,
      });
      gsap.set(womanGlideRef.current, { scale: 1 });
      gsap.set(headlineBlockRef.current, { x: 0, opacity: 1 });
      gsap.set(leftScrollRailRef.current, { opacity: 1 });
      gsap.set(lineArtGroupRef.current, { opacity: 0 });
      gsap.set(poseHudRef.current, { opacity: 0 });
      gsap.set(endStatementRef.current, { opacity: 0, y: 14 });
      gsap.set(progressFillRef.current, { scaleX: 0 });

      // Initialize kinetic words hidden
      kineticContainerRefs.current.forEach((el) => {
        if (el) el.style.opacity = '0';
      });

      // Prepare stroke-dashoffset for line-art SVG
      const prepStroke = (el: SVGGeometryElement | null) => {
        if (!el) return;
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      };

      prepStroke(axisLineRef.current);
      prepStroke(outerCircleRef.current);
      prepStroke(innerCircleRef.current);
      tickLinesRef.current
        ?.querySelectorAll<SVGLineElement>('line')
        .forEach((l) => prepStroke(l));
      bracketGroupRef.current
        ?.querySelectorAll<SVGPathElement>('path')
        .forEach((p) => prepStroke(p));

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.to({}, { duration: 1 }, 0);

      // Update discrete single-frame index + scroll-driven kinetic typography + active pose
      tl.eventCallback('onUpdate', () => {
        const p = Math.max(0, Math.min(1, tl.progress()));
        const total = framesRef.current.length;
        if (total > 0) {
          let idx = 0;
          if (p <= HOLD_START) {
            idx = 0;
          } else if (p >= 1 - HOLD_END) {
            idx = total - 1;
          } else {
            const seqP = (p - HOLD_START) / ACTIVE_SPAN;
            idx = Math.min(total - 1, Math.max(0, Math.round(seqP * (total - 1))));
          }
          targetIdxRef.current = idx;
        }

        // Scroll-driven faint bottom marquee movement
        if (marqueeTrackRef.current) {
          const shiftPct = -((p * 42) % 50);
          marqueeTrackRef.current.style.transform = `translate3d(${shiftPct}%, 0, 0)`;
        }

        // Scroll-driven kinetic word choreography across all 12 poses
        for (let i = 0; i < POSE_STOPS.length; i++) {
          const stop = POSE_STOPS[i];
          const wrap = kineticContainerRefs.current[i];
          if (!wrap) continue;

          const isLast = i === POSE_STOPS.length - 1;
          const inRange = p >= stop.minP && (isLast ? p <= 1.001 : p < stop.maxP);

          if (!inRange) {
            if (wrap.style.opacity !== '0') wrap.style.opacity = '0';
            continue;
          }

          wrap.style.opacity = '1';
          const span = Math.max(0.001, stop.maxP - stop.minP);
          const localP = Math.max(0, Math.min(1, (p - stop.minP) / span));

          // Horizontal parallax drift (~6vw fill, 1.5x outline)
          const driftTotalVw = stop.driftDir * 6;
          const driftVw = (localP - 0.5) * driftTotalVw;
          const fillDriftEl = kineticFillDriftRefs.current[i];
          const outDriftEl = kineticOutlineDriftRefs.current[i];
          if (fillDriftEl) {
            fillDriftEl.style.transform = `translate3d(${driftVw.toFixed(3)}vw, 0, 0)`;
          }
          if (outDriftEl) {
            outDriftEl.style.transform = `translate3d(calc(${(driftVw * 1.5).toFixed(3)}vw + ${outlineOffsetPx}px), ${outlineOffsetPx}px, 0)`;
          }

          // Scroll-linked gold fill sweep (left -> right across pose range; final BREATHE stays cream)
          const bgPosX = isLast ? 100 : Math.max(0, 100 - Math.min(1, localP / 0.82) * 100);

          // Per-letter mask slide-up (110% -> 0%) and slide-out (0% -> -110%) staggered per letter
          const fillLetters = kineticFillLetterRefs.current[i];
          const outLetters = kineticOutlineLetterRefs.current[i];
          const count = fillLetters.length;

          for (let c = 0; c < count; c++) {
            const staggerFrac = count > 1 ? c / (count - 1) : 0;
            const enterStart = staggerFrac * 0.14;
            const enterDur = 0.14;
            const exitStart = 0.72 + staggerFrac * 0.14;
            const exitDur = 0.14;

            let yPct = 0;
            if (localP < enterStart + enterDur) {
              const raw = Math.max(0, Math.min(1, (localP - enterStart) / enterDur));
              const eased = 1 - Math.pow(1 - raw, 3);
              yPct = (1 - eased) * 110;
            } else if (!isLast && localP > exitStart) {
              const raw = Math.max(0, Math.min(1, (localP - exitStart) / exitDur));
              const eased = raw * raw;
              yPct = -eased * 110;
            }

            const fEl = fillLetters[c];
            const oEl = outLetters[c];
            if (fEl) {
              fEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
              fEl.style.backgroundPosition = `${bgPosX.toFixed(1)}% 0%`;
            }
            if (oEl) {
              oEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
            }
          }
        }

        const poseIdx = getPoseIndex(p);
        setActivePose((prev) => (prev === poseIdx ? prev : poseIdx));
        const showHud = p >= 0.12 && p < 0.92;
        setPoseHudVisible((prev) => (prev === showHud ? prev : showHud));
      });

      // 2. GLIDE (0 -> 18%): woman glides right->centre + scales 1 -> 1.12; headline exits by 12%
      tl.to(
        [womanGlideRef.current, spotlightGlideRef.current, shadowGlideRef.current],
        { x: '0vw', duration: 0.18, ease: 'power2.inOut' },
        0
      );
      tl.to(womanGlideRef.current, { scale: 1.12, duration: 0.18, ease: 'power2.inOut' }, 0);
      tl.to(
        headlineBlockRef.current,
        { x: -48, opacity: 0, duration: 0.12, ease: 'power2.in' },
        0
      );
      tl.to(leftScrollRailRef.current, { opacity: 0, duration: 0.09, ease: 'power1.out' }, 0);

      // 3. LINES APPEAR (8% -> 30%): stroke-dashoffset draws stage geometry
      tl.to(lineArtGroupRef.current, { opacity: 1, duration: 0.06 }, 0.08);
      if (axisLineRef.current) {
        tl.to(axisLineRef.current, { strokeDashoffset: 0, duration: 0.16, ease: 'power2.out' }, 0.08);
      }
      if (innerCircleRef.current) {
        tl.to(
          innerCircleRef.current,
          { strokeDashoffset: 0, duration: 0.18, ease: 'power2.out' },
          0.1
        );
      }
      if (outerCircleRef.current) {
        tl.to(
          outerCircleRef.current,
          { strokeDashoffset: 0, duration: 0.19, ease: 'power2.out' },
          0.11
        );
      }
      const ticks = tickLinesRef.current?.querySelectorAll<SVGLineElement>('line');
      if (ticks && ticks.length > 0) {
        tl.to(ticks, { strokeDashoffset: 0, duration: 0.12, stagger: 0.005 }, 0.16);
      }
      const brackets = bracketGroupRef.current?.querySelectorAll<SVGPathElement>('path');
      if (brackets && brackets.length > 0) {
        tl.to(brackets, { strokeDashoffset: 0, duration: 0.12, stagger: 0.015 }, 0.18);
      }

      // Gentle circle rotation across poses (18% -> 92%)
      if (circlesRotateRef.current) {
        tl.to(
          circlesRotateRef.current,
          { rotation: 24, svgOrigin: '720 450', duration: 0.74, ease: 'none' },
          0.18
        );
      }

      // 4. POSES HUD (12% -> 92%)
      tl.to(poseHudRef.current, { opacity: 1, duration: 0.03, ease: 'power2.out' }, 0.12);
      tl.to(progressFillRef.current, { scaleX: 1, duration: 0.74, ease: 'none' }, 0.18);

      // 5. END (92% -> 100%): lines & pose HUD fade out cleanly before "Breathe. Move. Heal." fades in
      // Final word BREATHE stays centered behind her through 100%
      tl.to(
        [lineArtGroupRef.current, poseHudRef.current],
        { opacity: 0, duration: 0.03, ease: 'power2.in' },
        0.9
      );
      tl.to(
        endStatementRef.current,
        { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' },
        0.94
      );
    }, stageEl);

    return () => ctx.revert();
  }, [triggerRef, prefersReduced]);

  // Pose change animation: mask slide-up on pose text, draw leader line, pulse background lines & 120ms flash line
  useEffect(() => {
    if (prefersReduced || !poseHudVisible) return;

    const ctx = gsap.context(() => {
      if (poseMaskRef.current) {
        gsap.fromTo(
          poseMaskRef.current,
          { y: 24, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
          {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'clipPath',
          }
        );
      }
      if (benefitWrapRef.current) {
        gsap.fromTo(
          benefitWrapRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out' }
        );
      }
      if (leaderLineRef.current) {
        const len = leaderLineRef.current.getTotalLength();
        gsap.fromTo(
          leaderLineRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.48, ease: 'power2.out' }
        );
      }

      // Pulse background lines once at every pose change
      if (axisLineRef.current) {
        gsap.fromTo(
          axisLineRef.current,
          { opacity: 0.65 },
          { opacity: 0.3, duration: 0.55, ease: 'power2.out' }
        );
      }
      if (innerCircleRef.current) {
        gsap.fromTo(
          innerCircleRef.current,
          { opacity: 0.62 },
          { opacity: 0.36, duration: 0.55, ease: 'power2.out' }
        );
      }
      if (outerCircleRef.current) {
        gsap.fromTo(
          outerCircleRef.current,
          { opacity: 0.48 },
          { opacity: 0.26, duration: 0.55, ease: 'power2.out' }
        );
      }

      // Quick 120ms 1px amber flash line sweeping across the stage (skip on very first mount)
      if (hasMountedPoseRef.current && flashLineRef.current) {
        gsap.fromTo(
          flashLineRef.current,
          { x: '-2vw', opacity: 0.75 },
          { x: '102vw', opacity: 0, duration: 0.12, ease: 'none' }
        );
      }
      hasMountedPoseRef.current = true;
    });

    return () => ctx.revert();
  }, [activePose, poseHudVisible, prefersReduced]);

  // Desktop mouse parallax: woman shifts 5px opposite, circles shift 10px
  useEffect(() => {
    if (prefersReduced) return;
    const isDesktop = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
    if (!isDesktop) return;

    const wx = womanParallaxRef.current
      ? gsap.quickTo(womanParallaxRef.current, 'x', { duration: 0.55, ease: 'power3.out' })
      : null;
    const wy = womanParallaxRef.current
      ? gsap.quickTo(womanParallaxRef.current, 'y', { duration: 0.55, ease: 'power3.out' })
      : null;
    const cx = circlesParallaxRef.current
      ? gsap.quickTo(circlesParallaxRef.current, 'x', { duration: 0.65, ease: 'power3.out' })
      : null;
    const cy = circlesParallaxRef.current
      ? gsap.quickTo(circlesParallaxRef.current, 'y', { duration: 0.65, ease: 'power3.out' })
      : null;

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      wx?.(-nx * 5);
      wy?.(-ny * 5);
      cx?.(nx * 10);
      cy?.(ny * 10);
    };

    const onMouseLeave = () => {
      wx?.(0);
      wy?.(0);
      cx?.(0);
      cy?.(0);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [prefersReduced]);

  const currentPose = POSE_STOPS[activePose] ?? POSE_STOPS[0];
  const poseNumber = String(currentPose.id).padStart(2, '0');
  const isOddPose = currentPose.id % 2 === 1;

  return (
    <div
      ref={stageRef}
      className="sticky top-0 h-[100svh] w-full overflow-hidden text-cream select-none"
      style={{
        background: 'linear-gradient(180deg, var(--night) 0%, var(--navy) 100%)',
      }}
    >
      {/* Subtle 4% film grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.04]"
        style={{ backgroundImage: GRAIN_DATA_URI, backgroundRepeat: 'repeat' }}
      />

      {/* Faint repeating marquee line of the active word at bottom (Desktop only, 6% opacity, 20vw outlined, scroll-moved) */}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-2vw] z-[1] hidden overflow-hidden md:block"
        >
          <div
            ref={marqueeTrackRef}
            className="flex w-max items-center whitespace-nowrap will-change-transform"
          >
            {[0, 1, 2, 3, 4, 5].map((dup) => (
              <span
                key={dup}
                className="font-display pr-12 text-[20vw] font-extrabold uppercase leading-[0.82] tracking-[-0.03em] opacity-[0.06]"
                style={{
                  color: 'transparent',
                  WebkitTextStroke: '1.5px var(--amber)',
                }}
              >
                {currentPose.word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Soft elliptical amber spotlight behind where she stands (14% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
      >
        <div
          ref={spotlightGlideRef}
          className="h-[74svh] w-[min(92vw,740px)] will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 50% 54%, rgba(255, 181, 71, 0.14) 0%, rgba(255, 181, 71, 0.04) 55%, transparent 78%)',
          }}
        />
      </div>

      {/* GIANT KINETIC TYPOGRAPHY LAYER (z-[3]: behind lines z-[4] & woman canvas z-[10]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
      >
        {POSE_STOPS.map((stop, poseIdx) => {
          const isFinalBreathe = stop.id === 12;
          const isOdd = stop.id % 2 === 1;
          const numStr = String(stop.id).padStart(2, '0');
          const letters = stop.word.split('');

          // Reduced motion: simple opacity transition on active pose (no sweep or parallax)
          const reducedVisible = prefersReduced && poseIdx === 0;

          // Desktop alternating placement: odd -> LEFT, even -> RIGHT, 12 BREATHE -> CENTERED;
          // Mobile: always centered above her head (top 14%) with pose number on left
          const desktopAlignClass = isFinalBreathe
            ? 'md:left-1/2 md:right-auto md:top-[44%] md:-translate-x-1/2 md:-translate-y-1/2 md:items-center'
            : isOdd
              ? 'md:left-[3.5vw] md:right-auto md:top-[44%] md:translate-x-0 md:-translate-y-1/2 md:items-start'
              : 'md:left-auto md:right-[4.5vw] md:top-[44%] md:translate-x-0 md:-translate-y-1/2 md:items-end lg:right-[5vw]';

          return (
            <div
              key={stop.id}
              ref={(el) => {
                kineticContainerRefs.current[poseIdx] = el;
              }}
              className={`absolute inset-x-0 top-[14%] flex flex-col items-center will-change-[opacity] md:inset-x-auto ${desktopAlignClass}`}
              style={{
                opacity: reducedVisible ? 0.92 : 0,
              }}
            >
              {/* Mobile & Desktop inline row: caption next to first letter */}
              <div className="relative flex items-center gap-2.5 md:block">
                {/* Small amber italic Fraunces caption next to first letter */}
                <div className="flex shrink-0 items-center gap-2 md:mb-2">
                  <span className="font-accent text-xs italic text-amber md:text-sm">
                    {numStr}
                  </span>
                  <span className="hidden h-px w-10 bg-amber/75 md:block" />
                </div>

                {/* Two-tone double-printed word */}
                <div className="relative">
                  {/* Outline copy: 14px behind & below desktop, 6px mobile; drifts 1.5x */}
                  {!prefersReduced && (
                    <div
                      ref={(el) => {
                        kineticOutlineDriftRefs.current[poseIdx] = el;
                      }}
                      className="font-display pointer-events-none absolute left-0 top-0 flex whitespace-nowrap text-[clamp(3.2rem,17vw,6rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.03em] will-change-transform md:text-[clamp(5rem,13vw,14rem)]"
                      style={{
                        transform: 'translate3d(6px, 6px, 0)',
                      }}
                    >
                      {letters.map((ch, cIdx) => (
                        <span key={cIdx} className="inline-block overflow-hidden">
                          <span
                            ref={(el) => {
                              kineticOutlineLetterRefs.current[poseIdx][cIdx] = el;
                            }}
                            className="inline-block will-change-transform"
                            style={{
                              color: 'transparent',
                              WebkitTextStroke: '1.5px rgba(255, 181, 71, 0.55)',
                            }}
                          >
                            {ch}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Solid cream 92% fill + scroll-linked gold gradient sweep */}
                  <div
                    ref={(el) => {
                      kineticFillDriftRefs.current[poseIdx] = el;
                    }}
                    className="font-display relative flex whitespace-nowrap text-[clamp(3.2rem,17vw,6rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.03em] will-change-transform md:text-[clamp(5rem,13vw,14rem)]"
                  >
                    {letters.map((ch, cIdx) => (
                      <span key={cIdx} className="inline-block overflow-hidden">
                        <span
                          ref={(el) => {
                            kineticFillLetterRefs.current[poseIdx][cIdx] = el;
                          }}
                          className="inline-block will-change-[transform,background-position]"
                          style={
                            prefersReduced || isFinalBreathe
                              ? { color: 'rgba(244, 237, 224, 0.92)' }
                              : {
                                  backgroundImage:
                                    'linear-gradient(90deg, var(--amber-light) 0%, var(--amber) 47%, rgba(244, 237, 224, 0.92) 53%, rgba(244, 237, 224, 0.92) 100%)',
                                  backgroundSize: '220% 100%',
                                  backgroundPosition: '100% 0%',
                                  backgroundClip: 'text',
                                  WebkitBackgroundClip: 'text',
                                  color: 'transparent',
                                }
                          }
                        >
                          {ch}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Thin vertical Sanskrit text at far edge opposite to the bold word (Desktop only, clear of right dot nav) */}
        {!prefersReduced && poseHudVisible && (
          <div
            className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 items-center transition-opacity duration-300 md:flex ${
              isOddPose ? 'right-4 lg:right-12' : 'left-3 lg:left-5'
            }`}
          >
            <span
              className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.4em] text-amber/50"
              style={{ writingMode: 'vertical-rl' }}
            >
              {currentPose.name}
            </span>
          </div>
        )}
      </div>

      {/* Thin 1px amber line-art SVG centred on stage (scroll 8..30%) */}
      <div
        ref={lineArtGroupRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center will-change-[opacity]"
        style={{ opacity: 0 }}
      >
        <div
          ref={circlesParallaxRef}
          className="relative h-full w-full will-change-transform"
        >
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            fill="none"
          >
            <line
              ref={axisLineRef}
              x1="720"
              y1="0"
              x2="720"
              y2="900"
              stroke="#FFB547"
              strokeWidth="1"
              opacity="0.30"
            />
            <g ref={circlesRotateRef} className="will-change-transform">
              <circle
                ref={innerCircleRef}
                cx="720"
                cy="450"
                r="270"
                stroke="#FFB547"
                strokeWidth="1"
                opacity="0.36"
              />
              <circle
                ref={outerCircleRef}
                className="hidden md:block"
                cx="720"
                cy="450"
                r="382"
                stroke="#FFB547"
                strokeWidth="1"
                opacity="0.26"
              />
            </g>
            <g ref={tickLinesRef} className="hidden md:block" stroke="#FFB547" strokeWidth="1" opacity="0.35">
              {[-180, -120, -60, 0, 60, 120, 180].map((dy) => {
                const len = dy === 0 ? 22 : 11;
                return (
                  <React.Fragment key={dy}>
                    <line x1={300 - len} y1={450 + dy} x2={300} y2={450 + dy} />
                    <line x1={1140} y1={450 + dy} x2={1140 + len} y2={450 + dy} />
                  </React.Fragment>
                );
              })}
            </g>
            <g ref={bracketGroupRef} className="hidden md:block" stroke="#FFB547" strokeWidth="1" opacity="0.40">
              <path d="M96 144 L96 112 L128 112" />
              <path d="M1344 144 L1344 112 L1312 112" />
              <path d="M96 764 L96 796 L128 796" />
              <path d="M1344 764 L1344 796 L1312 796" />
            </g>
          </svg>
        </div>
      </div>

      {/* Quick 120ms 1px amber flash line sweeping across stage on pose change */}
      {!prefersReduced && (
        <div
          ref={flashLineRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[6] w-px bg-amber will-change-[transform,opacity]"
          style={{ opacity: 0 }}
        />
      )}

      {/* Thin 1px horizontal floor line (amber 35%) + soft floor shadow under her feet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[16svh] z-[5] md:bottom-[12svh]"
      >
        <div className="h-px w-full bg-amber/35" />
        <div className="flex justify-center">
          <div
            ref={shadowGlideRef}
            className="-mt-[6px] h-[14px] w-[200px] rounded-full will-change-transform md:w-[260px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(6, 12, 26, 0.82) 0%, rgba(255, 181, 71, 0.12) 48%, transparent 78%)',
            }}
          />
        </div>
      </div>

      {/* WOMAN CANVAS (z-[10]: strictly in front of bold word z-[3] and line art z-[4]) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[16svh] z-[10] flex justify-center md:bottom-[12svh]"
      >
        <div ref={womanIntroRef} className="will-change-[opacity]" style={{ opacity: prefersReduced ? 1 : 0 }}>
          <div
            ref={womanGlideRef}
            className="will-change-transform"
            style={{
              transformOrigin: '50% 100%',
              transform: prefersReduced ? 'translate3d(22vw, 0, 0)' : undefined,
            }}
          >
            <div ref={womanParallaxRef} className="will-change-transform">
              <div
                ref={canvasBoxRef}
                className="relative h-[50svh] max-w-[92vw] md:h-[69svh] md:max-w-[90vw]"
                style={{
                  aspectRatio: boxAspect,
                  maxHeight: `${maxCssHeightPx}px`,
                  marginBottom: `-${floorShiftPx}px`,
                }}
              >
                <canvas
                  ref={canvasRef}
                  aria-label="Continuous Surya Namaskar yoga posture sequence"
                  className="block h-full w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LEFT HEADLINE + CTA (Load state, slides left & fades out by 12%) */}
      <div
        ref={headlineBlockRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-start px-6 pt-24 will-change-[transform,opacity] sm:px-10 sm:pt-28 md:w-[46%] md:justify-center md:pl-14 md:pr-6 md:pt-14 lg:pl-20"
      >
        <div className="pointer-events-auto max-w-lg">
          <h1 className="font-display text-[clamp(1.85rem,7.2vw,2.5rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-cream md:text-[clamp(2.2rem,3.8vw,4rem)]">
            <span
              ref={introLine1Ref}
              className="block will-change-[transform,opacity,clip-path]"
            >
              Find Your{' '}
              <span className="font-accent font-semibold italic text-amber">Balance.</span>
            </span>
            <span
              ref={introLine2Ref}
              className="block will-change-[transform,opacity,clip-path]"
            >
              Rediscover Yourself.
            </span>
          </h1>

          <p
            ref={introSubRef}
            className="mt-3 max-w-md text-xs leading-relaxed text-cream/85 will-change-[transform,opacity,clip-path] sm:text-sm md:mt-5 md:text-base"
          >
            Integrative Tele-Ayurveda, live guided yoga, and Prakriti wisdom.
          </p>

          <div
            ref={introCtaRef}
            className="mt-4 will-change-[transform,opacity,clip-path] md:mt-7"
          >
            {onCtaClick ? (
              <button
                type="button"
                onClick={onCtaClick}
                className="btn-primary px-5 py-2.5 text-sm shadow-soft md:px-7 md:py-3.5 md:text-base"
              >
                {ctaLabel || 'Explore Sessions & Fees'} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/book"
                className="btn-primary px-5 py-2.5 text-sm shadow-soft md:px-7 md:py-3.5 md:text-base"
              >
                {ctaLabel || 'Begin Your Journey'} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* LEFT EDGE 1px VERTICAL AMBER LINE + PULSING "SCROLL" LABEL */}
      {!prefersReduced && (
        <div
          ref={leftScrollRailRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-4 top-24 z-20 hidden flex-col items-center gap-3 will-change-[opacity] md:flex lg:left-7"
        >
          <span className="w-px flex-1 bg-amber/35" />
          <span
            className="animate-hero-scroll text-[10px] font-bold uppercase tracking-[0.26em] text-amber-light/85 will-change-[transform,opacity]"
            style={{ writingMode: 'vertical-rl' }}
          >
            Scroll
          </span>
          <span className="h-6 w-px bg-amber/35" />
        </div>
      )}

      {/* POSE EDITORIAL HUD (scroll 12% -> 92%) */}
      {!prefersReduced && (
        <div
          ref={poseHudRef}
          className="pointer-events-none absolute inset-0 z-20 will-change-[opacity]"
          style={{ opacity: 0 }}
        >
          {/* Desktop lower-left: 01 / 12 + Fraunces Sanskrit name + amber caps meaning */}
          {/* Mobile bottom: pose name & number (cleared above Skip pill) */}
          <div className="absolute bottom-14 left-5 right-5 md:bottom-11 md:left-10 md:right-auto md:max-w-[460px] lg:left-14 lg:max-w-[540px]">
            <div ref={poseMaskRef} className="will-change-[transform,opacity,clip-path]">
              <div className="font-accent text-xs font-light tracking-[0.18em] text-amber-light/80 md:text-base">
                {poseNumber} / 12
              </div>
              <h2 className="font-accent mt-0.5 break-normal text-[24px] font-light leading-[1.04] tracking-[-0.02em] text-cream [overflow-wrap:normal] md:mt-1 md:text-[clamp(2.2rem,3.4vw,3.35rem)]">
                {currentPose.name}
              </h2>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-amber md:mt-2 md:text-[11px]">
                {currentPose.meaning}
              </div>
            </div>
          </div>

          {/* Desktop benefit + animated SVG leader line on OPPOSITE side from the bold word */}
          <div
            className={`absolute top-[25%] hidden w-[42%] items-center md:flex ${
              isOddPose
                ? 'right-8 justify-end lg:right-14'
                : 'left-10 justify-start lg:left-14'
            }`}
          >
            {isOddPose ? (
              <>
                <svg
                  viewBox="0 0 140 40"
                  className="mr-3 h-8 w-24 shrink-0 lg:w-32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    ref={leaderLineRef}
                    d="M138 20 L42 20 L8 32"
                    stroke="#FFB547"
                    strokeOpacity="0.65"
                    strokeWidth="1"
                  />
                  <circle cx="8" cy="32" r="2.5" fill="#FFB547" opacity="0.85" />
                </svg>
                <div ref={benefitWrapRef} className="will-change-[transform,opacity]">
                  <p className="whitespace-nowrap text-xs leading-relaxed text-cream/85 lg:text-[13px]">
                    {currentPose.benefit}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div ref={benefitWrapRef} className="will-change-[transform,opacity]">
                  <p className="whitespace-nowrap text-xs leading-relaxed text-cream/85 lg:text-[13px]">
                    {currentPose.benefit}
                  </p>
                </div>
                <svg
                  viewBox="0 0 140 40"
                  className="ml-3 h-8 w-24 shrink-0 lg:w-32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    ref={leaderLineRef}
                    d="M2 20 L98 20 L132 32"
                    stroke="#FFB547"
                    strokeOpacity="0.65"
                    strokeWidth="1"
                  />
                  <circle cx="132" cy="32" r="2.5" fill="#FFB547" opacity="0.85" />
                </svg>
              </>
            )}
          </div>

          {/* Bottom slim progress bar with 12 tick marks (Desktop) */}
          <div className="absolute inset-x-0 bottom-4 hidden justify-center md:flex">
            <div className="relative w-[min(440px,54vw)]">
              <div className="relative h-px w-full bg-amber/20">
                <div
                  ref={progressFillRef}
                  className="h-full w-full origin-left bg-amber/80 will-change-transform"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                {POSE_STOPS.map((pose, idx) => {
                  const isActive = activePose === idx;
                  const isPast = idx < activePose;
                  return (
                    <span
                      key={pose.id}
                      className={`block w-px transition-[opacity,transform] duration-200 ${
                        isActive
                          ? 'h-3 bg-amber opacity-100'
                          : isPast
                            ? 'h-2 bg-amber opacity-65'
                            : 'h-2 bg-cream opacity-25'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* END STATEMENT (scroll 92% -> 100%, hard cut into marquee after 100%) */}
      {!prefersReduced && (
        <div
          ref={endStatementRef}
          className="pointer-events-none absolute inset-x-6 bottom-16 z-20 flex justify-center will-change-[transform,opacity] md:bottom-12"
          style={{ opacity: 0 }}
        >
          <p className="font-accent text-center text-2xl font-light tracking-[-0.01em] text-cream md:text-4xl">
            Breathe. <span className="italic text-amber">Move.</span> Heal.
          </p>
        </div>
      )}

      {/* ALWAYS-VISIBLE SKIP BUTTON (mobile & desktop) */}
      {onSkipClick && (
        <button
          type="button"
          onClick={onSkipClick}
          className="absolute bottom-3 right-3 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber/50 bg-night/85 px-3 py-1.5 text-[11px] font-bold text-cream shadow-card backdrop-blur-sm transition-colors hover:bg-amber hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-amber sm:bottom-4 sm:right-6 sm:px-3.5 sm:py-2 sm:text-xs"
        >
          {skipLabel || 'Skip to sessions & fees'}
          <span aria-hidden="true">↓</span>
        </button>
      )}

      {/* MINIMAL LOADER */}
      <div
        aria-hidden={firstFrameReady}
        className={`pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-night transition-opacity duration-500 will-change-[opacity] ${
          firstFrameReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="animate-hero-breathe h-8 w-8 rounded-full border border-amber/60 will-change-transform" />
      </div>
    </div>
  );
}
