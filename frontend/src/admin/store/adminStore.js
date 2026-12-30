import { useState, useEffect } from 'react';
import { apiUrl } from '../../config/api';
import { getRealAuthToken } from '../../context/RealAuthContext';
import { loadSiteConfig } from '../../config/siteConfig';
import { formatAdminTime } from '../utils/adminTime';

const STORAGE_KEY = 'globalhealth_admin_data_v1';

function getOptionalAuthHeaders(extra = {}) {
  const token = getRealAuthToken() || sessionStorage.getItem('globalhealth_auth_token');
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

function deriveFileType(fileName, sourceType) {
  const name = (fileName || '').trim();
  const dotIdx = name.lastIndexOf('.');
  if (dotIdx !== -1 && dotIdx < name.length - 1) {
    return name.slice(dotIdx + 1).toUpperCase();
  }
  const src = (sourceType || '').toUpperCase();
  if (src.includes('PDF')) return 'PDF';
  if (src.includes('DOCX') || src.includes('WORD')) return 'DOCX';
  if (src.includes('TXT')) return 'TXT';
  return 'DOC';
}

function mapBackendDocument(doc) {
  const fileName = doc.file_name || doc.fileName || '';
  const sourceType = doc.source_type || doc.sourceType || 'PDF Document';
  const category = doc.category || 'General';

  return {
    id: doc.id,
    title: doc.title || fileName || doc.id,
    category,
    sourceType,
    fileType: deriveFileType(fileName, sourceType),
    fileSize: doc.file_size || doc.fileSize || '—',
    language: doc.language || 'English',
    uploadDate: formatAdminTime(doc.created_at, globalStore.settings.general.timezone),
    createdAt: doc.created_at || null,
    status: doc.status || 'Pending Review',
    approvalStatus: doc.approval_status || (doc.status === 'Successfully Indexed' ? 'approved' : 'pending_review'),
    ingestionStatus: doc.ingestion_status || 'extracted',
    ingestionError: doc.ingestion_error || null,
    approvedBy: doc.approved_by || null,
    approvedAt: doc.approved_at || null,
    description: doc.description || `Indexed in backend clinical knowledge base (${sourceType}).`,
    tags: (() => {
      if (Array.isArray(doc.tags) && doc.tags.length > 0) return doc.tags;
      if (typeof doc.tags === 'string' && doc.tags.trim()) {
        try {
          const parsed = JSON.parse(doc.tags);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {
          const split = doc.tags.split(',').map((t) => t.trim()).filter(Boolean);
          if (split.length > 0) return split;
        }
      }
      return [category, sourceType].filter(Boolean);
    })(),
    chunksCount: Number(doc.chunks_count ?? doc.chunksCount ?? 0),
    embeddedChunksCount: Number(doc.embedded_chunks_count ?? 0),
    embeddingModel: doc.embedding_model || null,
    storageProvider: doc.storage_provider || 'local-ephemeral',
    updatedAt: doc.updated_at || null,
    vectorDimension: null,
    extractedTextSample: doc.extracted_text_preview || doc.extractedTextSample || '',
    originalFileName: fileName,
    version: doc.version || '1.0',
    author: doc.author || 'Admin Verified',
  };
}

// Initial realistic healthcare documents
const INITIAL_DOCUMENTS = [
  {
    id: 'doc-001',
    title: 'WHO Guidelines on Hypertension Management in Adults',
    category: 'Health Guidelines',
    sourceType: 'WHO Guideline',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    language: 'English',
    uploadDate: '2026-11-10 09:30',
    status: 'Successfully Indexed', // 'Uploading' | 'Processing' | 'Indexing' | 'Successfully Indexed' | 'Processing Failed'
    description: 'Evidence-based recommendations on blood pressure thresholds for starting pharmacological treatment, targets, and monitoring schedules.',
    tags: ['Hypertension', 'Cardiovascular', 'Blood Pressure', 'Adult Health'],
    chunksCount: 148,
    vectorDimension: 1536,
    extractedTextSample: 'Hypertension is defined as persistent systolic blood pressure >= 140 mmHg or diastolic blood pressure >= 90 mmHg. Pharmacological treatment is recommended for adults with confirmed diagnosis of hypertension when systolic blood pressure is >= 140 mmHg or diastolic blood pressure is >= 90 mmHg. Lifestyle modifications including sodium restriction (< 2 g/day), regular aerobic exercise, and potassium-rich diet are essential baseline interventions.',
    version: '1.2',
    author: 'World Health Organization'
  },
  {
    id: 'doc-002',
    title: 'ADA Standards of Medical Care in Type 2 Diabetes 2026',
    category: 'Medical Research',
    sourceType: 'Clinical Protocol',
    fileType: 'PDF',
    fileSize: '4.8 MB',
    language: 'English',
    uploadDate: '2026-11-12 14:15',
    status: 'Successfully Indexed',
    description: 'Comprehensive clinical guidelines for glycemic targets, continuous glucose monitoring, lifestyle management, and cardiovascular risk reduction in diabetes.',
    tags: ['Diabetes', 'Metabolic', 'Endocrinology', 'Insulin', 'HbA1c'],
    chunksCount: 312,
    vectorDimension: 1536,
    extractedTextSample: 'The recommended HbA1c goal for most nonpregnant adult patients with diabetes is < 7.0% (53 mmol/mol) without significant hypoglycemia. Metformin remains the first-line therapy alongside comprehensive lifestyle modifications. In patients with established atherosclerotic cardiovascular disease, heart failure, or chronic kidney disease, an SGLT2 inhibitor or GLP-1 receptor agonist with proven CVD benefit is recommended.',
    version: '2.0',
    author: 'American Diabetes Association'
  },
  {
    id: 'doc-003',
    title: 'Pediatric Acute Respiratory Infections & Fever Guidance',
    category: 'Health Guidelines',
    sourceType: 'Hospital Manual',
    fileType: 'DOCX',
    fileSize: '1.2 MB',
    language: 'English',
    uploadDate: '2026-11-14 11:00',
    status: 'Successfully Indexed',
    description: 'Protocol for identifying red-flag signs in infants and young children presenting with respiratory distress, high fever, or stridor.',
    tags: ['Pediatrics', 'Respiratory', 'Fever', 'Emergency Guidance'],
    chunksCount: 86,
    vectorDimension: 1536,
    extractedTextSample: 'Immediate emergency evaluation is mandated when a child exhibits chest indrawing, central cyanosis, stridor while calm, inability to feed, or lethargy. For benign febrile episodes, paracetamol (15 mg/kg every 4-6 hours) remains the agent of choice. Aspirin is strictly contraindicated in children due to the risk of Reye syndrome.',
    version: '1.0',
    author: 'Global Pediatrics Foundation'
  },
  {
    id: 'doc-004',
    title: 'Community Health Worker Handbook – Maternal & Neonatal Care',
    category: 'Educational Content',
    sourceType: 'Government Health Advisory',
    fileType: 'PDF',
    fileSize: '3.1 MB',
    language: 'English',
    uploadDate: '2026-11-15 16:45',
    status: 'Successfully Indexed',
    description: 'Practical guide for rural and semi-urban health workers on antenatal checkups, nutrition counseling, danger signs in pregnancy, and newborn warming.',
    tags: ['Maternal Health', 'Neonatal', 'Pregnancy', 'Nutrition', 'Community Health'],
    chunksCount: 194,
    vectorDimension: 1536,
    extractedTextSample: 'Antenatal care requires at least four structured contacts during pregnancy. Screen for severe anemia, preeclampsia (headaches, visual disturbances, epigastric pain), and gestational diabetes. Exclusive breastfeeding for the first six months provides complete nourishment and immunologic protection.',
    version: '1.1',
    author: 'Ministry of Health & Family Welfare'
  },
  {
    id: 'doc-005',
    title: 'Pharmacological Interaction Registry – Common Antibiotics & Cardiac Drugs',
    category: 'Medical Research',
    sourceType: 'Research Journal',
    fileType: 'PDF',
    fileSize: '5.2 MB',
    language: 'English',
    uploadDate: '2026-11-16 10:20',
    status: 'Successfully Indexed',
    description: 'Deep clinical study of CYP3A4 inhibitors, macrolides, fluoroquinolones, and their interaction with antiarrhythmic and anticoagulant agents.',
    tags: ['Pharmacology', 'Drug Interactions', 'Antibiotics', 'Cardiology'],
    chunksCount: 240,
    vectorDimension: 1536,
    extractedTextSample: 'Concomitant administration of azithromycin or clarithromycin with QT-prolonging cardiac medications requires rigorous electrocardiographic surveillance. Fluoroquinolones exhibit variable risks of tendon rupture and dysglycemia, with ciprofloxacin strongly inhibiting CYP1A2.',
    version: '2.1',
    author: 'International Pharmacovigilance Consortium'
  },
  {
    id: 'doc-006',
    title: 'Mental Health First Aid – Anxiety, Depression & Stress Mitigation',
    category: 'Educational Content',
    sourceType: 'Clinical Protocol',
    fileType: 'TXT',
    fileSize: '420 KB',
    language: 'English',
    uploadDate: '2026-11-16 17:10',
    status: 'Successfully Indexed',
    description: 'Action plan for supporting individuals experiencing acute panic attacks, persistent depressive symptoms, or sleep disturbances.',
    tags: ['Mental Health', 'Anxiety', 'Depression', 'Stress', 'Sleep'],
    chunksCount: 62,
    vectorDimension: 1536,
    extractedTextSample: 'Active listening and non-judgmental validation form the initial tier of psychological assistance. Grounding techniques such as the 5-4-3-2-1 sensory method and diaphragmatic breathing (4-7-8 cadence) reduce autonomic arousal during acute panic episodes. Professional psychiatric referral is indicated when daily functioning is impaired or suicidal ideation is expressed.',
    version: '1.0',
    author: 'Mental Wellness Alliance'
  }
];

// Initial Users (Strictly Admin and User roles only!)
const INITIAL_USERS = [
  {
    id: 'usr-001',
    name: 'Dr. Pratap Madhukar',
    email: 'admin@health2app.com',
    role: 'Admin',
    status: 'Active',
    registeredDate: '2026-08-15',
    lastLogin: '2026-11-17 16:45',
    avatar: 'PM'
  },
  {
    id: 'usr-002',
    name: 'Sarah Jenkins, MD',
    email: 's.jenkins@healthnet.com',
    role: 'User',
    status: 'Active',
    registeredDate: '2026-09-02',
    lastLogin: '2026-11-17 14:10',
    avatar: 'SJ'
  },
  {
    id: 'usr-003',
    name: 'David Chen',
    email: 'david.chen@stanfordmed.edu',
    role: 'User',
    status: 'Active',
    registeredDate: '2026-09-28',
    lastLogin: '2026-11-16 18:22',
    avatar: 'DC'
  },
  {
    id: 'usr-004',
    name: 'Amina Al-Mansoor',
    email: 'amina.m@globalclinic.org',
    role: 'User',
    status: 'Active',
    registeredDate: '2026-10-10',
    lastLogin: '2026-11-15 09:40',
    avatar: 'AA'
  },
  {
    id: 'usr-005',
    name: 'Robert Taylor',
    email: 'robert.taylor@bioscan.io',
    role: 'User',
    status: 'Inactive',
    registeredDate: '2026-10-25',
    lastLogin: '2026-11-01 11:15',
    avatar: 'RT'
  }
];

// Initial Activity Stream
const INITIAL_ACTIVITIES = [
  {
    id: 'act-001',
    action: 'Document Indexed',
    target: 'Mental Health First Aid – Anxiety, Depression & Stress Mitigation',
    category: 'Educational Content',
    timestamp: '2026-11-16 17:12',
    status: 'Completed',
    user: 'System Worker'
  },
  {
    id: 'act-002',
    action: 'Document Uploaded',
    target: 'Pharmacological Interaction Registry – Common Antibiotics & Cardiac Drugs',
    category: 'Medical Research',
    timestamp: '2026-11-16 10:20',
    status: 'Completed',
    user: 'Dr. Pratap Madhukar'
  },
  {
    id: 'act-003',
    action: 'AI Configuration Updated',
    target: 'Similarity threshold adjusted to 0.78',
    category: 'AI Management',
    timestamp: '2026-11-15 18:05',
    status: 'Applied',
    user: 'Dr. Pratap Madhukar'
  },
  {
    id: 'act-004',
    action: 'New User Registered',
    target: 'Amina Al-Mansoor (amina.m@globalclinic.org)',
    category: 'User Management',
    timestamp: '2026-11-15 09:35',
    status: 'Verified',
    user: 'Self Signup'
  },
  {
    id: 'act-005',
    action: 'Knowledge Base Reindexed',
    target: 'Vector index synced across 1,040 active chunks',
    category: 'AI Management',
    timestamp: '2026-11-14 20:30',
    status: 'Completed',
    user: 'System Scheduled'
  }
];

// Initial AI Configuration
const INITIAL_AI_CONFIG = {
  provider: 'Google Gemini',
  model: 'Gemini 1.5 Pro (Healthcare Tuned)',
  apiKeyConfigured: true,
  temperature: 0.2,
  maxOutputTokens: 2048,
  lastTested: '2026-11-17 15:30',
  latencyMs: 142,
  connectionStatus: 'Healthy',
  retrievalSettings: {
    topKChunks: 5,
    similarityThreshold: 0.78,
    retrievalStrategy: 'Hybrid (Dense Vector + BM25 Lexical)',
    contextWindowTokens: 8192,
    enableSourceCitations: true,
    showConfidenceScores: true
  },
  safetyInstructions: {
    systemPrompt: `You are HealthSakhi, an evidence-grounded clinical health AI assistant. Your role is to provide trustworthy symptom education, preventive lifestyle guidance, and safe next clinical steps based solely on approved medical literature.

CRITICAL RULES:
1. NEVER claim to provide a confirmed medical diagnosis.
2. NEVER prescribe prescription medications or tell patients to alter physician-prescribed dosages.
3. Always ground explanations in peer-reviewed guidelines and cite the specific knowledge source.
4. If red-flag symptoms are identified (e.g. chest pain, difficulty breathing, stroke signs, sudden loss of vision), immediately prioritize emergency escalation (ER/911/112).
5. Communicate clearly in empathetic, layman-accessible language while retaining clinical precision.`,
    noDiagnosisRule: true,
    noPrescriptionRule: true,
    emergencyEscalationRule: true,
    requireCitations: true,
    uncertaintyDisclosure: true,
    defaultLanguage: 'English'
  }
};

// Used until an admin saves their own. Same values as DEFAULT_SETTINGS in backend/services/settingsService.js
const INITIAL_SETTINGS = {
  general: {
    appName: 'HealthSakhi',
    tagline: 'One Family. One Search. One App.',
    defaultLanguage: 'English',
    timezone: 'Asia/Kolkata'
  },
  security: {
    sessionTimeoutMins: 60,
    passwordExpirationDays: 0,
    enforceStrongPassword: false
  },
  notifications: {
    documentProcessingAlerts: true,
    newUserRegistrations: true,
    aiLatencySpikes: true
  },
  systemLimits: {
    maxFileSizeMB: 50,
    chunkSizeTokens: 375,
    chunkOverlapTokens: 50,
    maintenanceMode: false
  }
};

function withDefaultSettings(saved) {
  const settings = { ...saved };
  for (const [section, defaults] of Object.entries(INITIAL_SETTINGS)) {
    settings[section] = { ...defaults, ...saved?.[section] };
  }
  return settings;
}

// Load non-document admin state from localStorage; documents always come from backend API
function getStoredData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);

  return {
        users: parsed.users || INITIAL_USERS,
        activities: parsed.activities || INITIAL_ACTIVITIES,
        aiConfig: parsed.aiConfig || INITIAL_AI_CONFIG,
        settings: INITIAL_SETTINGS, // always read fresh from the backend
        documents: [],
        documentsLoading: true,
        documentsError: null,
        backendTelemetry: null,
      };
    }
  } catch (e) {
    console.error('Error reading admin store from localStorage', e);
  }

  return {
    documents: [],
    documentsLoading: true,
    documentsError: null,
    backendTelemetry: null,
    feedback: [],
    users: INITIAL_USERS,
    activities: INITIAL_ACTIVITIES,
    aiConfig: INITIAL_AI_CONFIG,
    settings: INITIAL_SETTINGS
  };
}

function persistData(data) {
  try {
    // Never persist documents in localStorage — backend API is the single source of truth
    const { documents, documentsLoading, documentsError, backendTelemetry, feedback, ...nonDocData } = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nonDocData));
  } catch (e) {
    console.error('Failed to persist admin store', e);
  }
}

// Global state container with listeners
let globalStore = getStoredData();
const listeners = new Set();
let hasFetchedDocuments = false;
let documentsFetchPromise = null;

function emitChange(shouldPersist = true) {
  if (shouldPersist) {
    persistData(globalStore);
  }
  listeners.forEach(listener => listener(globalStore));
}

async function fetchDocumentsFromBackend() {
  if (documentsFetchPromise) {
    return documentsFetchPromise;
  }

  globalStore = {
    ...globalStore,
    documentsLoading: true,
    documentsError: null,
  };
  emitChange(false);

  documentsFetchPromise = (async () => {
    try {
      const [res, telRes, usersRes, cfgRes, settingsRes, actRes, fbRes] = await Promise.all([
        fetch(apiUrl('/api/documents'), { headers: getOptionalAuthHeaders() }),
        fetch(apiUrl('/api/config/telemetry'), { headers: getOptionalAuthHeaders() }).catch(() => null),
        fetch(apiUrl('/api/users'), { headers: getOptionalAuthHeaders() }).catch(() => null),
        fetch(apiUrl('/api/config'), { headers: getOptionalAuthHeaders() }).catch(() => null),
        fetch(apiUrl('/api/settings'), { headers: getOptionalAuthHeaders() }).catch(() => null),
        fetch(apiUrl('/api/activities'), { headers: getOptionalAuthHeaders() }).catch(() => null),
        fetch(apiUrl('/api/feedback'), { headers: getOptionalAuthHeaders() }).catch(() => null),
      ]);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !Array.isArray(data.documents)) {
        throw new Error(data?.error || `Failed to load documents (${res.status})`);
      }

      const telData = telRes && telRes.ok ? await telRes.json().catch(() => null) : null;
      const usersData = usersRes && usersRes.ok ? await usersRes.json().catch(() => null) : null;
      const cfgData = cfgRes && cfgRes.ok ? await cfgRes.json().catch(() => null) : null;
      const settingsData = settingsRes && settingsRes.ok ? await settingsRes.json().catch(() => null) : null;
      const actData = actRes && actRes.ok ? await actRes.json().catch(() => null) : null;
      const fbData = fbRes && fbRes.ok ? await fbRes.json().catch(() => null) : null;

      hasFetchedDocuments = true;
      if (settingsData?.success) globalStore = { ...globalStore, settings: withDefaultSettings(settingsData.settings) };
      globalStore = {
        ...globalStore,
        documents: data.documents.map(mapBackendDocument),
        backendTelemetry: telData?.success ? telData.telemetry : globalStore.backendTelemetry,
        feedback: fbData?.success && Array.isArray(fbData.feedback) ? fbData.feedback : globalStore.feedback,
        users: usersData?.success && Array.isArray(usersData.users) ? usersData.users : globalStore.users,
        aiConfig: {
          ...globalStore.aiConfig,
          ...(cfgData?.success && cfgData.config
            ? {
                model: cfgData.config.model || globalStore.aiConfig.model,
                temperature: cfgData.config.temperature !== undefined ? parseFloat(cfgData.config.temperature) : globalStore.aiConfig.temperature,
                maxOutputTokens: Number(cfgData.config.max_tokens || globalStore.aiConfig.maxOutputTokens || 2000),
                maxTokens: Number(cfgData.config.max_tokens || globalStore.aiConfig.maxTokens || 2000),
                enabledModules: (() => {
                  const raw = cfgData.config.enabled_modules;
                  if (!raw) return globalStore.aiConfig.enabledModules || { chat: true, documents: true, scoring: true };
                  if (typeof raw === 'object') return raw;
                  try { return JSON.parse(raw); } catch { return { chat: true, documents: true, scoring: true }; }
                })(),
              }
            : {}),
          retrievalSettings: settingsData?.success && settingsData.settings?.retrievalSettings
            ? { ...globalStore.aiConfig.retrievalSettings, ...settingsData.settings.retrievalSettings }
            : globalStore.aiConfig.retrievalSettings,
          safetyInstructions: {
            ...globalStore.aiConfig.safetyInstructions,
            ...(settingsData?.success && settingsData.settings?.safetyInstructions
              ? settingsData.settings.safetyInstructions
              : {}),
            ...(cfgData?.success && cfgData.config?.system_prompt_chat
              ? { systemPrompt: cfgData.config.system_prompt_chat }
              : {}),
          },
        },
        activities: actData?.success && Array.isArray(actData.activities)
          ? actData.activities
          : globalStore.activities,
        documentsLoading: false,
        documentsError: null,
      };
      emitChange(false);

  return { ok: true, count: globalStore.documents.length };
    } catch (err) {
      hasFetchedDocuments = true;
      globalStore = {
        ...globalStore,
        documentsLoading: false,
        documentsError: err?.message || 'Unable to connect to backend document API.',
      };
      emitChange(false);

  return { ok: false, error: globalStore.documentsError };
    } finally {
      documentsFetchPromise = null;
    }
  })();

  return documentsFetchPromise;
}

export function useAdminStore() {
  const [store, setStore] = useState(globalStore);

  useEffect(() => {
    const handler = (newStore) => setStore({ ...newStore });
    listeners.add(handler);
    if (!hasFetchedDocuments && !documentsFetchPromise) {
      fetchDocumentsFromBackend();
    }
    return () => listeners.delete(handler);
  }, []);

  // Top Statistics Calculation (Real computed database values)
  const totalDocuments = store.documents.length;
  // In HealthSakhi: Every document uploaded by Admin is treated as an approved knowledge source!
  const approvedDocuments = store.documents.filter(d => d.approvalStatus === 'approved').length;
  
  // Distinct topics/tags across documents
  const allTags = new Set();
  store.documents.forEach(d => {
    (d.tags || []).forEach(t => allTags.add(t));
  });
  const knowledgeTopicsCount = allTags.size;

  // Total indexed chunks
  const totalChunks = store.documents.reduce((acc, d) => acc + (d.chunksCount || 0), 0);
  const successfullyIndexedDocs = store.documents.filter(d => d.status === 'Successfully Indexed').length;
  const indexedContentPercent = totalDocuments > 0 
    ? Math.round((successfullyIndexedDocs / totalDocuments) * 100) 
    : 0;

  // AI Readiness (measured from real approved / total documents ratio)
  const aiReadinessScore = totalDocuments > 0
    ? ((approvedDocuments / totalDocuments) * 100).toFixed(1)
    : '0.0';

  // Content Distribution calculation for donut chart
  const categoryCounts = {
    'Medical Research': 0,
    'Health Guidelines': 0,
    'Educational Content': 0,
    'Other Content': 0
  };
  store.documents.forEach(doc => {
    if (categoryCounts[doc.category] !== undefined) {
      categoryCounts[doc.category]++;
    } else {
      categoryCounts['Other Content']++;
    }
  });

  // Actions
  const refreshDocuments = async () => {
    return fetchDocumentsFromBackend();
  };

  const uploadDocument = async ({ file, title, category, sourceType, language, tags, description }) => {
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    uploadFormData.append('title', title);
    uploadFormData.append('category', category);
    uploadFormData.append('sourceType', sourceType);
    if (language) uploadFormData.append('language', language);
    if (tags) uploadFormData.append('tags', Array.isArray(tags) ? JSON.stringify(tags) : String(tags));
    if (description) uploadFormData.append('description', description);

    const res = await fetch(apiUrl('/api/documents/upload'), {
      method: 'POST',
      headers: getOptionalAuthHeaders(),
      body: uploadFormData,
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result?.success || !result?.document) {
      throw new Error(result?.error || `Document upload failed (${res.status})`);
    }

    await fetchDocumentsFromBackend();

    await addActivity({
      action: 'Document Uploaded & Indexed',
      target: result.document.title || title,
      category: result.document.category || category,
      status: 'Completed',
    });
    return { ...mapBackendDocument(result.document), questionCards: result.document.questionCards };
  };

  const addDocument = (newDoc) => {
    // Retained only for non-persistent local UI fallback if needed; primary flow uses uploadDocument()
    const docWithId = {
      ...newDoc,
      id: newDoc.id || ('doc-' + Date.now().toString(36)),
      uploadDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: newDoc.status || 'Successfully Indexed',
    };
    return docWithId;
  };

  const updateDocument = async (id, updates) => {
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(id)}`), {
        method: 'PATCH',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title: updates.title,
          category: updates.category,
          sourceType: updates.sourceType,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Update failed (${res.status})` };
      }
      await fetchDocumentsFromBackend();

  return { ok: true, document: data.document };
    } catch (err) {

  return { ok: false, error: err?.message || 'Failed to update document.' };
    }
  };

  const replaceDocumentFile = async (id, file) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(id)}/replace-file`), {
        method: 'POST',
        headers: getOptionalAuthHeaders(),
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `File replacement failed (${res.status})` };
      }
      await fetchDocumentsFromBackend();

  return { ok: true, document: data.document, questionCards: data.questionCards };
    } catch (err) {

  return { ok: false, error: err?.message || 'Failed to replace document file.' };
    }
  };

  const updateApprovalStatus = async (id, approvalStatus, reason = null) => {
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(id)}/approval`), {
        method: 'PATCH',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ approval_status: approvalStatus, reason }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Approval update failed (${res.status})` };
      }
      await fetchDocumentsFromBackend();
      await addActivity({
        action: `Document ${approvalStatus}`,
        target: data.document?.title || id,
        category: 'Approval',
        status: 'Completed',
      });

  return { ok: true, document: data.document, questionCards: data.questionCards };
    } catch (err) {

  return { ok: false, error: err?.message || 'Failed to update approval status.' };
    }
  };

  const deleteDocument = async (id) => {
    const docToDelete = globalStore.documents.find(d => d.id === id);
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = res.status === 404
          ? 'Backend API does not support deleting documents yet (DELETE /api/documents/:id returned 404).'
          : (data?.error || `Delete failed (${res.status})`);

  return { ok: false, error: msg };
      }

      await fetchDocumentsFromBackend();
      await addActivity({
        action: 'Document Deleted',
        target: docToDelete ? docToDelete.title : id,
        category: docToDelete ? docToDelete.category : 'Library',
        status: 'Removed',
      });

  return { ok: true };
    } catch (err) {

  return { ok: false, error: err?.message || 'Failed to delete document from backend.' };
    }
  };

  const reindexDocument = async (id) => {
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(id)}/reindex`), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ allowApprovedOverwrite: true }),
      });
      if (res.ok) {
        await fetchDocumentsFromBackend();

  return { ok: true };
      }
      await fetchDocumentsFromBackend();

  return {
        ok: false,
        synced: true,
        error: 'Synced latest status from backend; server-side reindex endpoint is not available.'
      };
    } catch (err) {

  return { ok: false, error: err?.message || 'Failed to sync document status from backend.' };
    }
  };

  const reindexAll = async () => {
    try {
      const res = await fetch(apiUrl('/api/documents/reindex-all'), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Bulk reindex failed (${res.status})` };
      }
      await fetchDocumentsFromBackend();
      await addActivity({
        action: 'Knowledge Base Bulk Reindexed',
        target: `${data.reindexed}/${data.total} documents reindexed (${data.failed} failed)`,
        category: 'AI Management',
        status: data.failed > 0 ? 'Partial' : 'Completed',
      });

  return { ok: true, ...data };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach bulk reindex endpoint.' };
    }
  };

  const updateAIConfig = async (newConfig) => {
    const merged = { ...globalStore.aiConfig, ...newConfig };
    const maxTokens = Number(merged.maxOutputTokens ?? merged.maxTokens ?? 2000);
    const systemPrompt = merged.safetyInstructions?.systemPrompt ?? merged.systemPrompt;
    try {
      const res = await fetch(apiUrl('/api/config'), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          model: merged.model,
          temperature: Number(merged.temperature),
          max_tokens: maxTokens,
          system_prompt_chat: systemPrompt,
          ...(merged.enabledModules ? { enabled_modules: merged.enabledModules } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Failed to save AI config (${res.status})` };
      }
      globalStore = {
        ...globalStore,
        aiConfig: { ...merged, maxOutputTokens: maxTokens, maxTokens },
      };
      emitChange();
      await addActivity({
        action: 'AI Model Configuration Updated',
        target: `${merged.model} settings saved`,
        category: 'AI Management',
        status: 'Applied',
      });

  return { ok: true, config: data.config };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend AI config API.' };
    }
  };

  const testAIConnection = async () => {
    try {
      const res = await fetch(apiUrl('/api/config/test-connection'), {
        method: 'POST',
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Provider check failed (${res.status})`, latencyMs: data?.latencyMs };
      }

  return { ok: true, provider: data.provider, model: data.model, latencyMs: data.latencyMs };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend test-connection endpoint.' };
    }
  };

  const updateRetrievalSettings = async (newSettings) => {
    const nextRetrieval = {
      ...globalStore.aiConfig.retrievalSettings,
      ...newSettings,
    };
    try {
      const res = await fetch(apiUrl('/api/settings'), {
        method: 'PUT',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ settings: { retrievalSettings: nextRetrieval } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Failed to save retrieval settings (${res.status})` };
      }
      globalStore = {
        ...globalStore,
        settings: withDefaultSettings(data.settings),
        aiConfig: { ...globalStore.aiConfig, retrievalSettings: nextRetrieval },
      };
      emitChange();

  return { ok: true };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend settings API.' };
    }
  };

  const updateSafetyInstructions = async (newInstructions) => {
    const nextSafety = {
      ...globalStore.aiConfig.safetyInstructions,
      ...newInstructions,
    };
    try {
      const [settingsRes, cfgRes] = await Promise.all([
        fetch(apiUrl('/api/settings'), {
          method: 'PUT',
          headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ settings: { safetyInstructions: nextSafety } }),
        }),
        fetch(apiUrl('/api/config'), {
          method: 'POST',
          headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ system_prompt_chat: nextSafety.systemPrompt }),
        }),
      ]);
      const settingsData = await settingsRes.json().catch(() => ({}));
      const cfgData = await cfgRes.json().catch(() => ({}));
      if (!settingsRes.ok || !settingsData?.success || !cfgRes.ok || !cfgData?.success) {

  return { ok: false, error: settingsData?.error || cfgData?.error || 'Failed to save safety instructions.' };
      }
      globalStore = {
        ...globalStore,
        settings: withDefaultSettings(settingsData.settings),
        aiConfig: { ...globalStore.aiConfig, safetyInstructions: nextSafety, systemPrompt: nextSafety.systemPrompt },
      };
      emitChange();

  return { ok: true };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend safety settings API.' };
    }
  };

  const updateFeedbackStatus = async (id, status, adminNotes = null) => {
    try {
      const res = await fetch(apiUrl(`/api/feedback/${encodeURIComponent(id)}`), {
        method: 'PATCH',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status, admin_notes: adminNotes }),
      });
      if (res.ok) {
        globalStore = {
          ...globalStore,
          feedback: (globalStore.feedback || []).map((f) =>
            f.id === id ? { ...f, status, admin_notes: adminNotes ?? f.admin_notes } : f
          ),
        };
        emitChange(false);

  return { ok: true };
      }

  return { ok: false };
    } catch {

  return { ok: false };
    }
  };

  const addUser = async (userData) => {
    try {
      const res = await fetch(apiUrl('/api/users'), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          role: userData.role,
          password: userData.password || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data.user) {

  return { ok: false, error: data?.error || `Failed to create user (${res.status})` };
      }
      const createdUser = data.user;
      globalStore = {
        ...globalStore,
        users: [createdUser, ...globalStore.users.filter(u => u.email !== createdUser.email)],
      };
      emitChange();
      await addActivity({
        action: 'User Added',
        target: `${createdUser.name} (${createdUser.email}) [${createdUser.role}]`,
        category: 'User Management',
        status: 'Active',
      });

  return { ok: true, user: createdUser, temporaryPassword: data.temporaryPassword || null };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend users API.' };
    }
  };

  const updateUser = async (id, updates) => {
    try {
      const res = await fetch(apiUrl(`/api/users/${encodeURIComponent(id)}`), {
        method: 'PATCH',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Failed to update user (${res.status})` };
      }
      globalStore = {
        ...globalStore,
        users: globalStore.users.map(u => u.id === id ? (data.user || { ...u, ...updates }) : u)
      };
      emitChange();

  return { ok: true, user: data.user };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend users API.' };
    }
  };

  const deleteUser = async (id) => {
    const userToDelete = globalStore.users.find(u => u.id === id);
    try {
      const res = await fetch(apiUrl(`/api/users/${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Failed to delete user (${res.status})` };
      }
      globalStore = {
        ...globalStore,
        users: globalStore.users.filter(u => u.id !== id),
      };
      emitChange();
      await addActivity({
        action: 'User Removed',
        target: userToDelete ? `${userToDelete.name} (${userToDelete.email})` : id,
        category: 'User Management',
        status: 'Deleted',
      });

  return { ok: true };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend users API.' };
    }
  };

  const toggleUserStatus = (id) => {
    const targetUser = globalStore.users.find(u => u.id === id);
    if (!targetUser) return Promise.resolve({ ok: false, error: 'User not found.' });
    const newStatus = targetUser.status === 'Active' ? 'Inactive' : 'Active';
    return updateUser(id, { status: newStatus });
  };

  const resetUserPassword = async (id, newPassword) => {
    const targetUser = globalStore.users.find(u => u.id === id);
    if (!targetUser) return { ok: false, error: 'User not found.' };
    try {
      const res = await fetch(apiUrl(`/api/users/${encodeURIComponent(id)}/reset-password`), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newPassword ? { newPassword } : {}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Password reset failed (${res.status})` };
      }
      await addActivity({
        action: 'Password Reset',
        target: `Password reset by admin for ${targetUser.email}`,
        category: 'User Management',
        status: 'Secured'
      });

  return { ok: true, temporaryPassword: data.temporaryPassword || null };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach password reset endpoint.' };
    }
  };

  const updateSettings = async (section, updates) => {
    try {
      const res = await fetch(apiUrl('/api/settings'), {
        method: 'PUT',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ settings: { [section]: { ...globalStore.settings[section], ...updates } } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Failed to save settings (${res.status})` };
      }
      globalStore = {
        ...globalStore,
        settings: withDefaultSettings(data.settings),
      };
      globalStore.documents = globalStore.documents.map((doc) => ({
        ...doc,
        uploadDate: formatAdminTime(doc.createdAt, globalStore.settings.general.timezone),
      }));
      emitChange();
      loadSiteConfig();
      await addActivity({
        action: 'System Settings Modified',
        target: `Updated ${section} configuration`,
        category: 'Settings',
        status: 'Applied',
      });

  return { ok: true };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach backend settings API.' };
    }
  };

  /** Looks for events that happened while the panel was open, such as a new registration. */
  const refreshActivities = async () => {
    const res = await fetch(apiUrl('/api/activities'), { headers: getOptionalAuthHeaders() }).catch(() => null);
    const data = res?.ok ? await res.json().catch(() => null) : null;
    if (!data?.success) return; // tried again in a minute
    globalStore = { ...globalStore, activities: data.activities };
    emitChange(false);
  };

  const addActivity = async (act) => {
    const newAct = {
      id: 'act-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user: 'You',
      ...act
    };
    globalStore = {
      ...globalStore,
      activities: [newAct, ...globalStore.activities]
    };
    emitChange();
    try {
      await fetch(apiUrl('/api/activities'), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(act), // the server adds who and when
      });
    } catch {
      // Ignore if backend unreachable
    }
  };

  /** Forgets what this browser remembers and reads everything again. Nothing on the server changes. */
  const reloadFromServer = () => {
    localStorage.removeItem(STORAGE_KEY);
    loadSiteConfig();
    return fetchDocumentsFromBackend();
  };

  // Real Backend RAG + LLM Playground
  const runPlaygroundQuery = async (query, language = 'English') => {
    try {
      const res = await fetch(apiUrl('/api/config/playground'), {
        method: 'POST',
        headers: getOptionalAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ query, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { ok: false, error: data?.error || `Playground request failed (${res.status})` };
      }

  return { ok: true, ...data };
    } catch (err) {

  return { ok: false, error: err?.message || 'Unable to reach AI Playground backend.' };
    }
  };

  const fetchDocumentChunks = async (docId) => {
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(docId)}/chunks`), {
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {

  return { available: false, chunks: [], cards: [], error: data?.error || `HTTP ${res.status}` };
      }

  return {
        available: Boolean(data.available),
        chunks: data.chunks || [],
        cards: data.cards || [],
        error: data.error || null,
      };
    } catch (err) {
      return { available: false, chunks: [], cards: [], error: err?.message || 'Failed to load chunks.' };
    }
  };

  const fetchDocumentFile = async (docId) => {
    try {
      const res = await fetch(apiUrl(`/api/documents/${encodeURIComponent(docId)}/file`), {
        headers: getOptionalAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, url: null, error: data?.error || `File unavailable (HTTP ${res.status})` };
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (typeof window !== 'undefined') {
        window.__GLOBAL_HEALTH_FILE_CACHE__ = window.__GLOBAL_HEALTH_FILE_CACHE__ || {};
        window.__GLOBAL_HEALTH_FILE_CACHE__[docId] = { url, name: docId };
      }
      return { ok: true, url, error: null };
    } catch (err) {
      return { ok: false, url: null, error: err?.message || 'Unable to load document file.' };
    }
  };

  const fetchAiLogs = async () => {
    try {
      const res = await fetch(apiUrl('/api/config/logs'), {
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        return { ok: false, logs: [], error: data?.error || `HTTP ${res.status}` };
      }
      return { ok: true, logs: Array.isArray(data.logs) ? data.logs : [] };
    } catch (err) {
      return { ok: false, logs: [], error: err?.message || 'Failed to load AI logs.' };
    }
  };

  const clearActivities = async () => {
    try {
      const res = await fetch(apiUrl('/api/activities'), {
        method: 'DELETE',
        headers: getOptionalAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        return { ok: false, error: data?.error || `Failed to clear activities (${res.status})` };
      }
      globalStore = { ...globalStore, activities: [] };
      emitChange();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Unable to reach activities API.' };
    }
  };

  return {
    documents: store.documents,
    documentsLoading: store.documentsLoading,
    documentsError: store.documentsError,
    backendTelemetry: store.backendTelemetry,
    feedback: store.feedback || [],
    users: store.users,
    activities: store.activities,
    aiConfig: store.aiConfig,
    settings: store.settings,
    
    // Computed metrics
    totalDocuments,
    approvedDocuments,
    knowledgeTopicsCount,
    totalChunks,
    indexedContentPercent,
    aiReadinessScore,
    categoryCounts,

    // CRUD operations
    refreshDocuments,
    fetchDocumentChunks,
    fetchDocumentFile,
    uploadDocument,
    replaceDocumentFile,
    updateApprovalStatus,
    addDocument,
    updateDocument,
    deleteDocument,
    reindexDocument,
    reindexAll,
    updateAIConfig,
    testAIConnection,
    updateRetrievalSettings,
    updateSafetyInstructions,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resetUserPassword,
    updateSettings,
    updateFeedbackStatus,
    addActivity,
    refreshActivities,
    clearActivities,
    fetchAiLogs,
    reloadFromServer,
    runPlaygroundQuery
  };
}
