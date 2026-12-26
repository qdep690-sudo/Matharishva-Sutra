import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileHeart,
  Printer,
  RefreshCw,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import {
  EditorialImage,
  PageHeroBanner,
  PageTransition,
} from '../components/MotionPrimitives';
import { useSite } from '../context/SiteContext';
import { isEnquiryCourse } from '../data/nonMedicalCourseMeta';
import { apiRequest, ApiError } from '../lib/api';
import { AvailabilitySlot, BookingReceipt, ServiceCategory } from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: Record<string, unknown>) => void) => void;
    };
  }
}

export function BookingPage() {
  const { settings, services, razorpayKeyId, razorpayConfigured } = useSite();
  const [searchParams] = useSearchParams();

  const initialCategory = (['ayurveda', 'yoga', 'course'].includes(
    searchParams.get('category') || ''
  )
    ? searchParams.get('category')
    : 'ayurveda') as ServiceCategory;
  const initialServiceParam = searchParams.get('service') || '';
  const prakritiFromQuiz = searchParams.get('prakriti') || '';
  const receiptParam = searchParams.get('receipt') || '';

  const [category, setCategory] = useState<ServiceCategory>(initialCategory);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [preferredStartDate, setPreferredStartDate] = useState<string>('');

  // Simple Registration (No OTP)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  // Dynamic Conditional Case File / Intake Fields
  const [isFirstTimePrakriti, setIsFirstTimePrakriti] = useState(Boolean(prakritiFromQuiz));
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [healthConcerns, setHealthConcerns] = useState('');
  const [medications, setMedications] = useState('');
  const [prakritiNote, setPrakritiNote] = useState(prakritiFromQuiz);
  const [guardianName, setGuardianName] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [groupSize, setGroupSize] = useState('');

  const [communicationConsent, setCommunicationConsent] = useState(true);
  const [followUpEligibility, setFollowUpEligibility] = useState<{
    checking: boolean;
    eligible: boolean;
    amountInr: number;
    reason?: 'within_one_month' | 'expired' | 'not_found';
    firstConsultationDate?: string;
    freeUntilDate?: string;
    checkedOnce?: boolean;
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentWarning, setPaymentWarning] = useState('');
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);

  // Sync URL preselection when navigating from any Consult Now / Join Session / Enrol Now button
  const enquiryTargetCourse = useMemo(() => {
    if (!initialServiceParam) return null;
    const match = services.find(
      (s) => s.slug === initialServiceParam || s.id === initialServiceParam
    );
    return match && isEnquiryCourse(match) ? match : null;
  }, [services, initialServiceParam]);

  const categoryServices = useMemo(
    () =>
      services.filter(
        (s) => s.category === category && !(s.category === 'course' && isEnquiryCourse(s))
      ),
    [services, category]
  );

  useEffect(() => {
    if (receiptParam) {
      apiRequest<{ receipt: BookingReceipt }>(`/bookings/${encodeURIComponent(receiptParam)}/receipt`)
        .then((res) => setReceipt(res.receipt))
        .catch(() => {});
    }
  }, [receiptParam]);

  useEffect(() => {
    if (services.length === 0) return;

    if (initialServiceParam) {
      const match = services.find(
        (s) => s.slug === initialServiceParam || s.id === initialServiceParam
      );
      if (match) {
        setCategory(match.category);
        if (!isEnquiryCourse(match)) {
          setSelectedServiceId(match.id);
        }
        return;
      }
    }

    const firstInCat = services.find(
      (s) => s.category === category && !(s.category === 'course' && isEnquiryCourse(s))
    );
    if (firstInCat) {
      setSelectedServiceId((prev) =>
        categoryServices.some((c) => c.id === prev) ? prev : firstInCat.id
      );
    }
  }, [services, initialServiceParam, category, categoryServices]);

  const activeService = useMemo(
    () => categoryServices.find((s) => s.id === selectedServiceId) || categoryServices[0] || null,
    [categoryServices, selectedServiceId]
  );

  const isFollowUpSelected = activeService?.slug === 'follow-up-ayurveda-consultation';
  const isAyurvedaConsultation =
    activeService?.slug === 'initial-ayurveda-consultation' ||
    activeService?.slug === 'follow-up-ayurveda-consultation';

  const effectiveFeeInr = useMemo(() => {
    if (!activeService) return 0;
    if (isFollowUpSelected && followUpEligibility?.eligible) return 0;
    return activeService.fee_inr;
  }, [activeService, isFollowUpSelected, followUpEligibility]);

  // Live server-side check for free follow-up eligibility when user enters email or phone
  useEffect(() => {
    if (!isFollowUpSelected) {
      setFollowUpEligibility(null);
      return;
    }
    const cleanEmail = email.trim();
    const cleanDigits = whatsappNumber.replace(/\D/g, '');
    if (!cleanEmail.includes('@') && cleanDigits.length < 8) {
      setFollowUpEligibility(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setFollowUpEligibility((prev) => ({
        eligible: prev?.eligible ?? false,
        amountInr: prev?.amountInr ?? activeService.fee_inr,
        checking: true,
      }));
      apiRequest<{
        eligible: boolean;
        amountInr: number;
        reason: 'within_one_month' | 'expired' | 'not_found';
        firstConsultationDate?: string;
        freeUntilDate?: string;
      }>('/bookings/check-followup-eligibility', {
        method: 'POST',
        body: JSON.stringify({
          email: cleanEmail.includes('@') ? cleanEmail : '',
          whatsappNumber: cleanDigits.length >= 8 ? whatsappNumber.trim() : '',
        }),
      })
        .then((res) => {
          setFollowUpEligibility({
            checking: false,
            eligible: res.eligible,
            amountInr: res.amountInr,
            reason: res.reason,
            firstConsultationDate: res.firstConsultationDate,
            freeUntilDate: res.freeUntilDate,
            checkedOnce: true,
          });
        })
        .catch(() => {
          setFollowUpEligibility(null);
        });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [isFollowUpSelected, email, whatsappNumber, activeService?.fee_inr]);

  // Fetch open slots when category or active service needs slot
  useEffect(() => {
    if (!activeService?.requires_slot) {
      setSlots([]);
      setSelectedSlotId('');
      return;
    }
    const slotCategory = category === 'ayurveda' ? 'ayurveda' : 'yoga';
    apiRequest<{ slots: AvailabilitySlot[] }>(`/public/slots?category=${slotCategory}`)
      .then((res) => {
        setSlots(res.slots || []);
        if (res.slots?.length > 0) {
          setSelectedSlotId(res.slots[0].id);
        }
      })
      .catch(() => setSlots([]));
  }, [activeService?.id, activeService?.requires_slot, category]);

  const handleCategoryChange = (nextCategory: ServiceCategory) => {
    setCategory(nextCategory);
    const first = services.find((s) => s.category === nextCategory);
    setSelectedServiceId(first ? first.id : '');
    setSelectedSlotId('');
    setErrorMsg('');
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService) return;
    if (isEnquiryCourse(activeService)) {
      setErrorMsg('This course is fee on enquiry. Please submit an enquiry via the Contact page.');
      return;
    }
    setErrorMsg('');
    setPaymentWarning('');

    if (!communicationConsent) {
      setErrorMsg(
        'Please tick communication consent so we can send your booking receipt, joining link, and reminders via WhatsApp and Email.'
      );
      return;
    }

    setProcessing(true);
    try {
      const expectFreeFollowUp = Boolean(isFollowUpSelected && followUpEligibility?.eligible);
      const orderRes = await apiRequest<{
        freeBooking?: boolean;
        verified?: boolean;
        receipt?: BookingReceipt;
        bookingReference: string;
        razorpayOrderId: string;
        amountPaise: number;
        currency: string;
        keyId: string;
        serviceTitle: string;
      }>('/bookings/create-order', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          whatsappNumber,
          category,
          serviceId: activeService.id,
          slotId: activeService.requires_slot ? selectedSlotId || null : null,
          scheduledDate: !activeService.requires_slot && preferredStartDate ? preferredStartDate : null,
          scheduledTime: !activeService.requires_slot ? activeService.schedule_summary : null,
          communicationConsent,
          isFirstTimePrakriti,
          expectFreeFollowUp,
          intakeData: {
            age,
            gender,
            healthConcerns,
            medications,
            prakritiNote,
            guardianName: activeService.requires_guardian_consent ? guardianName : undefined,
            guardianConsent: activeService.requires_guardian_consent ? guardianConsent : undefined,
            companyName: activeService.requires_company_details ? companyName : undefined,
            groupSize: activeService.requires_company_details ? groupSize : undefined,
          },
        }),
      });

      if (orderRes.freeBooking && orderRes.receipt) {
        setReceipt(orderRes.receipt);
        setProcessing(false);
        return;
      }

      if (!window.Razorpay) {
        setErrorMsg('Razorpay Checkout script failed to load. Please refresh and try again.');
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderRes.keyId || razorpayKeyId,
        amount: orderRes.amountPaise,
        currency: orderRes.currency,
        name: settings.brand_name,
        description: orderRes.serviceTitle,
        order_id: orderRes.razorpayOrderId,
        prefill: {
          name: fullName,
          email,
          contact: whatsappNumber,
        },
        theme: {
          color: '#FFB547',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await apiRequest<{ verified: boolean; receipt: BookingReceipt }>(
              '/bookings/verify-payment',
              {
                method: 'POST',
                body: JSON.stringify({
                  bookingReference: orderRes.bookingReference,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              }
            );
            setReceipt(verifyRes.receipt);
          } catch (err) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : 'Payment verification failed. Contact support with your order ID.'
            );
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await apiRequest('/bookings/mark-failed', {
              method: 'POST',
              body: JSON.stringify({
                bookingReference: orderRes.bookingReference,
                razorpayOrderId: orderRes.razorpayOrderId,
                status: 'cancelled',
                errorDescription: 'Checkout closed by user',
              }),
            }).catch(() => {});
            setPaymentWarning(
              `Checkout was cancelled for reference ${orderRes.bookingReference}. You can review your details and try payment again anytime.`
            );
            setProcessing(false);
          },
        },
      });

      rzp.on('payment.failed', async (failResp: Record<string, unknown>) => {
        const errObj = (failResp.error as Record<string, string>) || {};
        await apiRequest('/bookings/mark-failed', {
          method: 'POST',
          body: JSON.stringify({
            bookingReference: orderRes.bookingReference,
            razorpayOrderId: orderRes.razorpayOrderId,
            status: 'failed',
            errorCode: errObj.code,
            errorDescription: errObj.description,
          }),
        }).catch(() => {});
        setErrorMsg(
          `Payment failed (${errObj.description || 'Gateway declined'}). You can retry safely.`
        );
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      if (err instanceof ApiError && err.data?.missingRazorpayConfig) {
        setErrorMsg(
          'Razorpay test/live keys are not yet configured in backend/.env (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET). Add your credentials and restart the backend server to open Razorpay Checkout.'
        );
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to initiate booking.');
      }
      setProcessing(false);
    }
  };

  if (receipt) {
    return (
      <PageTransition>
        <section className="py-16 lg:py-24">
          <div className="section-container max-w-3xl">
            <div className="rounded-[20px] border border-ink/15 bg-white p-6 shadow-soft sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
                <div className="flex items-center gap-3">
                  <BrandLogo shortCode={settings.brand_short_code} />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-ink-600">
                      {settings.brand_name} · Official Receipt
                    </div>
                    <h1 className="font-display text-3xl font-bold text-ink">
                      Booking Confirmed
                    </h1>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-ink">
                  <CheckCircle2 className="h-4 w-4 text-emerald" />{' '}
                  {receipt.amount_inr === 0 ? 'Free Follow-Up Confirmed' : 'Payment Verified'}
                </div>
              </div>

              <div className="mt-6 grid gap-4 rounded-[20px] bg-cream p-5 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-xs text-ink-600">Booking Reference</div>
                  <div className="font-bold text-ink">{receipt.booking_reference}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-600">Receipt Number</div>
                  <div className="font-bold text-ink">{receipt.receipt_number || 'Issued'}</div>
                </div>
                {receipt.case_file_number && (
                  <div>
                    <div className="text-xs text-ink-600">Case File ID</div>
                    <div className="font-bold text-ink">{receipt.case_file_number}</div>
                  </div>
                )}
                {receipt.amount_inr > 0 && (
                  <div>
                    <div className="text-xs text-ink-600">Razorpay Payment ID</div>
                    <div className="font-mono text-xs font-semibold text-ink">
                      {receipt.razorpay_payment_id || 'Verified'}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-ink-600">Customer Name</div>
                  <div className="font-medium text-ink">{receipt.customer_name}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-600">Selected Service</div>
                  <div className="font-medium text-ink">{receipt.service_title_snapshot}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-600">Schedule</div>
                  <div className="font-medium text-ink">
                    {receipt.scheduled_date ? `${receipt.scheduled_date.slice(0, 10)} ` : ''}
                    {receipt.scheduled_time || 'Confirmed Batch'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-ink-600">
                    {receipt.amount_inr === 0 ? 'Consultation Fee' : 'Amount Paid'}
                  </div>
                  <div className="font-display text-2xl font-bold text-ink">
                    {receipt.amount_inr === 0
                      ? '₹0 INR (Free follow-up within 1 month)'
                      : `₹${receipt.amount_inr.toLocaleString('en-IN')} ${receipt.currency}`}
                  </div>
                </div>
              </div>

              {receipt.meeting_link && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-ink/15 bg-emerald-50 p-5">
                  <div className="flex items-center gap-3">
                    <Video className="h-5 w-5 text-ink" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-ink-700">
                        Online Session Joining Link
                      </div>
                      <div className="text-sm font-semibold text-ink">
                        {receipt.meeting_link}
                      </div>
                    </div>
                  </div>
                  <a
                    href={receipt.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary px-4 py-2 text-xs"
                  >
                    Open Meet Link
                  </a>
                </div>
              )}

              <p className="mt-5 text-xs leading-relaxed text-ink-700">
                Your confirmation, receipt, and joining details have been dispatched via WhatsApp and Email (if configured on the server). No SMS is sent.
              </p>

              <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-secondary"
                >
                  <Printer className="h-4 w-4" /> Print / Save Receipt PDF
                </button>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="btn-primary"
                >
                  <RefreshCw className="h-4 w-4" /> Book Another Service
                </button>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageHeroBanner
        compact
        kicker="Centralized Checkout & Registration"
        title={
          <>
            Unified{' '}
            <span className="font-accent font-semibold italic text-saffron">Booking</span> Portal
          </>
        }
        description="Book an Ayurveda consultation, subscribe to Live Yoga sessions, or enrol in courses from one secure form—no OTP required."
      />

      <section className="bg-cream py-12 text-ink lg:py-16">
        {enquiryTargetCourse ? (
          <div className="section-container max-w-2xl">
            <div className="rounded-[20px] border border-ink/15 bg-white p-8 text-center shadow-soft">
              <span className="kicker">Enquiry only</span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                {enquiryTargetCourse.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-700 sm:text-base">
                Online payment is not available for this course. Please send an enquiry and our care team will share fee and enrolment details.
              </p>
              <Link
                to={`/contact?course=${encodeURIComponent(enquiryTargetCourse.slug)}&region=india`}
                className="btn-primary mt-6"
              >
                Enquire Now
              </Link>
            </div>
          </div>
        ) : (
        <div className="section-container grid gap-10 lg:grid-cols-12 lg:gap-12">
          <form onSubmit={handleProceedToPayment} className="divide-y divide-ink/15 border-t border-ink/15 lg:col-span-8">
            {!razorpayConfigured && (
              <div className="py-5">
                <div className="flex items-start gap-3 rounded-[20px] border border-saffron/40 bg-cream-100 p-4 text-xs text-ink">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-coral-700" />
                  <div>
                    <strong>Razorpay Configuration Pending:</strong> Add your <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> in <code>backend/.env</code> (and <code>VITE_RAZORPAY_KEY_ID</code> in <code>frontend/.env</code>) to activate live checkout.
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="py-5">
                <div className="rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  {errorMsg}
                </div>
              </div>
            )}

            {paymentWarning && (
              <div className="py-5">
                <div className="rounded-[20px] border border-amber/40 bg-sand p-4 text-sm text-ink">
                  {paymentWarning}
                </div>
              </div>
            )}

            {/* Step 1: Service Category & Dynamic Service */}
            <div className="py-7 sm:py-9">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-2xl font-extrabold text-navy sm:text-3xl">01</span>
                <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  Choose Service Category &amp; Program
                </h2>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Service Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as ServiceCategory)}
                    className="input-field"
                  >
                    <option value="ayurveda">Ayurveda Consultation</option>
                    <option value="yoga">Live Yoga Sessions</option>
                    <option value="course">Courses &amp; Masterclasses</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Specific Service *
                  </label>
                  <select
                    value={activeService?.id || ''}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="input-field"
                    required
                  >
                    {categoryServices.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.title} (₹{svc.fee_inr.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeService?.requires_slot ? (
                <div className="mt-5">
                  <label className="mb-2 flex items-center gap-2 text-xs font-bold text-ink">
                    <Calendar className="h-3.5 w-3.5 text-emerald" /> Select Available Date &amp; Time Slot *
                  </label>
                  {slots.length === 0 ? (
                    <div className="rounded-[20px] border border-ink/15 bg-white p-4 text-xs text-ink-700">
                      No pre-generated slots available; please enter your preferred date below:
                      <input
                        type="date"
                        required
                        value={preferredStartDate}
                        onChange={(e) => setPreferredStartDate(e.target.value)}
                        className="input-field mt-2"
                      />
                    </div>
                  ) : (
                    <select
                      value={selectedSlotId}
                      onChange={(e) => setSelectedSlotId(e.target.value)}
                      required
                      className="input-field"
                    >
                      {slots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {slot.slot_date} · {slot.start_time} – {slot.end_time} IST
                          {slot.practitioner_name ? ` (${slot.practitioner_name.split(' (')[0]})` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <div className="mt-5">
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Preferred Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={preferredStartDate}
                    onChange={(e) => setPreferredStartDate(e.target.value)}
                    min={new Date().toISOString().slice(0, 10)}
                    className="input-field sm:max-w-xs"
                  />
                </div>
              )}
            </div>

            {/* Step 2: Simple Registration (No OTP) */}
            <div className="py-7 sm:py-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl font-extrabold text-navy sm:text-3xl">02</span>
                  <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    Participant Details
                  </h2>
                </div>
                <span className="rounded-[20px] bg-sand px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-navy">
                  Simple Registration · No OTP
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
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
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Conditional Intake Fields (Case File / Guardian / Corporate) */}
            {(category === 'ayurveda' ||
              activeService?.requires_health_form ||
              activeService?.requires_guardian_consent ||
              activeService?.requires_company_details) && (
              <div className="py-7 sm:py-9">
                <div className="flex items-center gap-3">
                  <span className="font-display text-2xl font-extrabold text-navy sm:text-3xl">03</span>
                  <FileHeart className="h-5 w-5 text-emerald" />
                  <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    Case File &amp; Program Intake
                  </h2>
                </div>

                {(category === 'ayurveda' || activeService?.requires_health_form) && (
                  <div className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink">
                          Age
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={110}
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          placeholder="Years"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink">
                          Gender
                        </label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="input-field"
                        >
                          <option value="">Prefer not to specify</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Primary Health Goals / Chief Concerns *
                      </label>
                      <textarea
                        required={activeService?.requires_health_form}
                        rows={3}
                        value={healthConcerns}
                        onChange={(e) => setHealthConcerns(e.target.value)}
                        placeholder="Describe symptoms, posture limits, digestion, sleep, or recovery goals..."
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Current Medications, Surgeries or Allergies (Optional)
                      </label>
                      <input
                        type="text"
                        value={medications}
                        onChange={(e) => setMedications(e.target.value)}
                        placeholder="List any ongoing prescriptions or physical restrictions"
                        className="input-field"
                      />
                    </div>

                    <label className="flex items-center gap-2.5 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={isFirstTimePrakriti}
                        onChange={(e) => setIsFirstTimePrakriti(e.target.checked)}
                        className="h-4 w-4 rounded border-ink/30"
                      />
                      <span>Include first-time Prakriti analysis context in my case file</span>
                    </label>

                    {isFirstTimePrakriti && (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink">
                          Prakriti Self-Assessment Note (Optional)
                        </label>
                        <input
                          type="text"
                          value={prakritiNote}
                          onChange={(e) => setPrakritiNote(e.target.value)}
                          placeholder="e.g., Vata-Pitta tendency or completed on Prakriti page"
                          className="input-field"
                        />
                      </div>
                    )}
                  </div>
                )}

                {activeService?.requires_guardian_consent && (
                  <div className="mt-5 space-y-3 rounded-[20px] border border-ink/10 bg-cream p-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Parent / Guardian Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Required for Yoga for Teens"
                        className="input-field"
                      />
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-ink">
                      <input
                        type="checkbox"
                        required
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-ink/30"
                      />
                      <span>
                        As parent/legal guardian, I consent to the minor participating in live online Yoga for Teens sessions.
                      </span>
                    </label>
                  </div>
                )}

                {activeService?.requires_company_details && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Organization / Clinic Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Company name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Estimated Team Size
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={200}
                        value={groupSize}
                        onChange={(e) => setGroupSize(e.target.value)}
                        placeholder="e.g., 15"
                        className="input-field"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Consent & Pay */}
            <div className="py-7 sm:py-9">
              <label className="flex items-start gap-3 text-xs leading-relaxed text-ink sm:text-sm">
                <input
                  type="checkbox"
                  checked={communicationConsent}
                  onChange={(e) => setCommunicationConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-ink/30 text-ink"
                />
                <span>
                  <strong>Communication Consent:</strong> I consent to receive my booking confirmation, Razorpay payment receipt, Google Meet joining link, prescriptions (where applicable), and session reminders via <strong>WhatsApp and Email only</strong> (no SMS).
                </span>
              </label>

              {isFollowUpSelected && followUpEligibility && (
                <div
                  className={`mt-5 rounded-[16px] border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                    followUpEligibility.eligible
                      ? 'border-emerald/35 bg-emerald-50 text-ink'
                      : 'border-ink/15 bg-sand/50 text-ink-700'
                  }`}
                >
                  {followUpEligibility.checking ? (
                    <span>Checking follow-up eligibility from your earlier completed first consultation...</span>
                  ) : followUpEligibility.eligible ? (
                    <span>
                      <strong>Eligible for free follow-up (₹0):</strong> Verified completed first consultation on{' '}
                      {followUpEligibility.firstConsultationDate}. Free follow-up valid until{' '}
                      {followUpEligibility.freeUntilDate}.
                    </span>
                  ) : followUpEligibility.reason === 'expired' ? (
                    <span>
                      Your earlier completed first consultation ({followUpEligibility.firstConsultationDate}) was over 1 month ago. Follow-up fee: <strong>₹{activeService?.fee_inr.toLocaleString('en-IN')}</strong>.
                    </span>
                  ) : (
                    <span>
                      No completed first consultation found for this email or phone number. Free follow-ups require a completed first consultation within the past 1 month. Standard follow-up fee: <strong>₹{activeService?.fee_inr.toLocaleString('en-IN')}</strong>.
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={processing || !activeService || Boolean(isFollowUpSelected && followUpEligibility?.checking)}
                className="btn-primary mt-6 w-full py-4 text-base"
              >
                <CreditCard className="h-5 w-5" />
                {processing
                  ? effectiveFeeInr === 0 && isFollowUpSelected
                    ? 'Confirming Free Follow-Up...'
                    : 'Initiating Secure Razorpay Order...'
                  : isFollowUpSelected && effectiveFeeInr === 0
                    ? 'Confirm Free Follow-Up · ₹0'
                    : `Proceed to Payment · ₹${activeService ? effectiveFeeInr.toLocaleString('en-IN') : '0'}`}
              </button>
            </div>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-[20px] bg-night p-6 text-cream shadow-soft sm:p-7">
              <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-amber">
                Booking Summary
              </span>
              {activeService ? (
                <div className="mt-4 space-y-4">
                  <EditorialImage
                    src={activeService.image_url || '/images/hero-sanctuary.jpg'}
                    alt={activeService.title}
                    wrapperClassName="h-44 w-full rounded-[20px] bg-ink-900"
                    imgClassName="object-[50%_25%]"
                    overlayClassName="bg-gradient-to-t from-ink/55 via-ink/10 to-transparent"
                  />
                  <div>
                    <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-saffron">
                      {isAyurvedaConsultation
                        ? 'One-to-one Video Consultation'
                        : category === 'ayurveda'
                          ? 'Ayurveda Consultation'
                          : category === 'yoga'
                            ? 'Live Yoga Session'
                            : 'Course / Masterclass'}
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-extrabold text-cream">
                      {activeService.title}
                    </h3>
                    <p className="mt-1 text-xs text-cream/75">{activeService.duration_label}</p>
                  </div>

                  {isAyurvedaConsultation && (
                    <div className="rounded-[16px] border border-amber/30 bg-ink-900/90 p-3.5 text-xs text-cream/90">
                      <ul className="space-y-1">
                        <li className="flex justify-between">
                          <span className="text-cream/75">First consultation</span>
                          <span className="font-bold text-saffron">₹1,500</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-cream/75">Follow-up within 1 month</span>
                          <span className="font-bold text-emerald-200">free</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-cream/75">Follow-up after 1 month</span>
                          <span className="font-bold text-saffron">₹800</span>
                        </li>
                      </ul>
                      <p className="mt-2 border-t border-cream/10 pt-2 text-[11px] italic text-cream/75">
                        No follow-up fee within 1 month of your first consultation.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2 border-y border-cream/15 py-4 text-xs text-cream">
                    <div className="flex justify-between">
                      <span className="text-cream/70">Billing</span>
                      <span className="font-bold uppercase">
                        {isFollowUpSelected && effectiveFeeInr === 0
                          ? 'FREE FOLLOW-UP'
                          : activeService.billing_type.replace('_', ' ')}
                      </span>
                    </div>
                    {activeService.schedule_summary && (
                      <div className="flex justify-between gap-4">
                        <span className="text-cream/70">Schedule</span>
                        <span className="text-right font-semibold">{activeService.schedule_summary}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 text-base font-extrabold text-saffron">
                      <span>Applicable Fee</span>
                      <span>
                        {isFollowUpSelected && effectiveFeeInr === 0
                          ? '₹0 (Free)'
                          : `₹${effectiveFeeInr.toLocaleString('en-IN')} INR`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-[20px] border border-cream/15 bg-ink-900 p-3.5 text-xs text-cream/85">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                    <span>
                      Server-verified Razorpay checkout. Your receipt and online link are generated immediately upon verification.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-sm text-cream/75">Loading services...</div>
              )}
            </div>
          </aside>
        </div>
        )}
      </section>
    </PageTransition>
  );
}
