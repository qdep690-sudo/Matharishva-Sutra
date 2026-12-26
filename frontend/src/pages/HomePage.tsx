import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useRef, useState } from 'react';
import { AyurvedaConsultationsSection } from '../components/AyurvedaConsultationsSection';
import { CoursesHorizontalSection } from '../components/CoursesHorizontalSection';
import { FinalCtaSection } from '../components/FinalCtaSection';
import { DarkSectionTopArch, HomeFlowEffects } from '../components/HomeFlowEffects';
import { LiveYogaTwistSection } from '../components/LiveYogaTwistSection';
import { PrakritiAccordionSection } from '../components/PrakritiAccordionSection';
import { TridoshaYogiHero } from '../components/TridoshaYogiHero';
import { UpcomingWorkshopsSection } from '../components/UpcomingWorkshopsSection';
import { useSite } from '../context/SiteContext';
import { FALLBACK_EVENTS } from '../data/seedFallback';
import { apiRequest } from '../lib/api';
import { EventItem } from '../types';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { settings, services } = useSite();
  const heroTriggerRef = useRef<HTMLElement>(null);
  const [events, setEvents] = useState<EventItem[]>(FALLBACK_EVENTS);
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

  useEffect(() => {
    apiRequest<{ events: EventItem[] }>('/public/events')
      .then((res) => {
        if (res.events && res.events.length > 0) setEvents(res.events);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoad);
    const timer = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 200);

    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(timer);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  const ayurvedaServices = services.filter((s) => s.category === 'ayurveda');
  const yogaServices = services.filter((s) => s.category === 'yoga');
  const courseServices = services.filter((s) => s.category === 'course').slice(0, 3);
  const marqueeWords = ['Ayurveda', 'Yoga', 'Prakriti', 'Healing'];

  return (
    <div className="bg-cream text-ink overflow-x-clip">
      <HomeFlowEffects />

      {/* 1. HERO: Interactive Tridosha Meditating Yogi */}
      <section
        id="hero-section"
        ref={heroTriggerRef}
        className={`relative z-10 w-full ${prefersReduced ? 'min-h-[100svh]' : 'h-[360svh] md:h-[420vh]'}`}
        aria-label="The Tridosha Journey interactive meditating yogi"
      >
        <TridoshaYogiHero triggerRef={heroTriggerRef} />
      </section>

      {/* 2. SLIM MARQUEE STRIP */}
      <section
        id="marquee-strip"
        aria-label="Core disciplines"
        style={{
          background: 'linear-gradient(135deg, var(--amber-light), var(--amber), var(--amber-deep))',
        }}
        className="relative z-20 flex h-[72px] w-full items-center overflow-hidden text-night select-none"
      >
        <div className="animate-marquee flex w-max items-center will-change-transform">
          {[0, 1, 2, 3].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
              {marqueeWords.map((word, idx) => {
                const isOutlined = idx % 2 === 1;
                return (
                  <span key={`${dup}-${word}`} className="flex items-center gap-6 sm:gap-8">
                    <span
                      className="font-display text-2xl font-extrabold uppercase tracking-[0.06em] sm:text-3xl"
                      style={
                        isOutlined
                          ? { color: 'transparent', WebkitTextStroke: '1.5px #0C1830' }
                          : undefined
                      }
                    >
                      {word}
                    </span>
                    <span aria-hidden="true" className="text-lg font-extrabold text-night">
                      ·
                    </span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* 3. AYURVEDA CARE ("Your Healing Path") + 2 Floating Parallax Botanicals */}
      <div className="relative overflow-x-clip">
        <svg
          aria-hidden="true"
          data-speed="35"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute left-4 top-24 z-30 hidden h-28 w-20 text-forest/[0.08] lg:block"
        >
          <path
            d="M40 112 C40 68, 12 48, 16 14 C48 22, 66 54, 40 112 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          aria-hidden="true"
          data-speed="55"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute bottom-20 right-6 z-30 hidden h-32 w-24 text-forest-2/[0.09] lg:block"
        >
          <path
            d="M40 110 C40 70, 68 48, 62 12 C32 24, 18 58, 40 110 Z"
            fill="currentColor"
          />
        </svg>
        <AyurvedaConsultationsSection
          brandShortCode={settings.brand_short_code}
          ayurvedaServices={ayurvedaServices}
        />
      </div>

      {/* 4. LIVE YOGA SESSIONS (with 60px top arch overlap) */}
      <DarkSectionTopArch />
      <LiveYogaTwistSection
        yogaServices={yogaServices}
        totalYogaCount={yogaServices.length}
      />

      {/* 5. PRAKRITI — VATA, PITTA & KAPHA + 2 Floating Parallax Botanicals */}
      <div className="relative overflow-x-clip">
        <svg
          aria-hidden="true"
          data-speed="45"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute left-6 top-16 z-30 hidden h-28 w-20 text-forest/[0.08] lg:block"
        >
          <path
            d="M40 112 C40 68, 12 48, 16 14 C48 22, 66 54, 40 112 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          aria-hidden="true"
          data-speed="65"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute bottom-16 right-8 z-30 hidden h-28 w-20 text-clay/[0.1] lg:block"
        >
          <path
            d="M40 110 C20 82, 22 44, 40 10 C58 44, 60 82, 40 110 Z"
            fill="currentColor"
          />
        </svg>
        <PrakritiAccordionSection />
      </div>

      {/* 6. COURSES & CLINICAL EDUCATION */}
      <CoursesHorizontalSection
        courseServices={courseServices}
        totalCourseCount={services.filter((s) => s.category === 'course').length}
      />

      {/* 7. UPCOMING WORKSHOPS TIMELINE + 2 Floating Parallax Botanicals */}
      <div className="relative overflow-x-clip">
        <svg
          aria-hidden="true"
          data-speed="40"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute left-6 top-20 z-30 hidden h-24 w-18 text-forest/[0.08] lg:block"
        >
          <path
            d="M40 112 C40 68, 12 48, 16 14 C48 22, 66 54, 40 112 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          aria-hidden="true"
          data-speed="60"
          viewBox="0 0 80 120"
          className="home-parallax-leaf pointer-events-none absolute bottom-24 right-8 z-30 hidden h-28 w-20 text-forest-2/[0.09] lg:block"
        >
          <path
            d="M40 110 C40 70, 68 48, 62 12 C32 24, 18 58, 40 110 Z"
            fill="currentColor"
          />
        </svg>
        <UpcomingWorkshopsSection events={events} />
      </div>

      {/* 8. FINAL CALL-TO-ACTION (with 60px top arch overlap) */}
      <DarkSectionTopArch />
      <FinalCtaSection />
    </div>
  );
}
