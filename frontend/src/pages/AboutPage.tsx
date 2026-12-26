import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  FadeUp,
  PageHeroBanner,
  PageTransition,
  ParallaxImage,
} from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';

const MISSION_POINTS = [
  {
    num: '01',
    text: 'To tailor the principles of Ayurveda and Yoga into the modern world,',
  },
  {
    num: '02',
    text: 'To personalize their implementation to suit the needs of our users,',
  },
  {
    num: '03',
    text: 'To help the community adapt the Ayurveda lifestyle without having a need to compromise on their personal preferences and needs,',
  },
  {
    num: '04',
    text: 'To get into the root cause of disturbances, address them meticulously and provide necessary solutions.',
  },
];

export function AboutPage() {
  const { settings, practitioners } = useSite();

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

      {/* 1. WHAT WE ARE */}
      <section className="border-b border-ink/10 bg-ivory py-[clamp(48px,7vw,88px)] text-ink">
        <div className="section-container max-w-4xl">
          <FadeUp>
            <span className="kicker">Who We Are</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              What We <span className="heading-accent">Are?</span>
            </h2>

            <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-700 sm:text-[17px]">
              <p>
                Matharishwa Ayur Holistic Legacy is an <em>Ayurveda</em> and <em>Yoga</em> organisation that intends to carry the divine and timeless legacy of the traditional knowledge of <em>Ayurveda</em> and the <em>Yogic</em> sciences into modern daily life.
              </p>

              <p>
                We believe that, <em>Ayurveda</em> - the science of life, though has its identity as an <em>Upaveda</em> of the <em>Atharvaveda</em>, dating back to 5000 years ago, its principles are boundless, time-tested and have the amazing ability to weave themselves into the fabric of the modern life, irrespective of the geography, demography and the diverse customs and religions. We emphasize on the core purpose of <em>Ayurveda</em>, as quoted by <em>Acharya Charaka</em> -
              </p>

              <blockquote className="my-7 rounded-r-[20px] border-l-4 border-turmeric bg-sand/55 px-6 py-5 shadow-sm">
                <p
                  lang="sa"
                  className="font-devanagari text-xl font-bold leading-relaxed text-forest sm:text-2xl"
                >
                  स्वस्थस्य स्वास्थ्यरक्षणम् आतुरस्य विकारप्रशमनं च |
                </p>
                <p className="mt-2 font-accent text-sm italic leading-relaxed text-forest/85 sm:text-base">
                  Svasthasya svāsthya-rakṣaṇam āturasya vikāra-praśamanaṃ ca
                </p>
              </blockquote>

              <p>
                Meaning, the purpose of <em>Ayurveda</em> is to protect the wellness of a healthy individual (<em>swastha</em>) by preventing illness through lifestyle practices and alleviate the abnormalities in the diseased (<em>atura</em>) through the right diagnosis (<em>pariksha</em>), prognosis (<em>Sadhya-asadhyata</em>) and treatment modalities (<em>chikitsa</em>). Hence, this covers both the preventive aspect as well as the curative motive of <em>Ayurveda</em>.
              </p>

              <p>
                While <em>Ayurveda</em> and <em>Yoga</em> go hand in hand towards preserving the wellness, studies have also proved their integration and efficacy in disease conditions, when approached skilfully. Therefore, we, at Matharishwa Ayur Holistic Legacy work to provide the wellness and therapeutic healthcare services to different sections of the society.
              </p>

              <p>
                We want to convey that, <em>Ayurveda</em> isn’t just another system of medicine nor is it an irrelevant piece of treasure from the <em>Vedas</em> and <em>Yoga</em> isn’t just another form of exercise to the body. Instead, they are 2 efficacious, diligently presented sciences whose principles and practices, when pursued as a way of life, can lead to a healthier, wholesome and peaceful living.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* 2. OUR NAME */}
      <section className="border-b border-ink/10 bg-pearl py-[clamp(48px,7vw,88px)] text-ink">
        <div className="section-container">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <FadeUp className="lg:col-span-7">
              <span className="kicker">Our Identity</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
                Our <span className="heading-accent">Name</span>
              </h2>

              <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-700 sm:text-[17px]">
                <p>
                  Our organization is registered as <strong className="font-bold text-ink">Matharishwa Ayur Holistic Legacy</strong> and referred shortly as <strong className="font-bold text-ink">Matharishwa Sutra</strong>.
                </p>

                <p>
                  The word <strong className="font-bold text-ink underline decoration-turmeric decoration-2 underline-offset-4">Matharishwa</strong> has its roots in the <em>Rigveda</em> and the <em>Atharvaveda</em>, referring to the <em>Vayu</em>, the God of air who keeps the life going and also to <em>Agni</em>, the divine messenger to bring the sacred fire from the heaven to the humanity. While our existence is directly dependent on the breath (<em>Prana vayu</em>), <em>Acharya Charaka</em> says:
                </p>

                <blockquote className="my-6 rounded-r-[20px] border-l-4 border-turmeric bg-white px-6 py-5 shadow-card">
                  <p
                    lang="sa"
                    className="font-devanagari whitespace-pre-line text-lg font-semibold leading-loose text-forest sm:text-xl"
                  >
                    {'शान्तेऽग्नौ म्रियते युक्ते चिरं जीवत्यनामयः।\nरोगी स्याद्विकृते मूलमग्निस्तस्मान्निरुच्यते॥'}
                  </p>
                </blockquote>

                <p>
                  This broadly means, a disturbed <em>agni</em> (<em>Jatharagni</em> - digestive fire) in the body, is the root cause of diseases, while a balanced one is responsible for vitality.
                </p>

                <p>
                  While <strong className="font-bold text-ink underline decoration-turmeric decoration-2 underline-offset-4">Ayur</strong>, refers to Life and Lifestyle, <strong className="font-bold text-ink underline decoration-turmeric decoration-2 underline-offset-4">Holistic</strong> refers to our all-inclusive, integrated approach for better effectiveness.
                </p>

                <p>
                  We are committed to carry with pride the treasured <strong className="font-bold text-ink underline decoration-turmeric decoration-2 underline-offset-4">Legacy</strong> of our Ancient Indian Traditional System of Healthcare through services in the form of treatments, wellness guidance, yogic practices, public awareness programs, courses and broadcasting customized knowledge to the community.
                </p>
              </div>
            </FadeUp>

            {/* Diagrams placed beside the Prana vayu & Agni text (uncropped, object-contain) */}
            <FadeUp delay={0.08} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <figure className="overflow-hidden rounded-[20px] border border-ink/10 bg-white p-3 shadow-card">
                <img
                  src="/images/pranavayu-diagram.jpg"
                  alt="Pranavayu diagram illustrating its three regions: head (murdha), throat (kantha), and chest (urah)"
                  className="mx-auto h-auto w-full object-contain"
                />
              </figure>
              <figure className="overflow-hidden rounded-[20px] border border-ink/10 bg-white p-3 shadow-card">
                <img
                  src="/images/thirteen-agnis-diagram.jpg"
                  alt="Trayodasha Agnayah (thirteen Agnis) diagram showing centre jatharagni, inner ring five bhutagni, and outer ring seven dhatvagni"
                  className="mx-auto h-auto w-full object-contain"
                />
              </figure>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* 3. OUR MISSION — 4 Cards */}
      <section className="border-b border-ink/10 bg-ivory py-[clamp(48px,7vw,88px)] text-ink">
        <div className="section-container">
          <FadeUp>
            <span className="kicker">Purpose in Action</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              Our <span className="heading-accent">Mission</span>
            </h2>
          </FadeUp>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MISSION_POINTS.map((item, idx) => (
              <FadeUp key={item.num} delay={idx * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-[20px] border border-ink/15 bg-white p-6 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-amber hover:shadow-soft">
                  <span className="font-display text-3xl font-extrabold leading-none text-ruby">
                    {item.num}
                  </span>
                  <p className="mt-4 text-sm leading-relaxed text-ink-700 sm:text-base">
                    {item.text}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUR VISION + 5. CLOSING KANNADA VERSE */}
      <section className="dark-section-bg py-[clamp(52px,7vw,92px)] text-cream">
        <div className="section-container max-w-4xl">
          <FadeUp>
            <span className="inline-block text-[12px] font-bold uppercase tracking-[0.12em] text-turmeric sm:text-[13px]">
              Looking Ahead
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ivory sm:text-5xl">
              Our <span className="font-accent font-semibold italic text-turmeric">Vision</span>
            </h2>

            <div className="mt-6 space-y-5 text-base leading-relaxed text-ivory/85 sm:text-[17px]">
              <p>
                To carry forward the Indian heritage of Healthcare and life sciences, through persistent execution of the classical Ayurveda and Yogic sciences. While we work on adapting to the diverse global expectations, evolving technologies and ongoing researches, we remain firmly rooted in classical knowledge, skills and ethical practice.
              </p>

              <p>
                We firmly believe and aim at providing the genuine and legit healthcare services to the suffering subjects, disseminate knowledge among the society, share the expertise with associates and inspire the community to move towards a healthier, mindful Ayurveda and Yoga way.
              </p>
            </div>
          </FadeUp>

          {/* 5. Closing Kannada Verse, English Meaning & Attribution */}
          <FadeUp delay={0.1}>
            <blockquote className="mt-10 rounded-[24px] border border-turmeric/40 bg-night/70 p-6 shadow-soft backdrop-blur-sm sm:p-9">
              <p
                lang="kn"
                className="font-kannada whitespace-pre-line text-lg font-semibold leading-loose text-amber-light sm:text-2xl"
              >
                {'ಹೊಸ ಚಿಗುರು ಹಳೆ ಬೇರು ಕೂಡಿರಲು ಮರಸೊಬಗು ।\nಹೊಸಯುಕ್ತಿ ಹಳೆತತ್ತ್ವದೊಡಗೂಡೆ ಧರ್ಮ ॥\nಋಷಿವಾಕ್ಯದೊಡನೆ ವಿಜ್ಞಾನ ಕಲೆ ಮೇಳವಿಸೆ ।\nಜಸವು ಜನಜೀವನಕೆ – ಮಂಕುತಿಮ್ಮ ॥'}
              </p>

              <div className="my-6 h-px w-24 bg-turmeric/50" />

              <div className="space-y-2 text-sm leading-relaxed text-cream/90 sm:text-base">
                <p>A tree is beautiful when new shoots and old strong roots are together;</p>
                <p>
                  Dharma – the righteousness of civilisation flourishes when new reasoning joins hands with old truths.
                </p>
                <p>
                  When modern science and artistic skills blend with the words of the Sages,
                  <br />
                  human life attains glory and peace, Mankutimma.{' '}
                  <span className="font-semibold text-turmeric">– D.V.Gundappa</span>
                </p>
              </div>
            </blockquote>
          </FadeUp>
        </div>
      </section>

      {/* Existing: Faculty & Care Team — Alternating Split Rows (Kept as approved) */}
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
