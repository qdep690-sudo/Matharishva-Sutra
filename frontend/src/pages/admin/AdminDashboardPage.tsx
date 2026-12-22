import {
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  FileHeart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Settings,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { useSite } from '../../context/SiteContext';
import { apiRequest, getAdminToken, setAdminToken } from '../../lib/api';
import {
  AdminBooking,
  AvailabilitySlot,
  BlogPost,
  EventItem,
  Practitioner,
  ServiceItem,
  SiteSettings,
} from '../../types';

type TabKey =
  | 'overview'
  | 'bookings'
  | 'services'
  | 'practitioners'
  | 'slots'
  | 'payments'
  | 'blogs'
  | 'events'
  | 'community'
  | 'notifications'
  | 'settings';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshPublicData } = useSite();
  const [tab, setTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState<Record<string, number>>({});
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [payments, setPayments] = useState<Array<Record<string, unknown>>>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [community, setCommunity] = useState<Array<Record<string, unknown>>>([]);
  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [notifications, setNotifications] = useState<Array<Record<string, unknown>>>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  // Case File & Prescription Modal state
  const [activeBooking, setActiveBooking] = useState<AdminBooking | null>(null);
  const [meetLinkInput, setMeetLinkInput] = useState('');
  const [rxText, setRxText] = useState('');
  const [rxNotes, setRxNotes] = useState('');

  // Quick Add Forms
  const [newSlot, setNewSlot] = useState({
    category: 'ayurveda',
    slot_date: new Date().toISOString().slice(0, 10),
    start_time: '10:00',
    end_time: '10:45',
    practitioner_id: '',
  });

  const [newPractitioner, setNewPractitioner] = useState({
    full_name: '',
    role_type: 'ayurveda_doctor' as Practitioner['role_type'],
    title_subtitle: '',
    specialization: '',
    bio: '',
    languages: 'English, Hindi',
  });

  const [newBlog, setNewBlog] = useState({
    title: '',
    slug: '',
    category: 'ayurveda' as 'ayurveda' | 'yoga',
    target_audience: 'Clinicians & Wellness Readers',
    excerpt: '',
    content: '',
    author_name: 'AHL Editorial Desk',
  });

  const [newEvent, setNewEvent] = useState({
    title: '',
    slug: '',
    event_type: 'Workshop',
    event_date: new Date().toISOString().slice(0, 10),
    time_label: '10:00 AM IST',
    mode: 'Online · Google Meet',
    fee_inr: 799,
    description: '',
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadAll = useCallback(async () => {
    if (!getAdminToken()) {
      navigate('/admin');
      return;
    }
    try {
      const [
        statsRes,
        bookRes,
        svcRes,
        pracRes,
        slotRes,
        payRes,
        blogRes,
        evRes,
        commRes,
        enqRes,
        notifRes,
        setRes,
      ] = await Promise.all([
        apiRequest<{ stats: Record<string, number> }>('/admin/stats', { auth: true }),
        apiRequest<{ bookings: AdminBooking[] }>('/admin/bookings', { auth: true }),
        apiRequest<{ services: ServiceItem[] }>('/admin/services', { auth: true }),
        apiRequest<{ practitioners: Practitioner[] }>('/admin/practitioners', { auth: true }),
        apiRequest<{ slots: AvailabilitySlot[] }>('/admin/slots', { auth: true }),
        apiRequest<{ payments: Array<Record<string, unknown>> }>('/admin/payments', { auth: true }),
        apiRequest<{ blogs: BlogPost[] }>('/admin/blogs', { auth: true }),
        apiRequest<{ events: EventItem[] }>('/admin/events', { auth: true }),
        apiRequest<{ members: Array<Record<string, unknown>> }>('/admin/community', { auth: true }),
        apiRequest<{ enquiries: Array<Record<string, unknown>> }>('/admin/enquiries', { auth: true }),
        apiRequest<{ logs: Array<Record<string, unknown>> }>('/admin/notifications', { auth: true }),
        apiRequest<{ settings: SiteSettings }>('/admin/settings', { auth: true }),
      ]);

      setStats(statsRes.stats || {});
      setBookings(bookRes.bookings || []);
      setServices(svcRes.services || []);
      setPractitioners(pracRes.practitioners || []);
      setSlots(slotRes.slots || []);
      setPayments(payRes.payments || []);
      setBlogs(blogRes.blogs || []);
      setEvents(evRes.events || []);
      setCommunity(commRes.members || []);
      setEnquiries(enqRes.enquiries || []);
      setNotifications(notifRes.logs || []);
      setSiteSettings(setRes.settings || null);
    } catch {
      setAdminToken(null);
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleLogout = () => {
    setAdminToken(null);
    navigate('/admin');
  };

  const openBookingModal = (b: AdminBooking) => {
    setActiveBooking(b);
    setMeetLinkInput(b.meeting_link || '');
    setRxText(b.prescription_text || '');
    setRxNotes(b.prescription_notes || '');
  };

  const saveBookingUpdates = async () => {
    if (!activeBooking) return;
    await apiRequest(`/admin/bookings/${activeBooking.id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({
        meeting_link: meetLinkInput || null,
        booking_status: activeBooking.booking_status,
        practitioner_id: activeBooking.practitioner_id || null,
      }),
    });
    showToast('Booking & meeting link updated.');
    await loadAll();
  };

  const sendPrescription = async () => {
    if (!activeBooking || !rxText.trim()) return;
    await apiRequest(`/admin/bookings/${activeBooking.id}/send-prescription`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify({
        prescription_text: rxText,
        prescription_notes: rxNotes,
      }),
    });
    showToast('Prescription saved and queued via WhatsApp & Email.');
    await loadAll();
  };

  const sendReminder = async (id: string) => {
    await apiRequest(`/admin/bookings/${id}/send-reminder`, {
      method: 'POST',
      auth: true,
    });
    showToast('Reminder dispatched via WhatsApp & Email.');
    await loadAll();
  };

  const updateServicePrice = async (svc: ServiceItem, feeInr: number, isActive: boolean) => {
    await apiRequest(`/admin/services/${svc.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ fee_inr: feeInr, is_active: isActive }),
    });
    showToast(`Updated ${svc.title}`);
    await loadAll();
    await refreshPublicData();
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/slots', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({
        ...newSlot,
        practitioner_id: newSlot.practitioner_id || null,
      }),
    });
    showToast('Availability slot added.');
    await loadAll();
  };

  const handleAddPractitioner = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/practitioners', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(newPractitioner),
    });
    setNewPractitioner({
      full_name: '',
      role_type: 'ayurveda_doctor',
      title_subtitle: '',
      specialization: '',
      bio: '',
      languages: 'English, Hindi',
    });
    showToast('Practitioner added.');
    await loadAll();
    await refreshPublicData();
  };

  const handleAddBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug =
      newBlog.slug ||
      newBlog.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    await apiRequest('/admin/blogs', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ ...newBlog, slug }),
    });
    setNewBlog({
      title: '',
      slug: '',
      category: 'ayurveda',
      target_audience: 'Clinicians & Wellness Readers',
      excerpt: '',
      content: '',
      author_name: 'AHL Editorial Desk',
    });
    showToast('Blog article published.');
    await loadAll();
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug =
      newEvent.slug ||
      newEvent.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    await apiRequest('/admin/events', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ ...newEvent, slug, fee_inr: Number(newEvent.fee_inr) }),
    });
    setNewEvent({
      title: '',
      slug: '',
      event_type: 'Workshop',
      event_date: new Date().toISOString().slice(0, 10),
      time_label: '10:00 AM IST',
      mode: 'Online · Google Meet',
      fee_inr: 799,
      description: '',
    });
    showToast('Workshop / Event created.');
    await loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    await apiRequest('/admin/settings', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(siteSettings),
    });
    showToast('Platform branding & contact settings saved.');
    await refreshPublicData();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-ink-700">
        Loading Admin Portal...
      </div>
    );
  }

  const navItems: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'bookings', label: 'Bookings & Case Files', icon: FileHeart },
    { key: 'services', label: 'Services, Courses & Pricing', icon: Stethoscope },
    { key: 'practitioners', label: 'Doctors & Instructors', icon: Users },
    { key: 'slots', label: 'Schedules & Slots', icon: Calendar },
    { key: 'payments', label: 'Payments & Receipts', icon: CreditCard },
    { key: 'blogs', label: 'Blogs', icon: BookOpen },
    { key: 'events', label: 'Workshops & Events', icon: Calendar },
    { key: 'community', label: 'Community & Enquiries', icon: MessageSquare },
    { key: 'notifications', label: 'WhatsApp & Email Logs', icon: Bell },
    { key: 'settings', label: 'Brand & Contact Config', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-cream lg:flex">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-ink/10 bg-ink p-5 text-cream lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 pb-6 border-b border-ink">
          <BrandLogo shortCode={siteSettings?.brand_short_code || 'AHL'} className="bg-ink-800" />
          <div>
            <div className="font-display text-lg font-bold">{siteSettings?.brand_name || 'AHL Admin'}</div>
            <div className="text-[11px] text-cream/75">Operations Portal</div>
          </div>
        </div>

        <nav className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  tab === item.key
                    ? 'bg-cream text-ink'
                    : 'text-cream/85 hover:bg-ink-800-800 hover:text-cream'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-ink pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-cream/85 hover:bg-ink-800"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        {toast && (
          <div className="mb-6 rounded-[20px] border border-ink/15 bg-emerald-100 px-4 py-3 text-sm font-medium text-ink">
            {toast}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-8">
            <h1 className="font-display text-3xl font-bold text-ink">Operations Overview</h1>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total Bookings', value: stats.totalBookings ?? 0 },
                { label: 'Confirmed Bookings', value: stats.confirmedBookings ?? 0 },
                { label: 'Verified Revenue', value: `₹${(stats.totalRevenueInr ?? 0).toLocaleString('en-IN')}` },
                { label: 'Paid Course Enrolments', value: stats.paidCourseEnrolments ?? 0 },
                { label: 'Community Members', value: stats.communityMembers ?? 0 },
                { label: 'Notifications Logged', value: stats.notificationsSent ?? 0 },
                { label: 'New Enquiries', value: stats.newEnquiries ?? 0 },
                { label: 'Notification Failures', value: stats.notificationsFailed ?? 0 },
              ].map((card) => (
                <div key={card.label} className="rounded-[20px] border border-ink/10 bg-white p-5 shadow-card">
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {card.label}
                  </div>
                  <div className="mt-2 font-display text-3xl font-bold text-ink">{card.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-ink">
              Customer Bookings &amp; Digital Case Files
            </h1>
            <div className="overflow-x-auto rounded-[20px] border border-ink/10 bg-white shadow-card">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-ink/10 bg-cream text-ink-700">
                  <tr>
                    <th className="p-3.5">Reference / Case ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Service</th>
                    <th className="p-3.5">Schedule</th>
                    <th className="p-3.5">Fee / Payment</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-cream/70">
                      <td className="p-3.5">
                        <div className="font-bold text-ink">{b.booking_reference}</div>
                        {b.case_file_number && (
                          <div className="text-[11px] text-ink-600">{b.case_file_number}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-ink">{b.customer_name}</div>
                        <div className="text-ink-600">{b.customer_email}</div>
                        <div className="text-ink-600">{b.customer_whatsapp}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-ink">{b.service_title_snapshot}</div>
                        <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-ink">
                          {b.category}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div>{b.scheduled_date ? b.scheduled_date.slice(0, 10) : 'Batch'}</div>
                        <div className="text-ink-600">{b.scheduled_time || '-'}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold">₹{b.amount_inr}</div>
                        <div className="uppercase text-[10px] font-semibold text-emerald">
                          {b.payment_status} · {b.booking_status}
                        </div>
                      </td>
                      <td className="p-3.5 space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openBookingModal(b)}
                          className="rounded-lg bg-ink px-3 py-1.5 font-semibold text-cream"
                        >
                          Case File / Rx
                        </button>
                        <button
                          type="button"
                          onClick={() => sendReminder(b.id)}
                          className="rounded-lg border border-ink/15 px-3 py-1.5 font-semibold text-ink"
                        >
                          Remind
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-ink">
              Services, Live Yoga, Courses &amp; Pricing
            </h1>
            <div className="grid gap-4">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-ink/10 bg-white p-5 shadow-card"
                >
                  <div className="max-w-xl">
                    <div className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                      {svc.category} · {svc.duration_label}
                    </div>
                    <div className="font-display text-xl font-bold text-ink">{svc.title}</div>
                    <div className="text-xs text-ink-700">{svc.schedule_summary}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-ink">
                      Fee (₹):
                      <input
                        type="number"
                        defaultValue={svc.fee_inr}
                        id={`fee-${svc.id}`}
                        className="ml-2 w-24 rounded-lg border border-ink/15 px-2.5 py-1.5 text-sm"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById(`fee-${svc.id}`) as HTMLInputElement;
                        void updateServicePrice(svc, Number(input.value), svc.is_active);
                      }}
                      className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-cream"
                    >
                      Save Price
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateServicePrice(svc, svc.fee_inr, !svc.is_active)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                        svc.is_active
                          ? 'border-ink/15 bg-emerald-50 text-ink'
                          : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {svc.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'practitioners' && (
          <div className="space-y-8">
            <h1 className="font-display text-3xl font-bold text-ink">
              Doctors &amp; Yoga Instructors
            </h1>
            <form
              onSubmit={handleAddPractitioner}
              className="grid gap-4 rounded-[20px] border border-ink/10 bg-white p-6 shadow-card sm:grid-cols-2"
            >
              <input
                required
                placeholder="Full Name"
                value={newPractitioner.full_name}
                onChange={(e) => setNewPractitioner({ ...newPractitioner, full_name: e.target.value })}
                className="input-field"
              />
              <select
                value={newPractitioner.role_type}
                onChange={(e) =>
                  setNewPractitioner({
                    ...newPractitioner,
                    role_type: e.target.value as Practitioner['role_type'],
                  })
                }
                className="input-field"
              >
                <option value="ayurveda_doctor">Ayurveda Doctor</option>
                <option value="yoga_instructor">Yoga Instructor</option>
                <option value="both">Both</option>
              </select>
              <input
                required
                placeholder="Title / Role Subtitle"
                value={newPractitioner.title_subtitle}
                onChange={(e) =>
                  setNewPractitioner({ ...newPractitioner, title_subtitle: e.target.value })
                }
                className="input-field"
              />
              <input
                required
                placeholder="Specialization"
                value={newPractitioner.specialization}
                onChange={(e) =>
                  setNewPractitioner({ ...newPractitioner, specialization: e.target.value })
                }
                className="input-field"
              />
              <textarea
                required
                placeholder="Short factual bio..."
                value={newPractitioner.bio}
                onChange={(e) => setNewPractitioner({ ...newPractitioner, bio: e.target.value })}
                className="input-field sm:col-span-2"
              />
              <button type="submit" className="btn-primary sm:w-fit">
                <Plus className="h-4 w-4" /> Add Practitioner
              </button>
            </form>

            <div className="grid gap-4 md:grid-cols-2">
              {practitioners.map((p) => (
                <div key={p.id} className="rounded-[20px] border border-ink/10 bg-white p-5 shadow-card">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase text-ink-600">{p.role_type}</div>
                      <div className="font-display text-xl font-bold text-ink">{p.full_name}</div>
                      <div className="text-xs text-ink-700">{p.title_subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/admin/practitioners/${p.id}`, {
                          method: 'DELETE',
                          auth: true,
                        });
                        await loadAll();
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-ink-700">{p.bio}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'slots' && (
          <div className="space-y-8">
            <h1 className="font-display text-3xl font-bold text-ink">Appointment Slots</h1>
            <form
              onSubmit={handleAddSlot}
              className="grid gap-4 rounded-[20px] border border-ink/10 bg-white p-6 shadow-card sm:grid-cols-5"
            >
              <select
                value={newSlot.category}
                onChange={(e) => setNewSlot({ ...newSlot, category: e.target.value })}
                className="input-field"
              >
                <option value="ayurveda">Ayurveda</option>
                <option value="yoga">Yoga</option>
              </select>
              <input
                type="date"
                value={newSlot.slot_date}
                onChange={(e) => setNewSlot({ ...newSlot, slot_date: e.target.value })}
                className="input-field"
              />
              <input
                type="time"
                value={newSlot.start_time}
                onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                className="input-field"
              />
              <input
                type="time"
                value={newSlot.end_time}
                onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                className="input-field"
              />
              <button type="submit" className="btn-primary">
                Add Slot
              </button>
            </form>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {slots.slice(0, 36).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-ink/10 bg-white p-4 text-xs"
                >
                  <div>
                    <div className="font-bold text-ink">
                      {s.slot_date} · {s.start_time}–{s.end_time}
                    </div>
                    <div className="text-ink-600 uppercase">
                      {s.category} · Booked {s.booked_count}/{s.max_capacity}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/slots/${s.id}`, { method: 'DELETE', auth: true });
                      await loadAll();
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'payments' && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-ink">
              Razorpay Payments &amp; Transactions
            </h1>
            <div className="overflow-x-auto rounded-[20px] border border-ink/10 bg-white shadow-card">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-ink/10 bg-cream text-ink-700">
                  <tr>
                    <th className="p-3.5">Booking Ref</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Payment ID</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {payments.map((p) => (
                    <tr key={String(p.id)}>
                      <td className="p-3.5 font-bold">{String(p.booking_reference)}</td>
                      <td className="p-3.5">{String(p.customer_name)}</td>
                      <td className="p-3.5 font-mono">{String(p.razorpay_order_id)}</td>
                      <td className="p-3.5 font-mono">{String(p.razorpay_payment_id || '-')}</td>
                      <td className="p-3.5 font-bold">₹{Number(p.amount_paise) / 100}</td>
                      <td className="p-3.5 uppercase font-semibold">{String(p.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'blogs' && (
          <div className="space-y-8">
            <h1 className="font-display text-3xl font-bold text-ink">Manage Blogs</h1>
            <form
              onSubmit={handleAddBlog}
              className="grid gap-4 rounded-[20px] border border-ink/10 bg-white p-6 shadow-card sm:grid-cols-2"
            >
              <input
                required
                placeholder="Article Title"
                value={newBlog.title}
                onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                className="input-field"
              />
              <select
                value={newBlog.category}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, category: e.target.value as 'ayurveda' | 'yoga' })
                }
                className="input-field"
              >
                <option value="ayurveda">Ayurveda Blog</option>
                <option value="yoga">Yoga Blog</option>
              </select>
              <input
                required
                placeholder="Target Audience (e.g. BAMS Students & Physicians)"
                value={newBlog.target_audience}
                onChange={(e) => setNewBlog({ ...newBlog, target_audience: e.target.value })}
                className="input-field"
              />
              <input
                required
                placeholder="Author Name"
                value={newBlog.author_name}
                onChange={(e) => setNewBlog({ ...newBlog, author_name: e.target.value })}
                className="input-field"
              />
              <input
                required
                placeholder="Short Excerpt"
                value={newBlog.excerpt}
                onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
                className="input-field sm:col-span-2"
              />
              <textarea
                required
                rows={4}
                placeholder="Full Article Content..."
                value={newBlog.content}
                onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                className="input-field sm:col-span-2"
              />
              <button type="submit" className="btn-primary sm:w-fit">
                Publish Article
              </button>
            </form>

            <div className="space-y-3">
              {blogs.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-[20px] border border-ink/10 bg-white p-4"
                >
                  <div>
                    <div className="text-xs font-semibold uppercase text-ink-600">{b.category}</div>
                    <div className="font-display text-xl font-bold text-ink">{b.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/blogs/${b.id}`, { method: 'DELETE', auth: true });
                      await loadAll();
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'events' && (
          <div className="space-y-8">
            <h1 className="font-display text-3xl font-bold text-ink">
              Manage Workshops &amp; Events
            </h1>
            <form
              onSubmit={handleAddEvent}
              className="grid gap-4 rounded-[20px] border border-ink/10 bg-white p-6 shadow-card sm:grid-cols-2"
            >
              <input
                required
                placeholder="Event Title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="input-field"
              />
              <input
                required
                placeholder="Event Type (e.g. Workshop / Masterclass)"
                value={newEvent.event_type}
                onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value })}
                className="input-field"
              />
              <input
                type="date"
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="input-field"
              />
              <input
                placeholder="Time Label"
                value={newEvent.time_label}
                onChange={(e) => setNewEvent({ ...newEvent, time_label: e.target.value })}
                className="input-field"
              />
              <input
                placeholder="Mode"
                value={newEvent.mode}
                onChange={(e) => setNewEvent({ ...newEvent, mode: e.target.value })}
                className="input-field"
              />
              <input
                type="number"
                placeholder="Fee INR"
                value={newEvent.fee_inr}
                onChange={(e) => setNewEvent({ ...newEvent, fee_inr: Number(e.target.value) })}
                className="input-field"
              />
              <textarea
                required
                placeholder="Description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="input-field sm:col-span-2"
              />
              <button type="submit" className="btn-primary sm:w-fit">
                Add Workshop / Event
              </button>
            </form>

            <div className="space-y-3">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-[20px] border border-ink/10 bg-white p-4"
                >
                  <div>
                    <div className="text-xs font-semibold uppercase text-ink-600">
                      {ev.event_type} · {ev.event_date?.slice(0, 10) || 'TBA'}
                    </div>
                    <div className="font-display text-xl font-bold text-ink">{ev.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/events/${ev.id}`, { method: 'DELETE', auth: true });
                      await loadAll();
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'community' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">
                Holistic Community ({community.length})
              </h2>
              <div className="mt-4 space-y-2">
                {community.map((m) => (
                  <div key={String(m.id)} className="rounded-xl border border-ink/10 bg-white p-4 text-xs">
                    <div className="font-bold text-ink">{String(m.full_name)}</div>
                    <div className="text-ink-700">
                      {String(m.email)} · {String(m.whatsapp_number)}
                    </div>
                    <div className="mt-1 text-[10px] uppercase text-ink-600">Source: {String(m.source)}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">
                Contact Enquiries ({enquiries.length})
              </h2>
              <div className="mt-4 space-y-2">
                {enquiries.map((eq) => (
                  <div key={String(eq.id)} className="rounded-xl border border-ink/10 bg-white p-4 text-xs">
                    <div className="flex justify-between font-bold text-ink">
                      <span>{String(eq.full_name)}</span>
                      <span className="uppercase text-ink-600">{String(eq.status)}</span>
                    </div>
                    <div className="text-ink-700">
                      {String(eq.email)} · {String(eq.interested_in)}
                    </div>
                    <p className="mt-2 text-ink">{String(eq.message)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-ink">
              WhatsApp &amp; Email Notification Logs
            </h1>
            <div className="overflow-x-auto rounded-[20px] border border-ink/10 bg-white shadow-card">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-ink/10 bg-cream text-ink-700">
                  <tr>
                    <th className="p-3.5">Time</th>
                    <th className="p-3.5">Channel</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Recipient</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {notifications.map((n) => (
                    <tr key={String(n.id)}>
                      <td className="p-3.5 text-ink-600">
                        {new Date(String(n.created_at)).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 uppercase font-bold">{String(n.channel)}</td>
                      <td className="p-3.5 uppercase">{String(n.recipient_role)}</td>
                      <td className="p-3.5">{String(n.recipient_address)}</td>
                      <td className="p-3.5">{String(n.notification_type)}</td>
                      <td className="p-3.5 font-semibold uppercase">{String(n.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'settings' && siteSettings && (
          <div className="max-w-2xl space-y-6">
            <h1 className="font-display text-3xl font-bold text-ink">
              Configurable Brand &amp; Contact Settings
            </h1>
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-[20px] border border-ink/10 bg-white p-6 shadow-card"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold">Brand Name</label>
                <input
                  value={siteSettings.brand_name}
                  onChange={(e) => setSiteSettings({ ...siteSettings, brand_name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Case File Short Code (e.g. AHL)</label>
                <input
                  value={siteSettings.brand_short_code}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, brand_short_code: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Tagline</label>
                <input
                  value={siteSettings.tagline}
                  onChange={(e) => setSiteSettings({ ...siteSettings, tagline: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Support Email</label>
                  <input
                    value={siteSettings.support_email}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, support_email: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Support Phone / WhatsApp</label>
                  <input
                    value={siteSettings.support_phone}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, support_phone: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Clinic Address</label>
                <input
                  value={siteSettings.clinic_address}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, clinic_address: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Medical Disclaimer</label>
                <textarea
                  rows={3}
                  value={siteSettings.medical_disclaimer}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, medical_disclaimer: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <button type="submit" className="btn-primary">
                Save Configuration
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Case File & Prescription Modal */}
      {activeBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveBooking(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[20px] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-ink/10 pb-4">
              <div>
                <div className="text-xs font-bold uppercase text-ink-600">
                  {activeBooking.case_file_number || activeBooking.booking_reference}
                </div>
                <h2 className="font-display text-2xl font-bold text-ink">
                  {activeBooking.customer_name} — {activeBooking.service_title_snapshot}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="rounded-lg border border-ink/15 px-3 py-1 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            <div className="mt-4 rounded-[20px] bg-cream p-4 text-xs space-y-1.5">
              <div><strong>Email:</strong> {activeBooking.customer_email}</div>
              <div><strong>WhatsApp:</strong> {activeBooking.customer_whatsapp}</div>
              <div><strong>Intake Data:</strong></div>
              <pre className="overflow-x-auto rounded-xl bg-white p-3 text-[11px] text-ink">
                {JSON.stringify(activeBooking.intake_data, null, 2)}
              </pre>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Google Meet / Video Session Link
                </label>
                <div className="flex gap-2">
                  <input
                    value={meetLinkInput}
                    onChange={(e) => setMeetLinkInput(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() => void saveBookingUpdates()}
                    className="btn-secondary shrink-0"
                  >
                    Save Link
                  </button>
                </div>
              </div>

              <div className="border-t border-ink/10 pt-4">
                <label className="mb-1 block text-xs font-semibold">
                  Prescription / Care Plan (Dispatched via WhatsApp &amp; Email)
                </label>
                <textarea
                  rows={4}
                  value={rxText}
                  onChange={(e) => setRxText(e.target.value)}
                  placeholder="Enter dietary, Dinacharya, herbal or posture care notes..."
                  className="input-field"
                />
                <input
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                  placeholder="Follow-up window / additional clinical note"
                  className="input-field mt-2"
                />
                <button
                  type="button"
                  onClick={() => void sendPrescription()}
                  className="btn-primary mt-3"
                >
                  <Send className="h-4 w-4" /> Save &amp; Send Prescription via WhatsApp &amp; Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
