export type ServiceCategory = 'ayurveda' | 'yoga' | 'course';

export interface SiteSettings {
  brand_name: string;
  brand_short_code: string;
  tagline: string;
  support_email: string;
  support_phone: string;
  clinic_address: string;
  consultation_hours: string;
  medical_disclaimer: string;
}

export interface Practitioner {
  id: string;
  full_name: string;
  role_type: 'ayurveda_doctor' | 'yoga_instructor' | 'both';
  title_subtitle: string;
  specialization: string;
  bio: string;
  languages: string;
  image_url: string | null;
  is_active?: boolean;
}

export interface CourseYogaAddon {
  schedule: string;
  focus: string;
}

export interface CourseStage {
  title: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: ServiceCategory;
  sub_category: string;
  audience_tag: string | null;
  short_description: string;
  full_description: string;
  image_url: string | null;
  fee_inr: number;
  fee_with_yoga_inr?: number | null;
  fee_sek?: number | null;
  fee_with_yoga_sek?: number | null;
  billing_type: 'one_time' | 'per_session' | 'monthly' | 'quarterly';
  duration_label: string;
  eligibility: string | null;
  schedule_summary: string | null;
  curriculum: string[];
  highlights: string[];
  requires_slot: boolean;
  requires_health_form: boolean;
  requires_consultation_first: boolean;
  requires_guardian_consent: boolean;
  requires_company_details: boolean;
  trainer_id: string | null;
  trainer_name?: string | null;
  trainer_title?: string | null;
  default_meet_link: string | null;
  is_featured: boolean;
  is_active: boolean;
  is_enquiry_only?: boolean;
  guide_qualification?: string | null;
  closing_note?: string | null;
  what_you_get_label?: string | null;
  what_you_get?: string[];
  stages?: CourseStage[];
  yoga_addon?: CourseYogaAddon | null;
  medical_disclaimer?: string | null;
  description_paragraphs?: string[];
}

export interface AvailabilitySlot {
  id: string;
  category: ServiceCategory;
  slot_date: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  booked_count: number;
  practitioner_id: string | null;
  practitioner_name: string | null;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: 'ayurveda' | 'yoga';
  target_audience: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  author_name: string;
  read_time_minutes: number;
  published_at: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  event_type: string;
  event_date: string | null;
  time_label: string;
  mode: string;
  fee_inr: number;
  description: string;
  linked_service_id: string | null;
  linked_service_slug?: string | null;
  linked_service_category?: ServiceCategory | null;
}

export interface BookingReceipt {
  booking_reference: string;
  receipt_number: string | null;
  case_file_number: string | null;
  category: ServiceCategory;
  service_title_snapshot: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp?: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  amount_inr: number;
  currency: string;
  payment_status: string;
  booking_status: string;
  meeting_link: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  method?: string | null;
  verified_at?: string | null;
  created_at: string;
}

export interface AdminBooking extends BookingReceipt {
  id: string;
  customer_whatsapp: string;
  practitioner_id: string | null;
  practitioner_name: string | null;
  communication_consent: boolean;
  is_first_time_prakriti: boolean;
  intake_data: Record<string, unknown>;
  prescription_text: string | null;
  prescription_notes: string | null;
  prescription_sent_at: string | null;
  reminder_sent_at: string | null;
  confirmation_notified_at: string | null;
}
