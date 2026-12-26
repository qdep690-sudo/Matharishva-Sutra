import React, { createContext, useContext, useEffect, useState } from 'react';
import { FALLBACK_PRACTITIONERS, FALLBACK_SERVICES } from '../data/seedFallback';
import { apiRequest } from '../lib/api';
import { Practitioner, ServiceItem, SiteSettings } from '../types';

interface SiteContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  practitioners: Practitioner[];
  razorpayKeyId: string | null;
  razorpayConfigured: boolean;
  loading: boolean;
  refreshPublicData: () => Promise<void>;
}

const defaultSettings: SiteSettings = {
  brand_name: import.meta.env.VITE_BRAND_NAME || 'Matharishva Sutra',
  brand_short_code: 'AHL',
  tagline: 'Integrative Ayurveda, Live Yoga & Holistic Healthcare',
  support_email: 'care@yourdomain.com',
  support_phone: '+91 98000 00000',
  clinic_address: 'Online Consultations & Partner Wellness Centres, India',
  consultation_hours: 'Mon - Sat · 7:00 AM to 8:00 PM IST',
  medical_disclaimer:
    'Educational wellness tools such as the Prakriti self-assessment do not constitute a medical diagnosis. Please consult a qualified Ayurveda physician for clinical evaluation.',
};

const SiteContext = createContext<SiteContextValue>({
  settings: defaultSettings,
  services: FALLBACK_SERVICES,
  practitioners: FALLBACK_PRACTITIONERS,
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || null,
  razorpayConfigured: false,
  loading: false,
  refreshPublicData: async () => {},
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [practitioners, setPractitioners] = useState<Practitioner[]>(FALLBACK_PRACTITIONERS);
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(
    import.meta.env.VITE_RAZORPAY_KEY_ID || null
  );
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  const refreshPublicData = async () => {
    try {
      const [cfgRes, svcRes, pracRes] = await Promise.all([
        apiRequest<{
          settings: SiteSettings;
          payments: { razorpayKeyId: string | null; configured: boolean };
        }>('/public/config'),
        apiRequest<{ services: ServiceItem[] }>('/public/services'),
        apiRequest<{ practitioners: Practitioner[] }>('/public/practitioners'),
      ]);

      if (cfgRes.settings) setSettings(cfgRes.settings);
      if (cfgRes.payments) {
        setRazorpayKeyId(cfgRes.payments.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID || null);
        setRazorpayConfigured(cfgRes.payments.configured);
      }
      if (svcRes.services && svcRes.services.length > 0) {
        setServices(svcRes.services);
      }
      if (pracRes.practitioners && pracRes.practitioners.length > 0) {
        setPractitioners(pracRes.practitioners);
      }
    } catch {
      // Keeps fallback catalog active so public pages never appear empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshPublicData();
  }, []);

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        practitioners,
        razorpayKeyId,
        razorpayConfigured,
        loading,
        refreshPublicData,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
