import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import {
  FadeUp,
  PageHeroBanner,
  PageTransition,
  ParallaxImage,
} from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';

export function ContactPage() {
  const { settings } = useSite();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interestedIn, setInterestedIn] = useState('Ayurveda consultation');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/public/contact', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone, interestedIn, message }),
      });
      setSuccess(res.message);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <PageHeroBanner
        kicker="Reach Our Care Desk"
        title={
          <>
            Contact <span className="font-accent font-semibold italic text-turmeric">Us</span>
          </>
        }
        description="Have questions about Ayurveda consultations, Therapeutic Yoga screening, or courses? Write to our team below."
      />

      {/* Split Layout: Left Contact Directory + Studio Photo, Right Editorial Form (No Card Grid) */}
      <section className="bg-cream pt-[clamp(40px,6vw,72px)] pb-14 text-ink lg:pb-24">
        <div className="section-container grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-8 lg:col-span-5">
            <FadeUp>
              <ParallaxImage
                src="/images/pranayama-meditation.jpg"
                alt="Calm meditation and breathwork studio"
                wrapperClassName="h-[220px] w-full rounded-[20px] shadow-soft sm:h-[280px]"
                imgClassName="object-[50%_22%]"
              />

              <div className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
                {[
                  { icon: Mail, label: 'Support Email', value: settings.support_email },
                  { icon: Phone, label: 'Phone / WhatsApp Desk', value: settings.support_phone },
                  { icon: MapPin, label: 'Practice Network', value: settings.clinic_address },
                  { icon: Clock, label: 'Consultation Hours', value: settings.consultation_hours },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-4 py-4">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink-600">
                          {item.label}
                        </div>
                        <div className="mt-0.5 break-words text-sm font-semibold text-ink sm:text-base">
                          {item.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </FadeUp>
          </div>

          <div className="lg:col-span-7">
            <FadeUp delay={0.08}>
              <div className="border-t-2 border-ink pt-8 lg:border-t-0 lg:border-l lg:border-ink/15 lg:pl-12 lg:pt-0">
                <span className="kicker">Direct Care Desk</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                  Send an <span className="heading-accent">Enquiry</span>
                </h2>

                {success && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-[20px] border border-emerald/30 bg-emerald-50 p-4 text-sm text-ink">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
                    <span>{success}</span>
                  </div>
                )}

                {error && (
                  <div className="mt-5 rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Optional"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink">
                        Interested In *
                      </label>
                      <select
                        value={interestedIn}
                        onChange={(e) => setInterestedIn(e.target.value)}
                        className="input-field"
                      >
                        <option value="Ayurveda consultation">Ayurveda consultation</option>
                        <option value="Live Yoga sessions">Live Yoga sessions</option>
                        <option value="Courses & BAMS tracks">Courses &amp; BAMS tracks</option>
                        <option value="Corporate Yoga">Corporate Yoga</option>
                        <option value="Something else">Something else</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-ink">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can our team assist you?"
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </form>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
