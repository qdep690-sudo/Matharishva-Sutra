import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);

const NAV_SECTIONS = [
  { id: 'hero-section', label: 'Hero' },
  { id: 'ayurveda-section', label: 'Ayurveda' },
  { id: 'live-yoga-section', label: 'Live Yoga' },
  { id: 'prakriti-section', label: 'Prakriti' },
  { id: 'courses-section', label: 'Courses' },
  { id: 'workshops-section', label: 'Workshops' },
] as const;

export function DarkSectionTopArch({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-0 -mt-[40px] h-[40px] w-full overflow-hidden leading-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <path
          d="M0,40 C360,0 1080,0 1440,40 L1440,40 L0,40 Z"
          fill="#0C1830"
        />
      </svg>
    </div>
  );
}

export function HomeFlowEffects() {
  const [activeId, setActiveId] = useState<string>('hero-section');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    const refreshTriggers = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('load', refreshTriggers);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refreshTriggers).catch(() => {});
    }
    const postPinRefreshTimer = window.setTimeout(refreshTriggers, 500);

    // Safety net: ensure no visible section content remains stuck at opacity: 0
    const safetyTimer = window.setTimeout(() => {
      const sectionIds = [
        'marquee-strip',
        'ayurveda-section',
        'live-yoga-section',
        'prakriti-section',
        'courses-section',
        'workshops-section',
        'final-cta-section',
      ];
      sectionIds.forEach((id) => {
        const sec = document.getElementById(id);
        if (!sec) return;
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          sec.querySelectorAll<HTMLElement>('*').forEach((child) => {
            if (getComputedStyle(child).opacity === '0') {
              child.style.opacity = '1';
              child.style.transform = 'none';
            }
          });
        }
      });
    }, 2000);

    const ctx = gsap.context(() => {
      // 1. Track active section for Side Dot Nav
      NAV_SECTIONS.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveId(sec.id),
          onEnterBack: () => setActiveId(sec.id),
        });
      });

      if (prefersReduced) return;

      // 2. Parallax for 6 floating leaf/herb SVGs (desktop only)
      if (isDesktop) {
        const leaves = gsap.utils.toArray<HTMLElement>('.home-parallax-leaf');
        leaves.forEach((leaf) => {
          const speed = Number(leaf.dataset.speed || '40');
          gsap.fromTo(
            leaf,
            { y: -speed },
            {
              y: speed,
              ease: 'none',
              scrollTrigger: {
                trigger: leaf.parentElement || leaf,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      }

      // 3. Safe heading entrances (visible by default; immediateRender: false, once: true)
      const headings = gsap.utils.toArray<HTMLElement>(
        '#ayurveda-section h2, #live-yoga-section h2, #prakriti-section h2, #workshops-section h2'
      );
      headings.forEach((h2) => {
        gsap.from(h2, {
          opacity: 0,
          y: isDesktop ? 24 : 0,
          duration: 0.6,
          ease: 'power3.out',
          immediateRender: false,
          scrollTrigger: {
            trigger: h2,
            start: 'top 88%',
            toggleActions: 'play none none none',
            once: true,
          },
        });
      });
    });

    return () => {
      window.removeEventListener('load', refreshTriggers);
      window.clearTimeout(postPinRefreshTimer);
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <nav
      aria-label="Home sections"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex"
    >
      {NAV_SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => scrollToSection(sec.id)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex items-center gap-2.5 py-0.5 focus:outline-none"
          >
            <span className="pointer-events-none rounded-full bg-forest/90 px-2.5 py-1 text-[11px] font-bold text-ivory opacity-0 shadow-card backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
              {sec.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'h-3.5 w-3.5 bg-turmeric ring-4 ring-turmeric/30'
                  : 'h-2.5 w-2.5 bg-turmeric/50 group-hover:scale-125 group-hover:bg-turmeric'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
