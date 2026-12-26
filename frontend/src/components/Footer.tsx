import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { settings } = useSite();

  return (
    <footer className="no-print relative bg-night text-ivory">
      <div
        aria-hidden="true"
        className="h-px w-full"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--amber), var(--amber-light), var(--amber), transparent)',
        }}
      />
      <div className="section-container pb-6 pt-12">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4 lg:gap-10">
          <div className="col-span-2 space-y-3 lg:col-span-1">
            <div className="flex items-center gap-3">
              <BrandLogo shortCode={settings.brand_short_code} />
              <div>
                <div className="font-brand text-2xl font-normal leading-tight tracking-normal text-ivory">
                  {settings.brand_name}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-turmeric">
                  {settings.brand_short_code} Digital Healthcare &amp; Yoga
                </div>
              </div>
            </div>
            <p className="max-w-xs text-[14px] leading-snug text-ivory/80">
              Integrative Ayurveda, Live Yoga &amp; Holistic Wellness for clinical care and guided daily practice.
            </p>
          </div>

          <div className="col-span-1">
            <h3 className="font-display text-[15px] font-extrabold text-ivory">Explore</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-ivory/70">
              <li><Link to="/" className="inline-block transition-colors hover:text-gold">Home</Link></li>
              <li><Link to="/about" className="inline-block transition-colors hover:text-gold">About</Link></li>
              <li><Link to="/ayurveda" className="inline-block transition-colors hover:text-gold">Ayurveda</Link></li>
              <li><Link to="/yoga" className="inline-block transition-colors hover:text-gold">Live Yoga</Link></li>
              <li><Link to="/blog" className="inline-block transition-colors hover:text-gold">Blog</Link></li>
            </ul>
          </div>

          <div className="col-span-1">
            <h3 className="font-display text-[15px] font-extrabold text-ivory">Programs &amp; Care</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-ivory/70">
              <li><Link to="/prakriti" className="inline-block transition-colors hover:text-gold">Prakriti</Link></li>
              <li><Link to="/courses" className="inline-block transition-colors hover:text-gold">Courses</Link></li>
              <li><Link to="/workshops" className="inline-block transition-colors hover:text-gold">Workshops</Link></li>
              <li><Link to="/contact" className="inline-block transition-colors hover:text-gold">Contact</Link></li>
              <li><Link to="/book" className="inline-block font-bold text-gold transition-colors hover:text-gold-light">Book / Consult</Link></li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h3 className="font-display text-[15px] font-extrabold text-ivory">Contact &amp; Hours</h3>
            <ul className="mt-3 space-y-2 text-[14px] text-ivory/85">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
                <span className="break-all">{settings.support_email}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
                <span>{settings.support_phone}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
                <span>{settings.clinic_address}</span>
              </li>
              <li className="text-[13px] text-ivory/70">{settings.consultation_hours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-ivory/15 py-4 pb-16 text-center text-[13px] leading-relaxed text-ivory/75 sm:pb-4">
          <p>© {new Date().getFullYear()} {settings.brand_name}. All rights reserved.</p>
          <p className="mt-1">
            Made by{' '}
            <a
              href="https://linqway.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-turmeric transition-colors hover:underline"
            >
              Linqway Techniks Pvt. Ltd
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
