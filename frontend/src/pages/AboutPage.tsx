import { ArrowRight, HeartPulse, Leaf, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  FadeUp,
  PageHeroBanner,
  PageTransition,
  ParallaxImage,
} from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';

export function AboutPage() {
  const { settings, practitioners } = useSite();

  const pillars = [
    {
      num: '01',
      icon: HeartPulse,
      title: 'Clinical Integrity First',
      desc: 'We separate educational self-assessments from medical diagnosis and encourage qualified clinical consultations for health conditions.',
    },
    {
      num: '02',
      icon: Leaf,
      title: 'Classical Roots, Modern Access',
      desc: 'Grounded in Samhita Siddhanta and classical Pranayama, delivered cleanly via Google Meet, digital case files, and structured follow-ups.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      title: 'Privacy & Consent Standards',
      desc: 'Health intake data is protected behind role-based access control, and WhatsApp/Email communication strictly honors user consent.',
    },
  ];

  return (
    <PageTransition>
      <PageHeroBanner
        kicker={`About ${settings.brand_name}`}
        title={
          <>
            Classical{' '}
            <span className="font-accent font-semibold italic text-turmeric">Ayurveda</span> &amp;
            Therapeutic Care
          </>
        }
        description={`${settings.brand_name} (${settings.brand_short_code}) unites clinical online Ayurveda, live Google Meet yoga, and scholarly education.`}
        actions={
          <>
            <Link to="/book" className="page-hero-btn-primary">
              Book Consultation <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link to="/contact" className="page-hero-btn-secondary">
              Contact Team
            </Link>
          </>
        }
      />

      {/* Pillars — Numbered Editorial List (No Card Grid) */}
      <section className="border-b border-ink/10 bg-cream pt-[clamp(40px,6vw,72px)] pb-14 text-ink lg:pb-24">
        <div className="section-container">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <FadeUp className="lg:col-span-7">
              <span className="kicker">Our Guiding Ethos</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
                Three Pillars of <span className="heading-accent">Integrative</span> Care
              </h2>
            </FadeUp>
            <div className="lg:col-span-5">
              <ParallaxImage
                src="/images/ayurvedic-herbs.jpg"
                alt="Authentic Ayurvedic botanicals and preparation"
                wrapperClassName="h-[220px] w-full rounded-[20px] border border-ink/10 shadow-soft sm:h-[280px]"
                overlayClassName="bg-gradient-to-t from-ink/35 via-ink/5 to-transparent"
                loading="eager"
              />
            </div>
          </div>

          <div className="mt-10 border-t border-ink/15">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <FadeUp key={pillar.title} delay={idx * 0.1}>
                  <div className="group grid gap-4 border-b border-ink/15 py-7 sm:py-9 lg:grid-cols-12 lg:items-center lg:gap-8">
                    <div className="flex items-center gap-4 lg:col-span-5">
                      <span className="font-display text-3xl font-extrabold text-ink/30 transition-colors duration-300 group-hover:text-ruby sm:text-5xl">
                        {pillar.num}
                      </span>
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[20px] bg-emerald-100 text-emerald">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-xl font-extrabold text-ink sm:text-2xl">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-base leading-relaxed text-ink-700 lg:col-span-7">
                      {pillar.desc}
                    </p>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* Faculty & Care Team — Alternating Split Rows (No Card Grid) */}
      <section className="bg-pearl py-14 text-ink lg:py-24">
        <div className="section-container">
          <FadeUp>
            <span className="kicker">Faculty &amp; Care Team</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              Practitioners &amp; <span className="heading-accent">Yoga</span> Mentors
            </h2>
            <p className="mt-3 max-w-2xl text-ink-700">
              All practitioner profiles, specializations, and verified credentials are managed directly from the Admin Portal.
            </p>
          </FadeUp>

          <div className="mt-12 divide-y divide-ink/15 border-y border-ink/15">
            {practitioners.map((p, idx) => {
              const imageFirst = idx % 2 === 0;
              return (
                <FadeUp key={p.id} delay={0.05}>
                  <article className="grid items-center gap-8 py-10 sm:py-12 lg:grid-cols-12 lg:gap-12">
                    <div
                      className={`lg:col-span-5 ${
                        imageFirst ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <ParallaxImage
                        src={p.image_url || '/images/ayurveda-consultation.jpg'}
                        alt={p.full_name}
                        wrapperClassName="h-[220px] w-full rounded-[20px] shadow-soft sm:h-[280px]"
                        imgClassName="object-[50%_20%]"
                      />
                    </div>

                    <div
                      className={`space-y-4 lg:col-span-7 ${
                        imageFirst ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <span className="kicker">{p.title_subtitle}</span>
                      <h3 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
                        {p.full_name}
                      </h3>
                      <p className="max-w-2xl leading-relaxed text-ink-700">{p.bio}</p>
                      <div className="border-t border-ink/10 pt-4 text-sm text-ink">
                        <strong className="font-bold text-emerald">Focus: </strong>
                        <span>{p.specialization}</span>
                      </div>
                    </div>
                  </article>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
