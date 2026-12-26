import { CourseStage, CourseYogaAddon, ServiceItem } from '../types';

export type PricingRegion = 'india' | 'sweden';
export type YogaChoice = 'only' | 'with_yoga';

export interface NonMedicalCourseMeta {
  is_enquiry_only: true;
  fee_inr: number;
  fee_with_yoga_inr: number | null;
  fee_sek: number | null;
  fee_with_yoga_sek: number | null;
  is_monthly_fee?: boolean;
  description_paragraphs: string[];
  guide_qualification?: string | null;
  closing_note?: string | null;
  stages?: CourseStage[];
  what_you_get_label?: string | null;
  what_you_get?: string[];
  yoga_addon?: CourseYogaAddon | null;
  medical_disclaimer?: string | null;
}

export const LEGACY_NON_MEDICAL_SLUGS = new Set([
  'ayurveda-for-non-medical-students',
  'classical-yoga-techniques',
  'pranayama-meditation-mastery',
]);

export const NON_MEDICAL_COURSE_META: Record<string, NonMedicalCourseMeta> = {
  'dinacharya-gut-health-metabolism': {
    is_enquiry_only: true,
    fee_inr: 1799,
    fee_with_yoga_inr: 2099,
    fee_sek: 229,
    fee_with_yoga_sek: 269,
    guide_qualification: 'MD (Ayurveda) practitioner',
    description_paragraphs: [
      'Good digestion begins with a good daily rhythm. This three-month programme helps you build an Ayurvedic dinacharya (daily routine) around your own life, with simple practices for waking, eating, moving and winding down.',
      "Guided by an MD (Ayurveda) practitioner, you'll introduce changes step by step:",
      'The seasonal observance is important as the dinacharya may also vary to suit the ritucharya (seasonal routine).',
    ],
    stages: [
      {
        title: 'Reset',
        description:
          'Understand your current habits and establish regular meal and sleep routines, observe your body and identify what makes your gut feel good and what doesn’t.',
      },
      {
        title: 'Strengthen',
        description:
          'Add food practices, routine rituals and practices to support digestion and healthy metabolism.',
      },
      {
        title: 'Sustain',
        description: 'Adapt your routine to the season and make it last.',
      },
    ],
    closing_note:
      'Small daily habits, practised consistently, for a lighter and more balanced you.',
    medical_disclaimer:
      'This is a wellness programme and does not replace medical diagnosis or treatment.',
    yoga_addon: {
      schedule: '1 hour, once a week',
      focus:
        'Live yoga sessions concentrating on improving and supporting your metabolic strength and digestive abilities.',
    },
  },
  'dinacharya-better-skin-health': {
    is_enquiry_only: true,
    fee_inr: 2399,
    fee_with_yoga_inr: 2899,
    fee_sek: 299,
    fee_with_yoga_sek: 369,
    guide_qualification: 'Qualified Ayurvedic practitioner (BAMS, MD Ayurveda)',
    description_paragraphs: [
      "Healthy-looking skin begins with how you live each day. This four-month guided programme helps you build a Dinacharya, the Ayurvedic daily routine, suited to your constitution, season and lifestyle. With simple practices for waking, cleansing, self-massage, food, movement and sleep, you'll learn to care for your skin from within and without, one sustainable habit at a time. Guidance is rooted in classical Ayurveda and led by a qualified Ayurvedic practitioner (BAMS, MD Ayurveda).",
      'The seasonal observance, the type of skin, sensitivities and allergens for the skin are equally important as the dinacharya for the skin may also vary according to the above factors.',
    ],
    medical_disclaimer:
      'Designed to support skin wellness; it is not a substitute for medical diagnosis or treatment.',
    yoga_addon: {
      schedule: '30 minutes, once a week',
      focus:
        'Facial yoga, breathing and yoga asanas that catalyse improving your skin health and complexion.',
    },
  },
  'eating-and-drinking-etiquettes-ayurveda': {
    is_enquiry_only: true,
    fee_inr: 399,
    fee_with_yoga_inr: null,
    fee_sek: 49,
    fee_with_yoga_sek: null,
    guide_qualification: null,
    description_paragraphs: [
      "What you eat matters, and so does how you eat it. This one-month programme introduces you to Ayurveda's time-tested guidance on mindful eating and drinking: when to eat, how much, in what manner and surroundings, how and when to drink water, and which food combinations are best avoided.",
      "Through simple, practical steps that fit into modern routines, you'll learn to listen to your hunger and thirst urges, respect your digestive fire (Agni) and the digestive catalyst (Samana vayu) and build habits that support comfortable digestion and overall well-being. It's ideal for busy professionals, families and anyone who wants a healthier relationship with food.",
    ],
    closing_note: 'Small changes at every meal, lasting benefits for life.',
    yoga_addon: null,
    medical_disclaimer: null,
  },
  'cooking-the-ayurveda-way': {
    is_enquiry_only: true,
    fee_inr: 399,
    fee_with_yoga_inr: null,
    fee_sek: 49,
    fee_with_yoga_sek: null,
    is_monthly_fee: true,
    guide_qualification: 'Ayurveda doctor (BAMS, MD Ayurveda)',
    description_paragraphs: [
      "Bring the wisdom of Ayurveda into your everyday kitchen. This regular subscription offers simple, wholesome recipes that follow the seasons, support digestion and suit different body constitutions (prakriti). You'll learn how and why to choose ingredients, use spices with purpose, combine foods mindfully and adapt familiar dishes to your needs. Guided by an Ayurveda doctor (BAMS, MD Ayurveda), each session turns classical principles into practical cooking you can enjoy at home, wherever you live.",
      'The recipes and cooking methods depend on the quality of utensils, seasonal variations, individual tolerance and preferences. Hence, you’ll be guided through these vital nuances of cooking.',
      'Get videos and recipes on subscription for healthier, better and mindful cooking.',
    ],
    closing_note: 'Subscribe and make your kitchen your first step towards balance.',
    yoga_addon: null,
    medical_disclaimer: null,
  },
  'busy-life-find-calm-ayurveda-yoga': {
    is_enquiry_only: true,
    fee_inr: 4799,
    fee_with_yoga_inr: 5299,
    fee_sek: 599,
    fee_with_yoga_sek: 669,
    guide_qualification: null,
    description_paragraphs: [
      "Does your day feel like one long rush? Focused majorly on your mental and emotional health, this six-month journey helps you slow down and make room for calm, without stepping away from your responsibilities. Through simple Ayurvedic principles of rejuvenation (Rasayana) and mental well-being (Mano swasthya), mindful living, gentle yoga, breathing and relaxation movements, you'll build habits that fit into real life. Month by month, learn to pause, rest better and feel more balanced, one small step at a time.",
    ],
    closing_note: 'Start where you are. Find your calm.',
    yoga_addon: {
      schedule: '1 hour, once a week',
      focus:
        'Pranayama and yoga stretches that can help you with quick rejuvenation and instant relaxation during your busy day.',
    },
    medical_disclaimer: null,
  },
  'ayurveda-yoga-menopausal-disturbances': {
    is_enquiry_only: true,
    fee_inr: 1999,
    fee_with_yoga_inr: 2599,
    fee_sek: 249,
    fee_with_yoga_sek: 329,
    guide_qualification: null,
    description_paragraphs: [
      'Menopause is a natural transition, but hot flushes, disturbed sleep, mood swings, fatigue and weight changes can make it feel overwhelming. This programme combines Ayurveda and yoga to help you manage these changes with more comfort and confidence.',
    ],
    what_you_get_label: 'Over 4 months, you will receive:',
    what_you_get: [
      'Guidance on a daily routine (Dinacharya) and diet suited to your body and mental constitution.',
      'Gentle yoga, breathing, stretches and relaxation practices for calm, sleep, emotional balance, hormonal balance, strength and flexibility.',
      'Simple Ayurvedic self-care practices ranging from regular eating habits to rituals like regular foot massage, head massage, etc., that fit into a busy day.',
    ],
    closing_note: 'Feel more balanced, rested and at home in your body.',
    medical_disclaimer:
      'This programme supports, and does not replace, medical care.',
    yoga_addon: {
      schedule: '1 hour, once a week',
      focus:
        'Breathing techniques for mental and emotional balance, and yoga postures and stretches to support a fit and healthy hormonal and reproductive system.',
    },
  },
  '21-day-challenge-ayurveda-lifestyle': {
    is_enquiry_only: true,
    fee_inr: 599,
    fee_with_yoga_inr: 899,
    fee_sek: 79,
    fee_with_yoga_sek: 149,
    guide_qualification: 'Ayurveda doctor',
    description_paragraphs: [
      'Curious about Ayurveda but not sure where to start? Over 21 days, you’ll bring simple, practical habits into your everyday life, from your morning routine to mindful eating, movement and restful sleep. With step-by-step guidance from an Ayurveda doctor, you’ll try one small change at a time and discover what suits your body and schedule. No prior experience needed, just a willingness to begin and experience the magical adaptation of the Vedic wisdom into your modern, evolving routine.',
    ],
    yoga_addon: {
      schedule: '1 hour, once a week',
      focus:
        'Regular and mandatory Sukshma vyayama for joint health, stretches for muscular flexibility, and 7-day Surya Namaskara for overall body healing and rejuvenation.',
    },
    medical_disclaimer: null,
  },
};

export function enrichCourseMeta(course: ServiceItem): ServiceItem {
  const meta = NON_MEDICAL_COURSE_META[course.slug];
  if (!meta) return course;

  // Prefer database values whenever the API provides those columns (including explicit null for "no yoga option").
  // Fall back to meta only when a column is absent (undefined) or base fee_inr is missing/zero.
  return {
    ...course,
    fee_inr:
      typeof course.fee_inr === 'number' && course.fee_inr > 0
        ? course.fee_inr
        : meta.fee_inr,
    fee_with_yoga_inr:
      course.fee_with_yoga_inr !== undefined
        ? course.fee_with_yoga_inr
        : meta.fee_with_yoga_inr,
    fee_sek:
      course.fee_sek !== undefined && course.fee_sek !== null
        ? course.fee_sek
        : meta.fee_sek,
    fee_with_yoga_sek:
      course.fee_with_yoga_sek !== undefined
        ? course.fee_with_yoga_sek
        : meta.fee_with_yoga_sek,
    is_enquiry_only: course.is_enquiry_only ?? meta.is_enquiry_only,
    guide_qualification: course.guide_qualification ?? meta.guide_qualification ?? null,
    description_paragraphs: course.description_paragraphs ?? meta.description_paragraphs,
    stages: course.stages ?? meta.stages,
    what_you_get_label: course.what_you_get_label ?? meta.what_you_get_label ?? null,
    what_you_get: course.what_you_get ?? meta.what_you_get,
    closing_note: course.closing_note ?? meta.closing_note ?? null,
    yoga_addon: course.yoga_addon ?? meta.yoga_addon ?? null,
    medical_disclaimer: course.medical_disclaimer ?? meta.medical_disclaimer ?? null,
  };
}

export function isEnquiryCourse(course: ServiceItem | null | undefined): boolean {
  if (!course) return false;
  return Boolean(
    course.is_enquiry_only ||
      course.sub_category === 'non_medical' ||
      course.fee_inr <= 0 ||
      course.slug in NON_MEDICAL_COURSE_META
  );
}

export function isLegacyNonMedicalCourse(course: ServiceItem): boolean {
  if (course.category !== 'course') return false;
  if (LEGACY_NON_MEDICAL_SLUGS.has(course.slug)) return true;
  return (
    (course.sub_category === 'non_medical' ||
      course.sub_category === 'yoga_techniques' ||
      course.sub_category === 'pranayama') &&
    !(course.slug in NON_MEDICAL_COURSE_META)
  );
}

export function hasYogaFeeOption(course: ServiceItem): boolean {
  return (
    (typeof course.fee_with_yoga_inr === 'number' && course.fee_with_yoga_inr > 0) ||
    (typeof course.fee_with_yoga_sek === 'number' && course.fee_with_yoga_sek > 0)
  );
}

export function isMonthlyCourseFee(course: ServiceItem): boolean {
  return (
    course.billing_type === 'monthly' ||
    Boolean(NON_MEDICAL_COURSE_META[course.slug]?.is_monthly_fee)
  );
}

export function getCoursePrice(
  course: ServiceItem,
  region: PricingRegion,
  yogaChoice: YogaChoice = 'only'
): number | null {
  const canUseYoga = yogaChoice === 'with_yoga' && hasYogaFeeOption(course);
  if (region === 'sweden') {
    const val = canUseYoga ? course.fee_with_yoga_sek : course.fee_sek;
    return typeof val === 'number' && val > 0 ? val : null;
  }
  const val = canUseYoga ? course.fee_with_yoga_inr : course.fee_inr;
  return typeof val === 'number' && val > 0 ? val : null;
}

export function formatCoursePrice(
  amount: number | null,
  region: PricingRegion,
  monthly = false
): string {
  if (amount === null || amount <= 0) return 'Fee on enquiry';
  const suffix = monthly ? '/month' : '';
  if (region === 'sweden') {
    return `${amount.toLocaleString('en-US')} SEK${suffix}`;
  }
  return `₹${amount.toLocaleString('en-IN')}${suffix}`;
}
