import { ServiceItem } from '../types';

export type YogaPricingRegion = 'india' | 'sweden';

// Exact same sessionStorage key & values used by CoursesPage.tsx
export const SHARED_REGION_STORAGE_KEY = 'courses_pricing_region';

export type YogaSessionGroup = 'general' | 'therapeutic';
export type YogaPriceUnit = 'month' | 'session' | 'enquiry';

export interface YogaSessionOption {
  duration: string;
  classesLabel: string;
  amount: number | null;
  unit: YogaPriceUnit;
}

export interface YogaSessionCatalogItem {
  slug: string;
  title: string;
  group: YogaSessionGroup;
  options: YogaSessionOption[];
}

export const INDIA_YOGA_SESSIONS: YogaSessionCatalogItem[] = [
  {
    slug: 'everyday-regular-yoga',
    title: 'Everyday Regular Yoga',
    group: 'general',
    options: [{ duration: '1 hour', classesLabel: '20 classes/month', amount: 1199, unit: 'month' }],
  },
  {
    slug: 'facial-yoga',
    title: 'Facial Yoga',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: '16 classes/month', amount: 699, unit: 'month' },
      { duration: '30 min', classesLabel: '16 classes/month', amount: 899, unit: 'month' },
    ],
  },
  {
    slug: 'pranayama-and-meditation',
    title: 'Pranayama and Meditation',
    group: 'general',
    options: [{ duration: '40 min', classesLabel: '20 classes/month', amount: 999, unit: 'month' }],
  },
  {
    slug: 'yoga-for-teens',
    title: 'Yoga for Teens',
    group: 'general',
    options: [{ duration: '40 min', classesLabel: '16 classes/month', amount: 1099, unit: 'month' }],
  },
  {
    slug: 'chair-yoga',
    title: 'Chair Yoga',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: '12 classes/month', amount: 599, unit: 'month' },
      { duration: '30 min', classesLabel: '12 classes/month', amount: 799, unit: 'month' },
    ],
  },
  {
    slug: 'desk-yoga-corporate-employees',
    title: 'Desk Yoga for Corporate Employees',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: '12 classes/month', amount: 799, unit: 'month' },
      { duration: '30 min', classesLabel: '12 classes/month', amount: 999, unit: 'month' },
    ],
  },
  {
    slug: 'yoga-for-seniors-geriatric',
    title: 'Yoga for Seniors (Geriatric Yoga)',
    group: 'general',
    options: [{ duration: '30 min', classesLabel: '16 classes/month', amount: 999, unit: 'month' }],
  },
  // Therapeutic Group (India)
  {
    slug: 'neuro-muscular-rehabilitation',
    title: 'Neuro-muscular Rehabilitation',
    group: 'therapeutic',
    options: [{ duration: '30 min', classesLabel: '16 classes/month', amount: 3499, unit: 'month' }],
  },
  {
    slug: 'cardiac-rehabilitation',
    title: 'Cardiac Rehabilitation',
    group: 'therapeutic',
    options: [{ duration: '30 min', classesLabel: '12 classes/month', amount: 2999, unit: 'month' }],
  },
  {
    slug: 'sports-rehabilitation',
    title: 'Sports Rehabilitation',
    group: 'therapeutic',
    options: [{ duration: '40 min', classesLabel: '16 classes/month', amount: 3999, unit: 'month' }],
  },
  {
    slug: 'cancer-rehabilitation',
    title: 'Cancer Rehabilitation',
    group: 'therapeutic',
    options: [{ duration: '30 min', classesLabel: '12 classes/month', amount: 2999, unit: 'month' }],
  },
  {
    slug: 'pcod-pcos',
    title: 'PCOD/PCOS',
    group: 'therapeutic',
    options: [{ duration: '40 min', classesLabel: '16 classes/month', amount: 1999, unit: 'month' }],
  },
  {
    slug: 'respiratory-rehabilitation',
    title: 'Respiratory Rehabilitation',
    group: 'therapeutic',
    options: [{ duration: '30 min', classesLabel: '16 classes/month', amount: 2499, unit: 'month' }],
  },
];

export const SWEDEN_YOGA_SESSIONS: YogaSessionCatalogItem[] = [
  {
    slug: 'everyday-regular-yoga',
    title: 'Everyday Regular Yoga',
    group: 'general',
    options: [{ duration: '1 hour', classesLabel: '20 classes/month', amount: 1199, unit: 'month' }],
  },
  {
    slug: 'facial-yoga',
    title: 'Facial Yoga',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: '16 classes/month', amount: 349, unit: 'month' },
      { duration: '30 min', classesLabel: '16 classes/month', amount: 599, unit: 'month' },
    ],
  },
  {
    slug: 'pranayama-and-meditation',
    title: 'Pranayama and Meditation',
    group: 'general',
    options: [{ duration: '30 min', classesLabel: '12 classes/month', amount: 699, unit: 'month' }],
  },
  {
    slug: 'yoga-for-teens',
    title: 'Yoga for Teens',
    group: 'general',
    options: [{ duration: '40 min', classesLabel: '8 classes/month', amount: 349, unit: 'month' }],
  },
  {
    slug: 'chair-yoga',
    title: 'Chair Yoga',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: '12 classes/month', amount: 399, unit: 'month' },
      { duration: '30 min', classesLabel: '12 classes/month', amount: 599, unit: 'month' },
    ],
  },
  {
    slug: 'desk-yoga-corporate-employees-wellness',
    title: 'Desk Yoga for Corporate Employees with Wellness Suggestions',
    group: 'general',
    options: [
      { duration: '15 min', classesLabel: 'As requested', amount: 59, unit: 'session' },
      { duration: '30 min', classesLabel: 'As needed', amount: 99, unit: 'session' },
    ],
  },
  {
    slug: 'yoga-for-seniors-geriatric',
    title: 'Yoga for Seniors (Geriatric Yoga)',
    group: 'general',
    options: [{ duration: '30 min', classesLabel: '16 classes/month', amount: null, unit: 'enquiry' }],
  },
  // Therapeutic Group (Sweden)
  {
    slug: 'therapeutic-yoga-consultation-followup',
    title: 'Therapeutic Yoga with Consultation and Follow-up',
    group: 'therapeutic',
    options: [{ duration: '1 hour', classesLabel: '16 classes/month', amount: 1699, unit: 'month' }],
  },
];

export function getYogaSessionsByRegion(region: YogaPricingRegion): YogaSessionCatalogItem[] {
  return region === 'sweden' ? SWEDEN_YOGA_SESSIONS : INDIA_YOGA_SESSIONS;
}

export function formatYogaSessionPrice(
  option: YogaSessionOption,
  region: YogaPricingRegion
): string {
  if (option.unit === 'enquiry' || option.amount === null || option.amount <= 0) {
    return 'Fee on enquiry';
  }
  const suffix = option.unit === 'session' ? '/session' : '/month';
  if (region === 'sweden') {
    return `${option.amount.toLocaleString('en-US')} SEK${suffix}`;
  }
  return `₹${option.amount.toLocaleString('en-IN')}${suffix}`;
}

export function readSharedRegion(): YogaPricingRegion {
  try {
    const saved = window.sessionStorage.getItem(SHARED_REGION_STORAGE_KEY);
    return saved === 'sweden' ? 'sweden' : 'india';
  } catch {
    return 'india';
  }
}

export function writeSharedRegion(region: YogaPricingRegion): void {
  try {
    window.sessionStorage.setItem(SHARED_REGION_STORAGE_KEY, region);
  } catch {
    // ignore storage errors
  }
}

// ==============================================================================
// Unified "Find Your Practice" catalog (11 programmes + 7 fee-sheet-only sessions)
// ==============================================================================

export interface UnifiedYogaCard {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  subtitleSwedenOnly?: string;
  group: YogaSessionGroup;
  levelTag: string;
  imageUrl: string | null;
  shortDescription: string;
  fullDescription: string;
  feeLabelOverride?: string;
  highlights?: string[];
  eligibility?: string | null;
  scheduleSummary?: string | null;
  instructorName?: string | null;
  feeSheetSlugIndia?: string;
  feeSheetSlugSweden?: string;
  service?: ServiceItem;
}

interface ProgrammeMergeConfig {
  titleOverride?: string;
  subtitle?: string;
  subtitleSwedenOnly?: string;
  group: YogaSessionGroup;
  feeLabelOverride?: string;
  feeSheetSlugIndia?: string;
  feeSheetSlugSweden?: string;
}

const PROGRAMME_MERGE_MAP: Record<string, ProgrammeMergeConfig> = {
  'beginner-everyday-yoga': {
    subtitle: 'Everyday Regular Yoga',
    group: 'general',
    feeSheetSlugIndia: 'everyday-regular-yoga',
    feeSheetSlugSweden: 'everyday-regular-yoga',
  },
  'meditation-and-pranayama': {
    group: 'general',
    feeSheetSlugIndia: 'pranayama-and-meditation',
    feeSheetSlugSweden: 'pranayama-and-meditation',
  },
  'geriatric-chair-yoga': {
    titleOverride: 'Yoga for Seniors (Geriatric Yoga)',
    group: 'general',
    feeSheetSlugIndia: 'yoga-for-seniors-geriatric',
    feeSheetSlugSweden: 'yoga-for-seniors-geriatric',
  },
  'corporate-yoga-wellness': {
    titleOverride: 'Corporate Desk Yoga',
    subtitleSwedenOnly: 'with Wellness Suggestions',
    group: 'general',
    feeLabelOverride: 'Listed Desk Yoga fee',
    feeSheetSlugIndia: 'desk-yoga-corporate-employees',
    feeSheetSlugSweden: 'desk-yoga-corporate-employees-wellness',
  },
  'yoga-for-teens': {
    group: 'general',
    feeSheetSlugIndia: 'yoga-for-teens',
    feeSheetSlugSweden: 'yoga-for-teens',
  },
  'flexibility-and-mobility': {
    group: 'general',
  },
  'restorative-yoga': {
    group: 'general',
  },
  'stress-management-yoga': {
    group: 'general',
  },
  'personal-yoga-sessions': {
    group: 'general',
  },
  'therapeutic-yoga': {
    group: 'therapeutic',
    feeSheetSlugSweden: 'therapeutic-yoga-consultation-followup',
  },
  'yoga-sports-rehabilitation': {
    group: 'therapeutic',
    feeSheetSlugIndia: 'sports-rehabilitation',
  },
};

export const STANDALONE_FEE_SHEET_CARDS: UnifiedYogaCard[] = [
  {
    id: 'sheet-facial-yoga',
    slug: 'facial-yoga',
    title: 'Facial Yoga',
    group: 'general',
    levelTag: 'Daily Wellness',
    imageUrl: null,
    shortDescription:
      'Gentle guided facial muscle toning, lymphatic stimulation, and breath-led relaxation.',
    fullDescription:
      'Gentle guided facial muscle toning, lymphatic stimulation, and breath-led relaxation tailored to your preferred session length.',
    feeSheetSlugIndia: 'facial-yoga',
    feeSheetSlugSweden: 'facial-yoga',
  },
  {
    id: 'sheet-chair-yoga',
    slug: 'chair-yoga',
    title: 'Chair Yoga',
    group: 'general',
    levelTag: 'Gentle & Supported',
    imageUrl: '/images/course-yoga-props.jpg',
    shortDescription:
      'Accessible seated and chair-assisted movements for mobility, posture, and joint comfort.',
    fullDescription:
      'Accessible seated and chair-assisted movements designed for gentle mobility, posture support, and everyday joint comfort.',
    feeSheetSlugIndia: 'chair-yoga',
    feeSheetSlugSweden: 'chair-yoga',
  },
  {
    id: 'sheet-neuro-muscular-rehab',
    slug: 'neuro-muscular-rehabilitation',
    title: 'Neuro-muscular Rehabilitation',
    group: 'therapeutic',
    levelTag: 'Therapeutic',
    imageUrl: '/images/yoga-alignment.jpg',
    shortDescription:
      'Guided therapeutic yoga supporting neuromuscular coordination, stability, and controlled movement.',
    fullDescription:
      'Guided therapeutic yoga supporting neuromuscular coordination, stability, and controlled movement. Please enquire for eligibility and onboarding.',
    feeSheetSlugIndia: 'neuro-muscular-rehabilitation',
  },
  {
    id: 'sheet-cardiac-rehab',
    slug: 'cardiac-rehabilitation',
    title: 'Cardiac Rehabilitation',
    group: 'therapeutic',
    levelTag: 'Therapeutic',
    imageUrl: null,
    shortDescription:
      'Gentle breath-led therapeutic practice designed around cardiac wellness and recovery pacing.',
    fullDescription:
      'Gentle breath-led therapeutic practice designed around cardiac wellness and recovery pacing. Please enquire for clinical screening and availability.',
    feeSheetSlugIndia: 'cardiac-rehabilitation',
  },
  {
    id: 'sheet-cancer-rehab',
    slug: 'cancer-rehabilitation',
    title: 'Cancer Rehabilitation',
    group: 'therapeutic',
    levelTag: 'Therapeutic',
    imageUrl: '/images/yoga-stress-nidra.jpg',
    shortDescription:
      'Restorative, supported movement and calm breathwork to assist comfort during and after recovery.',
    fullDescription:
      'Restorative, supported movement and calm breathwork to assist comfort, rest, and gentle resilience during and after recovery. Please enquire for guidance.',
    feeSheetSlugIndia: 'cancer-rehabilitation',
  },
  {
    id: 'sheet-pcod-pcos',
    slug: 'pcod-pcos',
    title: 'PCOD/PCOS',
    group: 'therapeutic',
    levelTag: 'Therapeutic',
    imageUrl: '/images/restorative-yoga.jpg',
    shortDescription:
      'Targeted therapeutic yoga supporting hormonal balance, pelvic mobility, and stress regulation.',
    fullDescription:
      'Targeted therapeutic yoga supporting hormonal balance, pelvic mobility, and stress regulation. Please enquire for batch details and guidance.',
    feeSheetSlugIndia: 'pcod-pcos',
  },
  {
    slug: 'respiratory-rehabilitation',
    id: 'sheet-respiratory-rehab',
    title: 'Respiratory Rehabilitation',
    group: 'therapeutic',
    levelTag: 'Therapeutic',
    imageUrl: '/images/pranayama-meditation.jpg',
    shortDescription:
      'Breath-focused therapeutic yoga supporting lung capacity, respiratory comfort, and calm pacing.',
    fullDescription:
      'Breath-focused therapeutic yoga supporting lung capacity, respiratory comfort, and calm pacing. Please enquire for consultation and batch details.',
    feeSheetSlugIndia: 'respiratory-rehabilitation',
  },
];

export const UNIFIED_YOGA_ORDER: string[] = [
  // Daily Wellness (11)
  'beginner-everyday-yoga',
  'meditation-and-pranayama',
  'facial-yoga',
  'chair-yoga',
  'geriatric-chair-yoga',
  'corporate-yoga-wellness',
  'yoga-for-teens',
  'flexibility-and-mobility',
  'restorative-yoga',
  'stress-management-yoga',
  'personal-yoga-sessions',
  // Therapeutic (7)
  'therapeutic-yoga',
  'yoga-sports-rehabilitation',
  'neuro-muscular-rehabilitation',
  'cardiac-rehabilitation',
  'cancer-rehabilitation',
  'pcod-pcos',
  'respiratory-rehabilitation',
];

export function buildUnifiedYogaCards(
  yogaServices: ServiceItem[],
  resolveInstructor: (svc: ServiceItem) => string
): UnifiedYogaCard[] {
  const programmeCards: UnifiedYogaCard[] = yogaServices.map((svc) => {
    const merge = PROGRAMME_MERGE_MAP[svc.slug];
    const group: YogaSessionGroup =
      merge?.group ||
      (svc.sub_category === 'therapeutic' || svc.sub_category === 'rehabilitation'
        ? 'therapeutic'
        : 'general');
    return {
      id: svc.id,
      slug: svc.slug,
      title: merge?.titleOverride || svc.title,
      subtitle: merge?.subtitle,
      subtitleSwedenOnly: merge?.subtitleSwedenOnly,
      group,
      levelTag: svc.audience_tag || (group === 'therapeutic' ? 'Therapeutic' : 'All Levels'),
      imageUrl: svc.image_url,
      shortDescription: svc.short_description,
      fullDescription: svc.full_description,
      feeLabelOverride: merge?.feeLabelOverride,
      highlights: svc.highlights,
      eligibility: svc.eligibility,
      scheduleSummary: svc.schedule_summary,
      instructorName: resolveInstructor(svc),
      feeSheetSlugIndia: merge?.feeSheetSlugIndia,
      feeSheetSlugSweden: merge?.feeSheetSlugSweden,
      service: svc,
    };
  });

  const existingSlugs = new Set(programmeCards.map((c) => c.slug));
  const combined = [
    ...programmeCards,
    ...STANDALONE_FEE_SHEET_CARDS.filter((c) => !existingSlugs.has(c.slug)),
  ];

  const orderIndex = (slug: string) => {
    const idx = UNIFIED_YOGA_ORDER.indexOf(slug);
    return idx === -1 ? UNIFIED_YOGA_ORDER.length : idx;
  };

  return combined.sort((a, b) => orderIndex(a.slug) - orderIndex(b.slug));
}

export function getCardRegionalFeeOptions(
  card: UnifiedYogaCard,
  region: YogaPricingRegion
): YogaSessionOption[] {
  const sheetSlug = region === 'sweden' ? card.feeSheetSlugSweden : card.feeSheetSlugIndia;
  if (!sheetSlug) return [];
  const found = getYogaSessionsByRegion(region).find((s) => s.slug === sheetSlug);
  return found ? found.options : [];
}

export function getCardDisplaySubtitle(
  card: UnifiedYogaCard,
  region: YogaPricingRegion
): string | undefined {
  if (region === 'sweden' && card.subtitleSwedenOnly) return card.subtitleSwedenOnly;
  return card.subtitle;
}

export function resolveEnquiryYogaCard(
  slug: string,
  yogaServices: ServiceItem[],
  region: YogaPricingRegion
): { card: UnifiedYogaCard; title: string; options: YogaSessionOption[] } | null {
  const cards = buildUnifiedYogaCards(yogaServices, () => '');
  // Match by unified card slug OR by underlying fee-sheet slug (for backwards compatibility)
  const matched =
    cards.find((c) => c.slug === slug) ||
    cards.find(
      (c) =>
        (region === 'sweden' ? c.feeSheetSlugSweden : c.feeSheetSlugIndia) === slug ||
        c.feeSheetSlugIndia === slug ||
        c.feeSheetSlugSweden === slug
    );
  if (!matched) return null;
  const sub = getCardDisplaySubtitle(matched, region);
  const fullTitle =
    region === 'sweden' && matched.subtitleSwedenOnly
      ? `${matched.title} ${matched.subtitleSwedenOnly}`
      : sub
        ? `${matched.title} (${sub})`
        : matched.title;
  return {
    card: matched,
    title: fullTitle,
    options: getCardRegionalFeeOptions(matched, region),
  };
}
