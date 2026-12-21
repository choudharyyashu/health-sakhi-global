import { COMPANY_INFO, FOUNDER_INFO } from '../config/company';

export const POLICY_DOCUMENTS = [
  {
    id: 'privacy-policy',
    number: 1,
    title: 'Privacy Policy',
    category: 'DPDP & Privacy',
    summary: 'Explains what personal data is collected, why it is processed, and how it is protected under the DPDP Act 2023.',
    sections: [
      {
        heading: '1. Purpose & Data Minimisation',
        body: 'HealthSakhi / Health2App™ operates on data minimisation principles. Guest users can browse public health education libraries without creating an account. When you voluntarily register or save session history, we collect only your name, email address, and saved health education preferences.'
      },
      {
        heading: '2. Information We Do Not Ask For',
        body: 'Do not enter Aadhaar numbers, PAN, full residential addresses, exact dates of birth, hospital registration numbers, or identifiable prescriptions into ordinary educational searches.'
      },
      {
        heading: '3. Data Protection Contact',
        body: `For privacy questions or data rights requests, contact our Data Protection & Grievance Officer at ${COMPANY_INFO.dpoEmail} or ${COMPANY_INFO.grievanceEmail}.`
      }
    ]
  },
  {
    id: 'dpdp-consent-notice',
    number: 2,
    title: 'DPDP Consent Notice',
    category: 'DPDP & Privacy',
    summary: 'Itemised notice describing affirmative consent for AI-assisted educational search processing and withdrawal rights.',
    sections: [
      {
        heading: '1. Affirmative Consent',
        body: 'Before processing health questions through AI-assisted educational tools, we request clear affirmative consent confirming you are 18 years or older and understand that the platform provides educational information only.'
      },
      {
        heading: '2. Right to Withdraw Consent',
        body: 'You may withdraw consent at any time from My Privacy Centre or the DPDP section on the homepage. Withdrawing consent is as simple as giving it and immediately clears local session caches.'
      }
    ]
  },
  {
    id: 'terms-of-use',
    number: 3,
    title: 'Terms of Use',
    category: 'Governance',
    summary: 'Governs access to the digital health education platform, acceptable use, and intellectual property.',
    sections: [
      {
        heading: '1. Educational Platform Only',
        body: 'This platform is an independent digital health education library. It is not a hospital, online clinic, diagnostic laboratory, or telemedicine prescribing service.'
      },
      {
        heading: '2. User Responsibilities',
        body: 'Users must not rely on educational content as a substitute for in-person evaluation by a registered medical practitioner, and must seek immediate emergency care (108 / 112 in India) for urgent symptoms.'
      }
    ]
  },
  {
    id: 'medical-disclaimer',
    number: 4,
    title: 'Medical Disclaimer',
    category: 'Clinical Safety',
    summary: 'Clarifies that AI-assisted content is strictly educational and not a medical diagnosis, prescription, or treatment plan.',
    sections: [
      {
        heading: '1. No Diagnosis or Prescriptions',
        body: 'Health2App™ / HealthSakhi provides medical educational content and AI-assisted health information. It does not provide individual medical consultations, diagnosis, prescriptions, or personalised treatment plans.'
      },
      {
        heading: '2. Emergency Services',
        body: 'AI-generated information may contain errors or omissions. Always consult a registered medical practitioner before making medical decisions or changing treatment. In a medical emergency in India, call 108 or 112 immediately.'
      }
    ]
  },
  {
    id: 'ai-transparency-safety',
    number: 5,
    title: 'AI Transparency and Safety Policy',
    category: 'Clinical Safety',
    summary: 'Details how AI-assisted search operates, its clinical guardrails, and what functions are strictly blocked.',
    sections: [
      {
        heading: '1. Permitted Educational Functions',
        body: 'AI-assisted search may explain diseases, common symptoms, medicine side effects, laboratory terminology, medical guidelines, emergency warning signs, and suggest questions to ask your doctor.'
      },
      {
        heading: '2. Blocked Clinical Functions',
        body: 'The system is instructed never to diagnose an individual, recommend personal medicine doses, change existing prescriptions, confirm/reject a doctor’s diagnosis, or issue medical certificates.'
      }
    ]
  },
  {
    id: 'medical-editorial-policy',
    number: 6,
    title: 'Medical Editorial Policy',
    category: 'Clinical Safety',
    summary: 'Explains how medical educational content is authored, reviewed, and kept distinct from individual AI responses.',
    sections: [
      {
        heading: '1. Editorial Oversight',
        body: `Educational clinical cards and reference notes are curated and reviewed by ${FOUNDER_INFO.name} (${FOUNDER_INFO.registrationStatus}).`
      },
      {
        heading: '2. Distinction from Automated Output',
        body: 'Editorial review applies to the curated knowledge base documents approved in the admin library. Automated AI summaries generated during search are not individually reviewed in real time by a physician.'
      }
    ]
  },
  {
    id: 'data-retention-deletion',
    number: 7,
    title: 'Data Retention and Deletion Policy',
    category: 'DPDP & Privacy',
    summary: 'Publishes retention periods for guest sessions, registered user profiles, saved conversations, and audit logs.',
    sections: [
      {
        heading: '1. Guest Sessions',
        body: 'Guest browsing and disclaimer acknowledgements are stored only in your browser session and cleared when you close the session or click Purge Local Session Data.'
      },
      {
        heading: '2. Registered Accounts & Deletion',
        body: 'Registered patient profiles, saved conversations, and reports remain stored until you delete them via My Privacy Centre ("Request Deletion of My Data"), subject to statutory audit logging required by law.'
      }
    ]
  },
  {
    id: 'childrens-privacy',
    number: 8,
    title: "Children's Privacy Policy",
    category: 'DPDP & Privacy',
    summary: 'Age verification requirements and parental consent safeguards for minors under the DPDP Act 2023.',
    sections: [
      {
        heading: '1. Age Gate & Parental Consent',
        body: 'Users under 18 years of age must not submit personal health queries independently without verifiable parental or legal guardian supervision and consent.'
      },
      {
        heading: '2. No Profiling of Minors',
        body: 'We do not run behavioural advertising or third-party ad tracking targeting children.'
      }
    ]
  },
  {
    id: 'grievance-redressal',
    number: 9,
    title: 'Grievance Redressal Policy',
    category: 'Governance',
    summary: 'Explains how to submit a privacy or content grievance and how concerns are acknowledged and reviewed.',
    sections: [
      {
        heading: '1. How to Submit a Grievance',
        body: `You may submit a privacy concern directly through My Privacy Centre (for signed-in users) or by emailing ${COMPANY_INFO.grievanceEmail}.`
      },
      {
        heading: '2. Review Process',
        body: 'Every grievance receives a reference ID upon submission and is reviewed by our Data Protection & Grievance Officer in accordance with applicable statutory timelines under the DPDP Act 2023.'
      }
    ]
  },
  {
    id: 'cookie-tracking',
    number: 10,
    title: 'Cookie and Tracking Policy',
    category: 'DPDP & Privacy',
    summary: 'Documents essential local/session storage used for language, theme, and authentication without ad trackers.',
    sections: [
      {
        heading: '1. Essential Storage Only',
        body: 'We use browser localStorage and sessionStorage strictly for essential preferences such as selected language, theme mode, disclaimer acknowledgement, and authenticated session state.'
      },
      {
        heading: '2. No Third-Party Ad Trackers',
        body: 'We do not sell personal data or embed third-party advertising trackers.'
      }
    ]
  },
  {
    id: 'subscription-refund',
    number: 11,
    title: 'Subscription, Cancellation and Refund Policy',
    category: 'Governance',
    summary: 'Framework for optional educational library access, cancellation, and refund terms.',
    sections: [
      {
        heading: '1. Free Educational Access',
        body: 'Core health education libraries and category guides are currently accessible free of charge.'
      },
      {
        heading: '2. Paid Educational Services',
        body: 'Any future paid educational publishing or library subscriptions will clearly display pricing, billing cycle, cancellation steps, and refund eligibility prior to checkout.'
      }
    ]
  },
  {
    id: 'personal-data-rights',
    number: 12,
    title: 'Personal Data Rights Policy',
    category: 'DPDP & Privacy',
    summary: 'Covers right to access, correction, erasure, consent withdrawal, and statutory nomination.',
    sections: [
      {
        heading: '1. Your Five Core Rights',
        body: 'Under the DPDP Act 2023, you have the right to: (a) obtain a summary/export of your personal data, (b) correct inaccurate data, (c) request erasure of your account data, (d) withdraw consent, and (e) nominate another individual to exercise your rights in the event of death or incapacity.'
      },
      {
        heading: '2. Exercising Rights',
        body: 'All data rights actions are available directly in My Privacy Centre.'
      }
    ]
  },
  {
    id: 'medical-advertising-social',
    number: 13,
    title: 'Medical Advertising and Social Media Policy',
    category: 'Clinical Safety',
    summary: 'Aligns public communication with NMC ethical publicity guidelines (6 October 2026).',
    sections: [
      {
        heading: '1. Ethical Communication',
        body: 'All public educational posts, videos, and articles avoid patient solicitation, unverified superiority claims, fear-based advertising, and promotional patient testimonials.'
      },
      {
        heading: '2. Separation of Practice & Education',
        body: 'Public health education content is kept separate from commercial promotion of personal clinical practice.'
      }
    ]
  },
  {
    id: 'data-breach-response',
    number: 14,
    title: 'Data Breach Response Policy',
    category: 'Security',
    summary: 'Internal incident response, containment, and statutory notification procedures.',
    sections: [
      {
        heading: '1. Incident Containment & Assessment',
        body: 'Upon detecting any unauthorised access or personal data breach, technical teams immediately isolate affected credentials, preserve security logs, and assess impact.'
      },
      {
        heading: '2. Notification',
        body: 'Where required under the DPDP Act 2023 and Rules, affected users and the Data Protection Board are notified without undue delay with clear remediation steps.'
      }
    ]
  },
  {
    id: 'third-party-processing',
    number: 15,
    title: 'Third-Party Data Processing and Security Policy',
    category: 'Security',
    summary: 'Discloses hosting, database, and external AI service providers and contractual safeguards.',
    sections: [
      {
        heading: '1. Infrastructure & AI Providers',
        body: 'The platform uses cloud hosting (Netlify/Railway), MariaDB/MySQL storage, and external LLM APIs strictly to generate educational responses. Personal profile fields (name, email) are not attached to AI search prompts.'
      },
      {
        heading: '2. Security Safeguards',
        body: 'Transport encryption (HTTPS/TLS), hashed passwords, role-based admin access control, and rate limiting are enforced across API endpoints.'
      }
    ]
  }
];
