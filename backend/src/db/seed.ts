import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { pool, withTransaction } from './pool.js';

export async function seedDatabase() {
  await withTransaction(async (client) => {
    // 1. Seed default Admin user
    const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);
    await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'admin', TRUE)
       ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name`,
      [env.adminSeed.name, env.adminSeed.email.toLowerCase(), passwordHash]
    );

    // 2. Seed Site Settings
    await client.query(
      `INSERT INTO site_settings (id, brand_name, brand_short_code, tagline, support_email, support_phone, clinic_address)
       VALUES (1, $1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [
        env.brand.name,
        env.brand.shortCode,
        env.brand.tagline,
        env.brand.supportEmail,
        env.brand.supportPhone,
        env.brand.clinicAddress,
      ]
    );

    // 3. Seed Practitioners (configurable placeholders without fabricated credentials)
    const { rows: existingPractitioners } = await client.query('SELECT id, full_name FROM practitioners');
    let doctorId: string;
    let yogaLeadId: string;
    let breathLeadId: string;

    if (existingPractitioners.length === 0) {
      const p1 = await client.query(
        `INSERT INTO practitioners (full_name, role_type, title_subtitle, specialization, bio, languages, image_url, display_order)
         VALUES ($1, 'ayurveda_doctor', $2, $3, $4, $5, $6, 1) RETURNING id`,
        [
          'Dr. Aarav Sharma (Lead Ayurveda Physician — Profile Configurable)',
          'Ayurveda Consultation & Digital Case File Lead',
          'Prakriti Evaluation, Lifestyle Medicine & Clinical Follow-ups',
          'Conducts structured online Ayurveda consultations using the AHL digital case-file framework, integrating classical dietary, daily routine (Dinacharya), and therapeutic guidance. Update verified registration details from the Admin Dashboard.',
          'English, Hindi',
          '/images/ayurveda-consultation.jpg',
        ]
      );
      const p2 = await client.query(
        `INSERT INTO practitioners (full_name, role_type, title_subtitle, specialization, bio, languages, image_url, display_order)
         VALUES ($1, 'yoga_instructor', $2, $3, $4, $5, $6, 2) RETURNING id`,
        [
          'Ananya Nair (Senior Yoga Mentor — Profile Configurable)',
          'Therapeutic, Restorative & Alignment Yoga Instructor',
          'Beginner Foundations, Mobility, Chair Yoga & Therapeutic Protocols',
          'Leads live Google Meet yoga sessions emphasizing joint-safe biomechanics, breath awareness, and restorative pacing tailored to beginners, seniors, and consultation-guided therapeutic groups.',
          'English, Hindi, Malayalam',
          '/images/yoga-posture.jpg',
        ]
      );
      const p3 = await client.query(
        `INSERT INTO practitioners (full_name, role_type, title_subtitle, specialization, bio, languages, image_url, display_order)
         VALUES ($1, 'both', $2, $3, $4, $5, $6, 3) RETURNING id`,
        [
          'Rohan Kulkarni (Pranayama & Classical Yoga Faculty — Profile Configurable)',
          'Pranayama, Meditation & Stress Regulation Specialist',
          'Pranayama, Guided Meditation & Sports Recovery',
          'Guides morning breathwork, nervous-system down-regulation, and classical yoga technique courses for clinicians, students, and everyday practitioners.',
          'English, Hindi, Marathi',
          '/images/pranayama-meditation.jpg',
        ]
      );
      doctorId = p1.rows[0].id;
      yogaLeadId = p2.rows[0].id;
      breathLeadId = p3.rows[0].id;
    } else {
      doctorId = existingPractitioners[0].id;
      yogaLeadId = existingPractitioners[1]?.id || doctorId;
      breathLeadId = existingPractitioners[2]?.id || doctorId;
    }

    // 4. Seed Unified Services Catalog
    const servicesData = [
      // --- AYURVEDA CONSULTATIONS ---
      {
        slug: 'initial-ayurveda-consultation',
        title: 'Initial Ayurveda Consultation & Prakriti Case File',
        category: 'ayurveda',
        sub_category: 'consultation',
        audience_tag: 'First-Time Patients',
        short_description: 'Comprehensive 1-on-1 online video consultation with structured AHL medical case file and first-time Prakriti assessment.',
        full_description: 'A thorough clinical intake covering Prakriti (constitution), Vikriti (current imbalance), digestion, sleep, stress markers, and lifestyle patterns. Includes a structured AHL digital case file and post-consultation guidance delivered via WhatsApp and Email.',
        image_url: '/images/ayurveda-consultation.jpg',
        fee_inr: 950,
        billing_type: 'one_time',
        duration_label: '45 mins · Online Video',
        eligibility: 'Open to adults & guardian-accompanied minors',
        schedule_summary: 'By Appointment Slot (Mon–Sat)',
        curriculum: [],
        highlights: [
          'Digital AHL Case File creation',
          'First-time Prakriti evaluation review',
          'Prescription & diet plan via WhatsApp & Email',
          'Automated follow-up reminders',
        ],
        requires_slot: true,
        requires_health_form: true,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-ayurveda-care',
        is_featured: true,
        display_order: 1,
      },
      {
        slug: 'follow-up-ayurveda-consultation',
        title: 'Follow-Up Ayurveda Consultation',
        category: 'ayurveda',
        sub_category: 'follow_up',
        audience_tag: 'Returning Patients',
        short_description: 'Progress review linked to your existing AHL case file, symptom tracking, and updated care plan.',
        full_description: 'Designed for returning patients to review response to seasonal regimens, diet adjustments, and ongoing care protocols. Updated prescription notes are dispatched directly to your registered WhatsApp and Email.',
        image_url: '/images/ayurvedic-herbs.jpg',
        fee_inr: 600,
        billing_type: 'one_time',
        duration_label: '25 mins · Online Video',
        eligibility: 'Returning patients with prior consultation',
        schedule_summary: 'By Appointment Slot (Mon–Sat)',
        curriculum: [],
        highlights: [
          'Linked to your existing AHL Case File',
          'Progress & symptom comparison',
          'Updated care plan sent via WhatsApp & Email',
        ],
        requires_slot: true,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-ayurveda-followup',
        is_featured: false,
        display_order: 2,
      },
      {
        slug: 'therapeutic-yoga-clinical-assessment',
        title: 'Therapeutic Yoga Clinical Assessment',
        category: 'ayurveda',
        sub_category: 'therapeutic_intake',
        audience_tag: 'Required Before Therapeutic Yoga',
        short_description: 'Pre-yoga medical & Prakriti screening to customize safe postures for chronic pain, metabolic, or respiratory concerns.',
        full_description: 'Mandatory clinical triage before joining Therapeutic Yoga or Rehabilitation batches. Evaluates musculoskeletal boundaries, medical history, and dosha tendencies so your instructor receives safe posture modifications.',
        image_url: '/images/restorative-yoga.jpg',
        fee_inr: 1100,
        billing_type: 'one_time',
        duration_label: '45 mins · Doctor + Yoga Plan',
        eligibility: 'Recommended for chronic health conditions & recovery',
        schedule_summary: 'By Appointment Slot (Mon–Sat)',
        curriculum: [],
        highlights: [
          'Medical & movement safety screening',
          'AHL Case File + Posture contraindication notes',
          'Direct bridge into Therapeutic Yoga subscription',
        ],
        requires_slot: true,
        requires_health_form: true,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-therapeutic-intake',
        is_featured: true,
        display_order: 3,
      },

      // --- LIVE YOGA SESSIONS ---
      {
        slug: 'beginner-everyday-yoga',
        title: 'Beginner Yoga & Everyday Wellness',
        category: 'yoga',
        sub_category: 'subscription',
        audience_tag: 'All Beginners',
        short_description: 'Foundational posture alignment, gentle joint mobilization, and steady breathing via live Google Meet.',
        full_description: 'A welcoming daily live session designed for newcomers and everyday wellness seekers. Build steady posture habits, core stability, and sustainable energy without strain. Includes Google Meet link and AHL holistic community tips.',
        image_url: '/images/yoga-beginner.jpg',
        fee_inr: 1499,
        billing_type: 'monthly',
        duration_label: 'Monthly · 60 mins / session',
        eligibility: 'Open to beginners with general mobility',
        schedule_summary: 'Mon – Sat · 7:00 AM & 6:30 PM IST',
        curriculum: [],
        highlights: [
          'Live Google Meet interactive batch',
          'Step-by-step posture cues',
          'Automatic AHL Holistic Community access',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-beginner-yoga',
        is_featured: true,
        display_order: 4,
      },
      {
        slug: 'therapeutic-yoga',
        title: 'Therapeutic Yoga (Consultation-Led)',
        category: 'yoga',
        sub_category: 'therapeutic',
        audience_tag: 'Health Conditions',
        short_description: 'Condition-aware yoga practice guided by an initial health form and clinical consultation.',
        full_description: 'Specifically structured for individuals managing back/neck discomfort, hormonal imbalance, hypertension, or metabolic conditions. Combines your digital health intake with gentle, prop-supported live Google Meet sessions.',
        image_url: '/images/restorative-yoga.jpg',
        fee_inr: 2499,
        billing_type: 'monthly',
        duration_label: 'Monthly · 45 mins / session',
        eligibility: 'Requires health intake & consultation review',
        schedule_summary: 'Mon / Wed / Fri · 8:15 AM IST',
        curriculum: [],
        highlights: [
          'Consultation-led safety modifications',
          'Health intake saved to AHL Case File',
          'Live Google Meet small-group supervision',
        ],
        requires_slot: true,
        requires_health_form: true,
        requires_consultation_first: true,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-therapeutic-yoga',
        is_featured: true,
        display_order: 5,
      },
      {
        slug: 'meditation-and-pranayama',
        title: 'Meditation and Pranayama',
        category: 'yoga',
        sub_category: 'breathwork',
        audience_tag: 'All Levels',
        short_description: 'Classical breath regulation (Nadi Shodhana, Bhramari, Kapalbhati) and guided stillness.',
        full_description: 'Morning live practice dedicated to respiratory clarity, vagal tone, and mental steadiness. Ideal for doctors, students, and busy professionals seeking structured breath discipline before their workday.',
        image_url: '/images/pranayama-meditation.jpg',
        fee_inr: 1199,
        billing_type: 'monthly',
        duration_label: 'Monthly · 40 mins / session',
        eligibility: 'Open to all levels',
        schedule_summary: 'Mon – Sat · 6:15 AM IST',
        curriculum: [],
        highlights: [
          'Live Google Meet morning sanctuary',
          'Classical Pranayama progression',
          'Daily health & breath tips via community',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: breathLeadId,
        default_meet_link: 'https://meet.google.com/ahl-pranayama',
        is_featured: true,
        display_order: 6,
      },
      {
        slug: 'flexibility-and-mobility',
        title: 'Flexibility and Mobility',
        category: 'yoga',
        sub_category: 'mobility',
        audience_tag: 'Desk Workers & Movers',
        short_description: 'Targeted fascial release, hip-shoulder decompression, and functional spinal mobility.',
        full_description: 'Designed to counteract prolonged sitting and clinical shifts. Focuses on active range of motion, hamstring & thoracic opening, and resilient joint mechanics.',
        image_url: '/images/yoga-posture.jpg',
        fee_inr: 1499,
        billing_type: 'monthly',
        duration_label: 'Monthly · 50 mins / session',
        eligibility: 'Beginner to intermediate',
        schedule_summary: 'Tue / Thu / Sat · 7:30 PM IST',
        curriculum: [],
        highlights: [
          'Joint-by-joint mobility flows',
          'Live posture feedback on Google Meet',
          'Community wellness updates included',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-mobility-yoga',
        is_featured: false,
        display_order: 7,
      },
      {
        slug: 'restorative-yoga',
        title: 'Restorative Yoga',
        category: 'yoga',
        sub_category: 'restorative',
        audience_tag: 'Deep Recovery & Sleep',
        short_description: 'Supported floor postures using bolsters and blankets to calm the nervous system.',
        full_description: 'Slow, prop-assisted evening sequences engineered to ease muscular guarding, lower perceived fatigue, and prepare the mind for restorative sleep.',
        image_url: '/images/yoga-stress-nidra.jpg',
        fee_inr: 1599,
        billing_type: 'monthly',
        duration_label: 'Monthly · 50 mins / session',
        eligibility: 'Open to all, including fatigue recovery',
        schedule_summary: 'Mon / Wed / Fri · 8:00 PM IST',
        curriculum: [],
        highlights: [
          'Bolster & blanket supported poses',
          'Parasympathetic down-regulation',
          'Live Google Meet evening wind-down',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-restorative-yoga',
        is_featured: false,
        display_order: 8,
      },
      {
        slug: 'stress-management-yoga',
        title: 'Stress Management Yoga',
        category: 'yoga',
        sub_category: 'stress_care',
        audience_tag: 'Professionals & Clinicians',
        short_description: 'Mind-body resilience combining somatic movement, breath pacing, and Yoga Nidra.',
        full_description: 'Evidence-informed sequence for high-pressure schedules. Integrates gentle rhythmic movement with extended exhalation pranayama and guided Yoga Nidra relaxation.',
        image_url: '/images/yoga-alignment.jpg',
        fee_inr: 1599,
        billing_type: 'monthly',
        duration_label: 'Monthly · 45 mins / session',
        eligibility: 'Open to all working adults & students',
        schedule_summary: 'Tue / Thu / Sat · 6:30 PM IST',
        curriculum: [],
        highlights: [
          'Yoga Nidra & somatic release',
          'Practical daytime breath resets',
          'Google Meet live guidance',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: breathLeadId,
        default_meet_link: 'https://meet.google.com/ahl-stress-yoga',
        is_featured: false,
        display_order: 9,
      },
      {
        slug: 'personal-yoga-sessions',
        title: 'Personal Yoga Sessions (1-on-1)',
        category: 'yoga',
        sub_category: 'personal',
        audience_tag: 'Private Coaching',
        short_description: 'Dedicated one-on-one live session tailored around your schedule, anatomy, and goals.',
        full_description: 'Private 60-minute live Google Meet session with a dedicated instructor. Ideal for individualized pacing, specific posture goals, or flexible appointment times.',
        image_url: '/images/hero-sanctuary.jpg',
        fee_inr: 850,
        billing_type: 'per_session',
        duration_label: '60 mins · Private 1-on-1',
        eligibility: 'All levels',
        schedule_summary: 'Flexible Appointment Slot',
        curriculum: [],
        highlights: [
          '100% individualized posture plan',
          'Preferred date & time slot selection',
          'Direct WhatsApp & Email reminders',
        ],
        requires_slot: true,
        requires_health_form: true,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-personal-yoga',
        is_featured: false,
        display_order: 10,
      },
      {
        slug: 'geriatric-chair-yoga',
        title: 'Geriatric (Chair) Yoga',
        category: 'yoga',
        sub_category: 'geriatric',
        audience_tag: 'Older Adults & Seniors',
        short_description: 'Safe, seated and chair-assisted movements for balance, circulation, and joint comfort.',
        full_description: 'Thoughtfully paced for older adults and individuals who prefer seated or supported standing postures. Includes a brief health intake form for safe participation.',
        image_url: '/images/course-yoga-props.jpg',
        fee_inr: 1299,
        billing_type: 'monthly',
        duration_label: 'Monthly · 40 mins / session',
        eligibility: 'Seniors & limited-mobility adults (with health form)',
        schedule_summary: 'Mon / Wed / Fri · 10:00 AM IST',
        curriculum: [],
        highlights: [
          'Zero floor transitions required',
          'Health intake screened before joining',
          'Gentle breathing & balance drills',
        ],
        requires_slot: false,
        requires_health_form: true,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-chair-yoga',
        is_featured: false,
        display_order: 11,
      },
      {
        slug: 'corporate-yoga-wellness',
        title: 'Corporate Yoga for Teams',
        category: 'yoga',
        sub_category: 'corporate',
        audience_tag: 'Organizations & Clinics',
        short_description: 'Team desk-ergonomics, posture reset, and guided breathwork for workplaces.',
        full_description: 'Monthly live group subscription for organizations, hospitals, and remote teams. Includes dedicated Google Meet link for your organization and team attendance coordination.',
        image_url: '/images/hero-sanctuary.jpg',
        fee_inr: 9500,
        billing_type: 'monthly',
        duration_label: 'Monthly · Team Batch (up to 30)',
        eligibility: 'Companies, clinics & institutions',
        schedule_summary: 'Custom Team Schedule · 45 mins',
        curriculum: [],
        highlights: [
          'Dedicated organization Google Meet room',
          'Neck, back & eye-strain relief',
          'Monthly wellness tips for employees',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: true,
        trainer_id: breathLeadId,
        default_meet_link: 'https://meet.google.com/ahl-corporate-yoga',
        is_featured: false,
        display_order: 12,
      },
      {
        slug: 'yoga-for-teens',
        title: 'Yoga for Teens',
        category: 'yoga',
        sub_category: 'teens',
        audience_tag: 'Ages 13 – 18 (Guardian Consent)',
        short_description: 'Posture, focus, exam-stress breathwork, and athletic coordination for teenagers.',
        full_description: 'Engaging, structured sessions helping teenagers build healthy spinal posture, emotional focus, and screen-free breathing routines. Enrolment includes mandatory parent/guardian consent.',
        image_url: '/images/yoga-posture.jpg',
        fee_inr: 1199,
        billing_type: 'monthly',
        duration_label: 'Monthly · 45 mins / session',
        eligibility: 'Ages 13–18 with parent/guardian consent',
        schedule_summary: 'Tue / Thu / Sat · 5:00 PM IST',
        curriculum: [],
        highlights: [
          'Verified parent/guardian consent workflow',
          'Focus & study-stress breathing tools',
          'Live supportive peer batch on Google Meet',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: true,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-teens-yoga',
        is_featured: false,
        display_order: 13,
      },
      {
        slug: 'yoga-sports-rehabilitation',
        title: 'Yoga for Sports Health & Rehabilitation',
        category: 'yoga',
        sub_category: 'rehabilitation',
        audience_tag: 'Athletes & Injury Recovery',
        short_description: 'Mobility, eccentric control, and consultation-guided recovery after sports strain or illness.',
        full_description: 'Bridges sports performance and safe rehabilitation. Includes an initial consultation and health/sport goals intake so sessions support tissue recovery without overload.',
        image_url: '/images/yoga-athletic.jpg',
        fee_inr: 2199,
        billing_type: 'monthly',
        duration_label: 'Monthly · 50 mins / session',
        eligibility: 'Athletes & post-injury recovery (health form required)',
        schedule_summary: 'Tue / Thu / Sat · 7:00 AM IST',
        curriculum: [],
        highlights: [
          'Sport-specific & recovery goal intake',
          'Consultation-guided safe progression',
          'Breath efficiency & core stability',
        ],
        requires_slot: true,
        requires_health_form: true,
        requires_consultation_first: true,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: breathLeadId,
        default_meet_link: 'https://meet.google.com/ahl-sports-rehab',
        is_featured: false,
        display_order: 14,
      },

      // --- COURSES & WORKSHOPS ---
      {
        slug: 'ayurveda-for-bams-students',
        title: 'Ayurveda for BAMS Students: Clinical Case-Taking & Samhita Practice',
        category: 'course',
        sub_category: 'bams',
        audience_tag: 'Medical & BAMS Students',
        short_description: 'Bridge classical Samhita Siddhanta with structured digital patient case-taking and Prakriti-Vikriti analysis.',
        full_description: 'Designed specifically for BAMS undergraduates, interns, and Ayurvedic physicians transitioning into structured online clinical practice. Covers Nidan Panchaka documentation, AHL case-file methodology, and integrative lifestyle prescriptions.',
        image_url: '/images/ayurvedic-herbs-1.jpg',
        fee_inr: 4999,
        billing_type: 'one_time',
        duration_label: '6 Weeks · Weekend Live + Case Reviews',
        eligibility: 'BAMS Students, Interns & Ayurveda Graduates',
        schedule_summary: 'Sat & Sun · 4:00 PM – 6:00 PM IST',
        curriculum: [
          'Module 1: Clinical Ashtavidha & Dashavidha Pariksha online',
          'Module 2: Separating Prakriti from Vikriti in digital case files',
          'Module 3: Agni, Ama & Koshtha assessment workflows',
          'Module 4: Structuring Ahara, Vihara & ethical follow-ups',
          'Module 5: Integrating Therapeutic Yoga referrals safely',
        ],
        highlights: [
          'Designed for BAMS curriculum alignment',
          'Case-file documentation templates',
          'Live Q&A with senior Ayurveda faculty',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-bams-course',
        is_featured: true,
        display_order: 15,
      },
      {
        slug: 'ayurveda-for-non-medical-students',
        title: 'Ayurveda for Non-Medical Learners: Prakriti & Daily Living',
        category: 'course',
        sub_category: 'non_medical',
        audience_tag: 'General Wellness & Non-Medical',
        short_description: 'Clear, practical introduction to Doshas, Dinacharya, seasonal eating, and mindful home routines.',
        full_description: 'Translates authentic Ayurvedic wisdom into accessible everyday practice without overwhelming jargon. Ideal for wellness enthusiasts, yoga practitioners, and families building preventive health habits.',
        image_url: '/images/ayurvedic-herbs.jpg',
        fee_inr: 2999,
        billing_type: 'one_time',
        duration_label: '4 Weeks · Live Online',
        eligibility: 'Open to all learners (no medical background needed)',
        schedule_summary: 'Sundays · 11:00 AM – 1:00 PM IST',
        curriculum: [
          'Module 1: Panchamahabhuta & Tridosha fundamentals',
          'Module 2: Understanding your personal Prakriti tendencies',
          'Module 3: Dinacharya (daily rhythm) & Ritucharya (seasonal shifts)',
          'Module 4: Kitchen herbs, digestion & mindful eating',
        ],
        highlights: [
          'Zero prior medical background required',
          'Practical seasonal meal & routine guides',
          'Interactive Google Meet workshops',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-ayurveda-foundations',
        is_featured: true,
        display_order: 16,
      },
      {
        slug: 'classical-yoga-techniques',
        title: 'Yoga Techniques: Posture Biomechanics & Alignment',
        category: 'course',
        sub_category: 'yoga_techniques',
        audience_tag: 'Practitioners & Educators',
        short_description: 'Deep dive into foundational asana mechanics, prop adaptation, and breath-movement synchronization.',
        full_description: 'Elevate your personal practice or teaching foundation by studying anatomical alignment, safe modifications for diverse bodies, and classical sequencing principles.',
        image_url: '/images/course-yoga-props.jpg',
        fee_inr: 3499,
        billing_type: 'one_time',
        duration_label: '4 Weeks · 8 Live Sessions',
        eligibility: 'Minimum 3 months of basic yoga familiarity recommended',
        schedule_summary: 'Sat & Sun · 8:30 AM – 10:00 AM IST',
        curriculum: [
          'Module 1: Standing foundations & pelvic alignment',
          'Module 2: Spinal flexion, extension & safe twists',
          'Module 3: Prop intelligence (blocks, bolsters, chairs)',
          'Module 4: Designing balanced 45-minute sequences',
        ],
        highlights: [
          'Detailed alignment breakdowns',
          'Prop modification workshops',
          'Live posture feedback',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: yogaLeadId,
        default_meet_link: 'https://meet.google.com/ahl-yoga-techniques',
        is_featured: true,
        display_order: 17,
      },
      {
        slug: 'pranayama-meditation-mastery',
        title: 'Pranayama & Meditation Mastery Course',
        category: 'course',
        sub_category: 'pranayama',
        audience_tag: 'Clinicians & Seekers',
        short_description: 'Structured progressive training in classical Pranayama ratios, Bandhas, and Dharana.',
        full_description: 'Learn the physiology and classical discipline of breath regulation safely. Covers contraindications, respiratory pacing, and establishing a sustainable daily meditation habit.',
        image_url: '/images/yoga-alignment.jpg',
        fee_inr: 2499,
        billing_type: 'one_time',
        duration_label: '3 Weeks · 6 Live Sessions',
        eligibility: 'Open to all learners',
        schedule_summary: 'Wed & Sat · 6:30 PM IST',
        curriculum: [
          'Module 1: Diaphragmatic mechanics & thoracic awareness',
          'Module 2: Nadi Shodhana, Ujjayi & Bhramari protocols',
          'Module 3: Contraindications & therapeutic breath pacing',
          'Module 4: Guided Dharana & Yoga Nidra integration',
        ],
        highlights: [
          'Combines respiratory science & classical texts',
          'Guided audio/practice notes included',
          'Live faculty Q&A',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: breathLeadId,
        default_meet_link: 'https://meet.google.com/ahl-pranayama-course',
        is_featured: false,
        display_order: 18,
      },
      {
        slug: 'seasonal-ritucharya-workshop',
        title: 'Seasonal Ritucharya & Breath Masterclass',
        category: 'course',
        sub_category: 'workshop',
        audience_tag: 'Live Masterclass',
        short_description: 'Interactive 3-hour intensive on seasonal immunity, digestive balance, and daily breathing rituals.',
        full_description: 'An accessible weekend masterclass combining Ayurvedic seasonal regimen planning with a guided 45-minute restorative breath and mobility session.',
        image_url: '/images/hero-sanctuary.jpg',
        fee_inr: 799,
        billing_type: 'one_time',
        duration_label: '1 Day · 3 Hours Live',
        eligibility: 'Open to all',
        schedule_summary: 'Upcoming Weekend · 10:00 AM IST',
        curriculum: [
          'Part 1: Adapting diet & routine to seasonal dosha shifts',
          'Part 2: Guided Pranayama & gentle joint mobility',
          'Part 3: Live Q&A with Ayurveda & Yoga mentors',
        ],
        highlights: [
          'Actionable seasonal PDF guide',
          'Live interactive Q&A',
          'Direct Google Meet access upon booking',
        ],
        requires_slot: false,
        requires_health_form: false,
        requires_consultation_first: false,
        requires_guardian_consent: false,
        requires_company_details: false,
        trainer_id: doctorId,
        default_meet_link: 'https://meet.google.com/ahl-ritucharya-workshop',
        is_featured: false,
        display_order: 19,
      },
    ];

    const serviceMap: Record<string, string> = {};
    for (const s of servicesData) {
      const res = await client.query(
        `INSERT INTO services (
          slug, title, category, sub_category, audience_tag, short_description, full_description,
          image_url, fee_inr, billing_type, duration_label, eligibility, schedule_summary,
          curriculum, highlights, requires_slot, requires_health_form, requires_consultation_first,
          requires_guardian_consent, requires_company_details, trainer_id, default_meet_link,
          is_featured, is_active, display_order
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          $14::jsonb, $15::jsonb, $16, $17, $18, $19, $20, $21, $22, $23, TRUE, $24
        )
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title,
          image_url = EXCLUDED.image_url,
          updated_at = NOW()
        RETURNING id`,
        [
          s.slug,
          s.title,
          s.category,
          s.sub_category,
          s.audience_tag,
          s.short_description,
          s.full_description,
          s.image_url,
          s.fee_inr,
          s.billing_type,
          s.duration_label,
          s.eligibility,
          s.schedule_summary,
          JSON.stringify(s.curriculum),
          JSON.stringify(s.highlights),
          s.requires_slot,
          s.requires_health_form,
          s.requires_consultation_first,
          s.requires_guardian_consent,
          s.requires_company_details,
          s.trainer_id,
          s.default_meet_link,
          s.is_featured,
          s.display_order,
        ]
      );
      serviceMap[s.slug] = res.rows[0].id;
    }

    // 5. Seed Availability Slots for the next 14 days
    const slotTimes = [
      { start: '09:30', end: '10:15' },
      { start: '11:30', end: '12:15' },
      { start: '16:30', end: '17:15' },
      { start: '18:30', end: '19:15' },
    ];
    for (let dayOffset = 1; dayOffset <= 14; dayOffset++) {
      const dateObj = new Date();
      dateObj.setDate(dateObj.getDate() + dayOffset);
      if (dateObj.getDay() === 0) continue; // Mon-Sat
      const dateStr = dateObj.toISOString().slice(0, 10);

      for (const slot of slotTimes) {
        await client.query(
          `INSERT INTO availability_slots (category, practitioner_id, slot_date, start_time, end_time, max_capacity)
           VALUES ('ayurveda', $1, $2::date, $3::time, $4::time, 1)
           ON CONFLICT (slot_date, start_time, practitioner_id, category) DO NOTHING`,
          [doctorId, dateStr, slot.start, slot.end]
        );
        await client.query(
          `INSERT INTO availability_slots (category, practitioner_id, slot_date, start_time, end_time, max_capacity)
           VALUES ('yoga', $1, $2::date, $3::time, $4::time, 1)
           ON CONFLICT (slot_date, start_time, practitioner_id, category) DO NOTHING`,
          [yogaLeadId, dateStr, slot.start, slot.end]
        );
      }
    }

    // 6. Seed Blogs
    const blogsData = [
      {
        slug: 'prakriti-vs-vikriti-clinical-overview',
        title: 'Prakriti vs. Vikriti: A Practical Clinical Framework for Modern Healthcare',
        category: 'ayurveda',
        target_audience: 'Doctors & BAMS Students',
        excerpt: 'Why separating constitutional baseline (Prakriti) from presenting imbalance (Vikriti) improves personalized lifestyle and dietary guidance.',
        content: `In classical Ayurvedic clinical reasoning, Prakriti represents an individual's lifelong physiological baseline established at birth, whereas Vikriti reflects dynamic doshic shifts driven by diet, sleep, climate, and occupational stress.\n\nFor physicians and BAMS students, documenting both separately inside a structured digital case file prevents mistaking temporary Vata aggravation (such as travel-induced insomnia or dryness) for constitutional Vata Prakriti.\n\nKey Clinical Takeaways:\n1. Assess lifelong structural traits (frame, thermal preference, digestive baseline) before evaluating current complaints.\n2. Pair subjective questionnaires with objective clinical dialogue during online video consultations.\n3. Use Prakriti awareness purely as an educational and preventive guide—always anchor treatment plans in verified medical assessment.`,
        cover_image: '/images/ayurveda-consultation.jpg',
        author_name: 'AHL Clinical Editorial Desk',
        read_time_minutes: 6,
      },
      {
        slug: 'dinacharya-circadian-rhythms-ayurveda',
        title: 'Dinacharya and Circadian Biology: Daily Habits Backed by Rhythm',
        category: 'ayurveda',
        target_audience: 'General Wellness Enthusiasts',
        excerpt: 'Simple morning and mealtime anchors from Ayurveda that align seamlessly with modern sleep and digestive science.',
        content: `Dinacharya—Ayurveda's daily routine—does not require rigid rituals. At its core, it encourages aligning waking, primary meals, movement, and sleep with natural light and metabolic peaks.\n\nPractical Starting Anchors:\n• Wake consistently near sunrise and hydrate with warm water.\n• Schedule your largest, balanced meal near midday when digestive capacity (Pitta-Agni window) is strongest.\n• Step away from bright screens 45 minutes before sleep and practice 5 minutes of slow nasal breathing.`,
        cover_image: '/images/blog-dinacharya.jpg',
        author_name: 'AHL Wellness Editorial Desk',
        read_time_minutes: 4,
      },
      {
        slug: 'therapeutic-yoga-vs-general-classes',
        title: 'Why Therapeutic Yoga Begins with a Health Intake and Consultation',
        category: 'yoga',
        target_audience: 'Patients, Doctors & Yoga Seekers',
        excerpt: 'How pre-session medical screening protects joints, blood pressure, and recovery when practicing yoga online.',
        content: `Not every posture suits every body at every stage of recovery. While general everyday yoga builds mobility and stamina safely for healthy adults, therapeutic and post-rehabilitation yoga requires clinical context.\n\nWhen a subscriber completes a concise health intake and consultation first, instructors know immediately whether to substitute deep spinal flexion, avoid inversions, or emphasize supported restorative props over Google Meet.`,
        cover_image: '/images/yoga-alignment.jpg',
        author_name: 'AHL Yoga Faculty Desk',
        read_time_minutes: 5,
      },
      {
        slug: 'pranayama-autonomic-balance',
        title: 'Slow Nasal Pranayama and Autonomic Calm: A Beginner Guide',
        category: 'yoga',
        target_audience: 'All Readers & Healthcare Professionals',
        excerpt: 'How gentle lengthened exhalations and Nadi Shodhana support mental clarity without strain.',
        content: `Breathwork does not need intense retention to be effective. Classical texts emphasize effortless, unforced nasal breathing (Sukha Purvaka) before advanced ratios.\n\nStart with 6 rounds of balanced 4-count inhalation and 6-count exhalation seated upright with relaxed shoulders. Notice how extending the exhale gently cues the parasympathetic nervous system.`,
        cover_image: '/images/yoga-stress-nidra.jpg',
        author_name: 'AHL Yoga Faculty Desk',
        read_time_minutes: 4,
      },
    ];

    for (const b of blogsData) {
      await client.query(
        `INSERT INTO blogs (slug, title, category, target_audience, excerpt, content, cover_image, author_name, read_time_minutes, is_published)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
         ON CONFLICT (slug) DO NOTHING`,
        [b.slug, b.title, b.category, b.target_audience, b.excerpt, b.content, b.cover_image, b.author_name, b.read_time_minutes]
      );
    }

    // 7. Seed Upcoming Workshops & Events
    const eventsData = [
      {
        slug: 'seasonal-ritucharya-live-workshop',
        title: 'Seasonal Diet & Ritucharya Workshop',
        event_type: 'Ayurveda Workshop',
        daysAhead: 10,
        time_label: '10:00 AM – 1:00 PM IST',
        mode: 'Online · Google Meet',
        fee_inr: 799,
        description: 'Practical seasonal routine planning, digestive care, and gentle breathwork led by our Ayurveda and Yoga faculty.',
        linked_service_id: serviceMap['seasonal-ritucharya-workshop'] || null,
      },
      {
        slug: 'live-pranayama-masterclass-event',
        title: 'Live Pranayama & Nervous System Masterclass',
        event_type: 'Breathwork Masterclass',
        daysAhead: 17,
        time_label: '6:30 PM – 8:00 PM IST',
        mode: 'Online · Google Meet',
        fee_inr: 2499,
        description: 'Guided deep-dive into classical Nadi Shodhana, Bhramari, and evening Yoga Nidra protocols.',
        linked_service_id: serviceMap['pranayama-meditation-mastery'] || null,
      },
      {
        slug: 'bams-clinical-case-symposium',
        title: 'BAMS Clinical Case-Taking & Prakriti Symposium',
        event_type: 'Academic Seminar',
        daysAhead: 24,
        time_label: '4:00 PM – 6:00 PM IST',
        mode: 'Online · Google Meet',
        fee_inr: 4999,
        description: 'Orientation and interactive clinical case discussion for BAMS students, interns, and integrative clinicians.',
        linked_service_id: serviceMap['ayurveda-for-bams-students'] || null,
      },
    ];

    for (const ev of eventsData) {
      const evDate = new Date();
      evDate.setDate(evDate.getDate() + ev.daysAhead);
      await client.query(
        `INSERT INTO events (slug, title, event_type, event_date, time_label, mode, fee_inr, description, linked_service_id, is_published)
         VALUES ($1, $2, $3, $4::date, $5, $6, $7, $8, $9, TRUE)
         ON CONFLICT (slug) DO NOTHING`,
        [
          ev.slug,
          ev.title,
          ev.event_type,
          evDate.toISOString().slice(0, 10),
          ev.time_label,
          ev.mode,
          ev.fee_inr,
          ev.description,
          ev.linked_service_id,
        ]
      );
    }
  });

  console.log('Database seeded successfully.');
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}
