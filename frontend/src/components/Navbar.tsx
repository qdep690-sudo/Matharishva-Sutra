import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { BrandLogo } from './BrandLogo';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/ayurveda', label: 'Ayurveda' },
  { to: '/yoga', label: 'Live Yoga' },
  { to: '/prakriti', label: 'Prakriti' },
  { to: '/courses', label: 'Courses' },
  { to: '/workshops', label: 'Workshops' },
  { to: '/blog', label: 'Blog' },
];

export function Navbar() {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [navBeige, setNavBeige] = useState(pathname === '/');
  const shouldReduceMotion = useReducedMotion();

  const isHome = pathname === '/';

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;

    const updateNavState = () => {
      rafId = 0;

      if (isHome) {
        const lightSections = document.querySelectorAll<HTMLElement>('[data-nav="light"]');
        let underLightSection = false;
        for (const el of lightSections) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 40 && rect.bottom > 40) {
            underLightSection = true;
            break;
          }
        }
        setNavBeige(underLightSection);
      } else {
        setNavBeige(false);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateNavState);
      }
    };

    updateNavState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    document.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      document.removeEventListener('scroll', scheduleUpdate, true);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [pathname, isHome]);

  useEffect(() => {
    if (!open) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [open]);

  const darkHeaderText = isHome ? !navBeige : true;

  const headerClass =
    isHome && navBeige
      ? 'nav--beige border-b border-navy/15 bg-cream/[0.94] text-navy shadow-soft backdrop-blur-xl'
      : 'border-b border-amber/25 bg-navy text-cream shadow-soft';

  return (
    <>
      <header
        className={`no-print z-50 transition-[background-color,border-color,box-shadow,color] duration-300 ${
          isHome ? 'fixed inset-x-0 top-0' : 'sticky top-0'
        } ${headerClass}`}
      >
        <div className="section-container relative flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex min-h-[48px] shrink-0 items-center gap-3 focus:outline-none">
            <BrandLogo shortCode={settings.brand_short_code} />
            <div className="min-w-0">
              <div
                className={`font-brand whitespace-nowrap text-xl font-normal leading-tight tracking-normal transition-colors duration-300 sm:text-2xl ${
                  darkHeaderText ? 'text-ivory' : 'text-navy'
                }`}
              >
                {settings.brand_name}
              </div>
              <div
                className={`text-[12px] font-bold uppercase tracking-[0.12em] transition-colors duration-300 ${
                  darkHeaderText ? 'text-gold' : 'text-navy/75'
                }`}
              >
                Ayurveda · Yoga · Care
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex 2xl:gap-1" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex min-h-[44px] shrink-0 whitespace-nowrap items-center px-2.5 py-2 text-sm font-bold tracking-wide transition-colors duration-300 2xl:px-3 ${
                    darkHeaderText
                      ? isActive
                        ? 'text-gold'
                        : 'text-ivory/90 hover:text-ivory'
                      : isActive
                        ? 'text-navy'
                        : 'text-navy/80 hover:text-navy'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 400, damping: 32 }
                        }
                        className={`absolute inset-x-2 bottom-1 h-[3px] rounded-full ${
                          darkHeaderText ? 'bg-amber' : 'bg-terracotta'
                        }`}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/book"
              style={{
                background: 'linear-gradient(135deg, var(--amber-light), var(--amber), var(--amber-deep))',
              }}
              className="hidden min-h-[48px] shrink-0 whitespace-nowrap items-center justify-center rounded-[20px] px-5 py-2.5 text-sm font-bold tracking-wide text-night shadow-card transition-[box-shadow,transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105 sm:inline-flex"
            >
              Book / Consult
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`inline-flex h-12 w-12 items-center justify-center rounded-[20px] border transition-colors duration-300 xl:hidden ${
                darkHeaderText
                  ? 'border-gold/30 bg-night/60 text-ivory hover:border-gold hover:text-gold'
                  : 'border-navy/20 bg-white/80 text-navy hover:border-navy'
              }`}
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="mobile-nav-overlay"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="no-print fixed inset-0 z-[70] flex h-[100dvh] flex-col justify-between overflow-y-auto bg-night px-6 pb-8 pt-5 text-cream xl:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
              >
                <div>
                  <div className="flex h-16 items-center justify-between gap-4 border-b border-cream/15 pb-4">
                    <Link
                      to="/"
                      onClick={() => setOpen(false)}
                      className="flex min-h-[48px] items-center gap-3 focus:outline-none"
                    >
                      <BrandLogo shortCode={settings.brand_short_code} />
                      <div>
                        <div className="font-brand whitespace-nowrap text-2xl font-normal leading-tight tracking-normal text-cream">
                          {settings.brand_name}
                        </div>
                        <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-saffron">
                          Ayurveda · Yoga · Care
                        </div>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-[20px] border border-cream/25 bg-ink-900 text-cream transition-colors hover:border-saffron hover:text-saffron"
                      aria-label="Close menu"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile navigation links">
                    {navLinks.map((link, idx) => (
                      <motion.div
                        key={link.to}
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
                        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                        transition={{
                          duration: 0.32,
                          delay: shouldReduceMotion ? 0 : 0.04 + idx * 0.045,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <NavLink
                          to={link.to}
                          end={link.to === '/'}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `flex min-h-[52px] items-center justify-between rounded-[20px] px-4 py-2.5 font-display text-2xl font-extrabold tracking-tight transition-colors ${
                              isActive
                                ? 'bg-ink-900 text-saffron'
                                : 'text-cream hover:bg-ink-900/60 hover:text-saffron'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span>{link.label}</span>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="h-2.5 w-2.5 rounded-full bg-saffron"
                                />
                              )}
                            </>
                          )}
                        </NavLink>
                      </motion.div>
                    ))}
                  </nav>
                </div>

                <motion.div
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.32,
                    delay: shouldReduceMotion ? 0 : 0.38,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-8 border-t border-cream/15 pt-6"
                >
                  <Link
                    to="/book"
                    onClick={() => setOpen(false)}
                    className="btn-primary w-full py-4 text-base"
                  >
                    Book / Consult
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
