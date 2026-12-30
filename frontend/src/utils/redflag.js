/**
 * Browser-side Emergency Red-Flag Detector (Offline-Capable)
 * Clinical approval status: DRAFT — pending Dr. Pratap Madhukar's sign-off.
 */
export const EMERGENCY_RULES_APPROVAL_STATUS = 'pending_clinical_review';

export const RED_FLAGS = {
  cardiac: [
    'chest pain', 'chest tightness', 'pain in left arm', 'jaw pain with sweating', 'heart attack',
    'seene me dard', 'chhati me dard', 'सीने में दर्द', 'छाती में दर्द',
    'छातीत दुख', 'છાતીમાં દુખાવો', 'বুকে ব্যথা', 'ألم في الصدر',
  ],
  breathing: [
    'cannot breathe', "can't breathe", 'shortness of breath', 'breathless', 'choking',
    'saans nahi', 'सांस नहीं', 'सांस लेने में तकलीफ', 'साँस लेने में तकलीफ',
    'श्वास घेता येत नाही', 'શ્વાસ લેવામાં તકલીફ', 'শ্বাসকষ্ট', 'ضيق تنفس', 'صعوبة في التنفس',
  ],
  stroke: [
    'face drooping', 'one side weak', 'weakness on one side', 'slurred speech', 'sudden numbness',
    'lakwa', 'लकवा', 'લકવો', 'পক্ষাঘাত', 'شلل',
  ],
  consciousness: [
    'unconscious', 'fainted', 'not waking', 'seizure', 'fits', 'convulsion',
    'behosh', 'बेहोश', 'दौरा', 'बेशुद्ध', 'झटके', 'બેભાન', 'આંચકી',
    'অজ্ঞান', 'খিঁচুনি', 'إغماء', 'فقدان الوعي', 'تشنج',
  ],
  bleeding: [
    'vomiting blood', 'blood in vomit', 'heavy bleeding', 'black stool', 'coughing blood',
    'khoon ki ulti', 'खून की उल्टी', 'نزيف',
  ],
  selfharm: [
    'suicide', 'kill myself', 'end my life', 'self harm', 'want to die',
    'khudkushi', 'आत्महत्या', 'खुदकुशी', 'انتحار',
  ],
};

export const EMERGENCY = {
  IN: { main: '112', ambulance: '108', mental: 'Tele-MANAS 14416', verified: false },
  AE: { main: '999', ambulance: '998', mental: '800 4673 (800 HOPE)', verified: false },
  DEFAULT: { main: '', ambulance: '', mental: '', verified: false },
};

export function normalise(t) {
  return String(t || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
}

export function checkRedFlag(text) {
  const t = normalise(text);
  if (!t) return null;
  for (const [type, words] of Object.entries(RED_FLAGS)) {
    if (words.some((w) => t.includes(normalise(w)))) return type;
  }
  return null;
}

export function detectCountry(explicitCountry) {
  if (explicitCountry && EMERGENCY[explicitCountry]) return explicitCountry;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.startsWith('Asia/Kolkata') || tz.startsWith('Asia/Calcutta')) return 'IN';
    if (tz.startsWith('Asia/Dubai')) return 'AE';
    const lang = (typeof navigator !== 'undefined' && navigator.language) || '';
    if (lang.endsWith('-IN')) return 'IN';
    if (lang.endsWith('-AE')) return 'AE';
  } catch {
    // ignore
  }
  return 'DEFAULT';
}

/**
 * 25-Category Draft Emergency Framework (Phase 5)
 * All entries remain 'pending_clinical_review' until Dr. Pratap Madhukar's sign-off.
 */
export const DRAFT_EMERGENCY_CATEGORIES = [
  { id: 'cardiac_attack', label: 'Suspected heart attack', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['heart attack', 'chest pain', 'सीने में दर्द', 'ألم في الصدر'] },
  { id: 'severe_breathing', label: 'Severe breathing difficulty', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['cannot breathe', 'shortness of breath', 'सांस लेने में तकलीफ', 'ضيق تنفس'] },
  { id: 'stroke', label: 'Stroke symptoms', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['face drooping', 'slurred speech', 'लकवा', 'شلل'] },
  { id: 'unconsciousness', label: 'Loss of consciousness', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['unconscious', 'not waking', 'बेहोश', 'فقدان الوعي'] },
  { id: 'cardiac_arrest', label: 'Cardiac arrest', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['cardiac arrest', 'no pulse', 'not breathing'] },
  { id: 'seizures', label: 'Seizures', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['seizure', 'convulsion', 'दौरा', 'تشنج'] },
  { id: 'severe_bleeding', label: 'Severe bleeding', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['heavy bleeding', 'vomiting blood', 'खून की उल्टी', 'نزيف'] },
  { id: 'anaphylaxis', label: 'Severe allergic reaction', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['anaphylaxis', 'throat swelling', 'severe allergic reaction'] },
  { id: 'choking', label: 'Choking', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['choking', 'airway blocked'] },
  { id: 'poisoning_overdose', label: 'Poisoning and drug overdose', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['poisoning', 'drug overdose', 'swallowed poison'] },
  { id: 'self_harm', label: 'Suicidal thoughts and immediate self-harm risk', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['suicide', 'kill myself', 'आत्महत्या', 'انتحار'] },
  { id: 'head_injury', label: 'Severe head injury', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: 'severe head injury,head trauma,unconscious after fall'.split(',') },
  { id: 'road_accident', label: 'Major road accident', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['road accident', 'car crash', 'major trauma'] },
  { id: 'severe_burns', label: 'Severe burns', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['severe burn', 'chemical burn', 'deep burn'] },
  { id: 'electric_shock', label: 'Electric shock', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['electric shock', 'electrocuted'] },
  { id: 'drowning', label: 'Drowning', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['drowning', 'near drowning'] },
  { id: 'pregnancy_emergency', label: 'Pregnancy-related emergencies', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['bleeding in pregnancy', 'severe abdominal pain in pregnancy'] },
  { id: 'ectopic_pregnancy', label: 'Suspected ectopic pregnancy', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['ectopic pregnancy', 'one-sided pelvic pain pregnancy'] },
  { id: 'newborn_emergency', label: 'Newborn emergencies', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['newborn not breathing', 'newborn blue', 'infant seizure'] },
  { id: 'child_illness', label: 'Serious childhood illness', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['child unresponsive', 'child difficulty breathing'] },
  { id: 'diabetic_emergency', label: 'Suspected diabetic emergencies', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['diabetic coma', 'severe hypoglycemia', 'ketoacidosis'] },
  { id: 'sepsis', label: 'Suspected sepsis', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['sepsis', 'septic shock'] },
  { id: 'heatstroke', label: 'Heatstroke', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['heatstroke', 'heat stroke'] },
  { id: 'sudden_headache', label: 'Sudden severe headache', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['thunderclap headache', 'worst headache of life', 'sudden severe headache'] },
  { id: 'sudden_vision_loss', label: 'Sudden loss of vision', severity: 'RED', approvalStatus: 'pending_clinical_review', version: '1.0-draft', draftKeywords: ['sudden vision loss', 'sudden blindness'] },
];

/**
 * Checks the keywords an admin published in Emergency Rules ({ ruleId: [words] }).
 * They add to the built-in lists above and never replace them.
 */
export function matchPublishedRules(text, published = {}) {
  const message = normalise(text);
  const rule = DRAFT_EMERGENCY_CATEGORIES.find((r) => published[r.id]?.some((word) => message.includes(normalise(word))));
  return rule ? { matched: true, categoryId: rule.id, label: rule.label } : { matched: false };
}

export function evaluateDraftEmergencyRules(text) {
  const t = normalise(text);
  if (!t) return { matched: false, isSafe: false };
  for (const cat of DRAFT_EMERGENCY_CATEGORIES) {
    if (cat.draftKeywords.some((kw) => t.includes(normalise(kw)))) {
      return {
        matched: true,
        categoryId: cat.id,
        label: cat.label,
        severity: cat.severity,
        approvalStatus: cat.approvalStatus,
        isDraft: true,
      };
    }
  }
  return { matched: false, isSafe: false };
}
