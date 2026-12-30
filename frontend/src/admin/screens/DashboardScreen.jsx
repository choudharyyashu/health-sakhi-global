import React, { useState, useMemo } from 'react';
import {
  FileText,
  CheckCircle,
  Tag,
  Database,
  Activity,
  ArrowUpRight,
  TrendingUp,
  Cpu,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  BookOpen,
  Sliders,
  ChevronRight,
  Sparkles,
  Layers,
  Clock
} from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import { formatAdminTime } from '../utils/adminTime';
import { useLanguage } from '../../context/LanguageContext';

export default function DashboardScreen({ navigateTo, showToast }) {
  const { t } = useLanguage();
  const {
    totalDocuments,
    approvedDocuments,
    knowledgeTopicsCount,
    totalChunks,
    indexedContentPercent,
    backendTelemetry,
    aiConfig,
    feedback,
    updateFeedbackStatus,
    categoryCounts,
    activities,
    clearActivities,
    settings,
  } = useAdminStore();

  const [fbSearch, setFbSearch] = useState('');
  const [fbStatusFilter, setFbStatusFilter] = useState('all');
  const [fbPage, setFbPage] = useState(1);
  const filteredFeedback = useMemo(() => {
    const q = fbSearch.trim().toLowerCase();
    return (feedback || []).filter((fb) => {
      const matchesStatus = fbStatusFilter === 'all' || fb.status === fbStatusFilter;
      const matchesQuery = !q ||
        (fb.category || '').toLowerCase().includes(q) ||
        (fb.message || '').toLowerCase().includes(q) ||
        (fb.email || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [feedback, fbSearch, fbStatusFilter]);
  const fbTotalPages = Math.max(1, Math.ceil(filteredFeedback.length / 5));
  const paginatedFeedback = filteredFeedback.slice((fbPage - 1) * 5, fbPage * 5);

  const measuredApprovalPercent = totalDocuments > 0
    ? ((approvedDocuments / totalDocuments) * 100).toFixed(1)
    : '0.0';
  const activeModel = backendTelemetry?.model || 'Not Connected';
  const activeProvider = backendTelemetry?.provider || 'Unavailable';
  const embeddingActive = Boolean(backendTelemetry?.embeddingConfigured);
  const retrievalLabel = embeddingActive ? 'Hybrid (FULLTEXT + Embeddings)' : 'MySQL FULLTEXT / Keyword';
  const totalCardsCount = backendTelemetry?.kbStats?.totalCards;

  // Category translation helper
  const getCategoryName = (cat) => {
    if (cat === 'Medical Research') return t('admin', 'catMedicalResearch', 'Medical Research');
    if (cat === 'Health Guidelines') return t('admin', 'catHealthGuidelines', 'Health Guidelines');
    if (cat === 'Educational Content') return t('admin', 'catEducationalContent', 'Educational Content');
    if (cat === 'Other Content') return t('admin', 'catOtherContent', 'Other Content');
    return cat;
  };

  const getActionLabel = (actAction) => {
    const label = String(actAction || '');
    if (label.includes('Indexed')) return t('admin', 'actDocIndexed', 'Document Indexed');
    if (label.includes('Uploaded')) return t('admin', 'actDocUploaded', 'Document Uploaded');
    if (label.includes('User')) return t('admin', 'actUserChanged', 'User Role Changed');
    if (label === 'AI Config Updated' || label.includes('AI Config')) return t('admin', 'actAIUpdated', 'AI Config Updated');
    return label;
  };

  // Color mapping for content distribution (HealthSakhi clinical palette)
  const categoryPalette = {
    'Medical Research': { bg: 'bg-[#059669]', fill: '#059669', text: 'text-[#059669]' },
    'Health Guidelines': { bg: 'bg-[#D81B60]', fill: '#D81B60', text: 'text-[#D81B60]' },
    'Educational Content': { bg: 'bg-[#0F766E]', fill: '#0F766E', text: 'text-[#0F766E]' },
    'Other Content': { bg: 'bg-emerald-500', fill: '#10b981', text: 'text-emerald-600' }
  };

  const totalCatDocs = Object.values(categoryCounts).reduce((a, b) => a + b, 0) || 1;

  // Compute SVG Donut Chart slices
  let accumulatedAngle = 0;
  const donutSlices = Object.entries(categoryCounts).map(([cat, count]) => {
    const fraction = count / totalCatDocs;
    const degrees = fraction * 360;
    const startAngle = accumulatedAngle;
    accumulatedAngle += degrees;
    return {
      category: cat,
      count,
      percent: Math.round(fraction * 100),
      startAngle,
      degrees,
      color: categoryPalette[cat]?.fill || '#94a3b8'
    };
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">

      {/* 1. TOP 5 STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

        {/* Card 1: Total Documents */}
        <button
          type="button"
          onClick={() => navigateTo && navigateTo('library')}
          className="w-full text-left bg-white dark:bg-[#0B132B] rounded-2xl p-5 border border-emerald-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('admin', 'kpiTotalDocs', 'Total Documents')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EBF5F0] text-[#059669] flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4 stroke-[2.3]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-1">
            {totalDocuments}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t('admin', 'kpiActiveAssets', 'Active knowledge assets')}</span>
          </div>
        </button>

        {/* Card 2: Approved Documents (All admin documents are approved knowledge sources) */}
        <button
          type="button"
          onClick={() => navigateTo && navigateTo('library')}
          className="w-full text-left bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-xs hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('admin', 'kpiApprovedDocs', 'Approved Documents')}</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle className="w-4 h-4 stroke-[2.3]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
            {approvedDocuments}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <span>{t('admin', 'kpiApprovedSub', 'Clinically approved knowledge docs')}</span>
          </div>
        </button>

        {/* Card 3: Knowledge Topics */}
        <button
          type="button"
          onClick={() => navigateTo && navigateTo('categories')}
          className="w-full text-left bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-xs hover:shadow-md hover:border-pink-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('admin', 'kpiKnowledgeTopics', 'Knowledge Topics')}</span>
            <div className="w-9 h-9 rounded-xl bg-pink-50 text-[#D81B60] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Tag className="w-4 h-4 stroke-[2.3]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
            {knowledgeTopicsCount}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D81B60]">
            <span>{t('admin', 'kpiTopicsSub', 'Categorized clinical tags')}</span>
          </div>
        </button>

        {/* Card 4: Indexed Content */}
        <button
          type="button"
          onClick={() => navigateTo && navigateTo('library')}
          className="w-full text-left bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-xs hover:shadow-md hover:border-teal-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('admin', 'kpiIndexedContent', 'Indexed Content')}</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Database className="w-4 h-4 stroke-[2.3]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
            {totalChunks} <span className="text-sm font-bold text-slate-400">{t('admin', 'chunksLabel', 'chunks')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E]">
            <span>{backendTelemetry?.embeddingsConfigured ? `${indexedContentPercent}% ${t('admin', 'vectorizedLabel', 'vectorized')}` : 'Lexical FULLTEXT indexed'}</span>
          </div>
        </button>

        {/* Card 5: Measured Approval Coverage */}
        <button
          type="button"
          onClick={() => navigateTo && navigateTo('library')}
          className="w-full text-left bg-white dark:bg-[#0B132B] rounded-2xl p-5 border border-emerald-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('admin', 'aiReadiness', 'Approval Coverage')}
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EBF5F0] text-[#059669] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Activity className="w-4 h-4 stroke-[2.3]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#059669] dark:text-emerald-400 mb-1">
            {measuredApprovalPercent}%
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{approvedDocuments} / {totalDocuments} docs approved</span>
          </div>
        </button>

      </div>

      {/* 2. MAIN DASHBOARD SPLIT: System Health + Content Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SECTION A: AI SYSTEM HEALTH (2 cols on desktop) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-emerald-100">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#059669]" />
                <span>{t('admin', 'aiHealthTitle', 'AI System Health & Vector Pipeline')}</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {t('admin', 'aiHealthSubtitle', 'Real-time metrics for LLM connection, embedding retrieval, and grounding accuracy.')}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {t('admin', 'systemOperational', 'System Operational')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

            {/* Health Item 1: Model Connection */}
            <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('admin', 'modelConnection', 'Model Connection')}</div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{activeModel}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span>{t('admin', 'providerLabel', 'Provider:')} <strong className="text-slate-900 dark:text-white">{activeProvider}</strong></span>
                  <span>•</span>
                  <span>Temp: <strong className="text-slate-900 dark:text-white">{backendTelemetry?.temperature ?? '—'}</strong></span>
                </div>
              </div>
              <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${backendTelemetry ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                {backendTelemetry ? t('admin', 'healthyBadge', 'Connected') : 'Unavailable'}
              </span>
            </div>

            {/* Health Item 2: Knowledge Retrieval */}
            <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('admin', 'knowledgeRetrieval', 'Knowledge Retrieval')}</div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{retrievalLabel}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span>Embeddings: <strong className="text-slate-900 dark:text-white">{embeddingActive ? 'Configured' : 'Not Configured'}</strong></span>
                  <span>•</span>
                  <span>Top-K: <strong className="text-slate-900 dark:text-white">{aiConfig?.retrievalSettings?.topKChunks ?? 5}</strong></span>
                </div>
              </div>
              <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${embeddingActive ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                {embeddingActive ? 'Hybrid' : 'Lexical'}
              </span>
            </div>

            {/* Health Item 3: Knowledge Base & Ingestion Telemetry */}
            <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('admin', 'responseQuality', 'Knowledge Inventory')}</div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                  {totalCardsCount !== null && totalCardsCount !== undefined ? `${totalCardsCount} Parsed Clinical Cards` : 'Migration Pending'}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span>OCR: <strong className="text-slate-900 dark:text-white">{backendTelemetry?.ocrConfigured ? 'Configured' : 'Not Configured'}</strong></span>
                  <span>•</span>
                  <span>Storage: <strong className="text-slate-900 dark:text-white">{backendTelemetry?.persistentStorageConfigured ? 'Persistent' : 'Ephemeral'}</strong></span>
                </div>
              </div>
              <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                Measured
              </span>
            </div>

            {/* Health Item 4: Safety Filters */}
            <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{t('admin', 'safetyFilters', 'Safety Filters')}</div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{t('admin', 'clinicalRedFlagGuard', 'Clinical Red-Flag Guard')}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span>No Diagnosis: {aiConfig?.safetyInstructions?.noDiagnosisRule !== false ? 'Enforced' : 'Off'}</span>
                  <span>•</span>
                  <span>Emergency: {aiConfig?.safetyInstructions?.emergencyEscalationRule !== false ? 'Active' : 'Off'}</span>
                </div>
              </div>
              <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                aiConfig?.safetyInstructions?.noDiagnosisRule !== false
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}>
                {aiConfig?.safetyInstructions?.noDiagnosisRule !== false ? t('admin', 'protectedBadge', 'Protected') : 'Custom'}
              </span>
            </div>

          </div>

          {/* Quick link to AI config */}
          <div className="mt-5 pt-3 border-t border-emerald-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t('admin', 'safetyInstructionsNote', 'All retrieval and safety instructions adhere to HealthSakhi clinical guidelines.')}</span>
            {/* Temporarily hidden until AI key is enabled
            <button
              onClick={() => navigateTo('ai')}
              className="text-[#059669] hover:text-[#047857] font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>{t('admin', 'manageAIEngineBtn', 'Manage AI Engine')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            */}
          </div>
        </div>

        {/* SECTION B: CONTENT DISTRIBUTION DONUT CHART */}
        <div className="bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#D81B60]" />
              <span>{t('admin', 'contentDistributionTitle', 'Content Distribution')}</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {t('admin', 'contentDistributionSub', 'Knowledge base document share by clinical category.')}
            </p>
          </div>

          {/* Interactive Donut Illustration */}
          <div className="py-4 flex flex-col items-center justify-center">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {donutSlices.map((slice, idx) => {
                  const strokeDasharray = `${(slice.degrees / 360) * 282.7} 282.7`;
                  const strokeDashoffset = -((slice.startAngle / 360) * 282.7);
                  return (
                    <circle
                      key={idx}
                      cx="50"
                      cy="50"
                      r="45"
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="10"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-500 hover:opacity-80"
                    />
                  );
                })}
              </svg>
              {/* Inner Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-slate-900">{totalDocuments}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('admin', 'docsLabel', 'DOCS')}</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full grid grid-cols-2 gap-2 mt-4 text-xs font-semibold">
              {donutSlices.map((slice, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }}></span>
                  <div className="truncate">
                    <span className="text-slate-700">{getCategoryName(slice.category)}</span>
                    <span className="text-slate-400 ml-1 font-bold">({slice.count})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigateTo('library')}
            className="w-full mt-2 py-2 rounded-xl bg-[#EBF5F0] text-[#059669] font-bold text-xs hover:bg-emerald-100/80 border border-emerald-200/70 transition-colors cursor-pointer text-center"
          >
            {t('admin', 'exploreLibraryBtn', 'Explore Library')}
          </button>
        </div>

      </div>

      {/* 3. BOTTOM SECTION: Recent Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SECTION C: RECENT ACTIVITY (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#059669]" />
                <span>{t('admin', 'recentActivityTitle', 'Recent System Activity')}</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {t('admin', 'recentActivitySub', 'Audit trail of document uploads, vector indexing, and administrative changes.')}
              </p>
            </div>
            {activities.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Clear all recent system activity logs?')) return;
                  const res = await clearActivities();
                  if (showToast) {
                    showToast(res?.ok ? 'Activity log cleared.' : (res?.error || 'Failed to clear activity log.'));
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer shrink-0"
              >
                Clear Activity
              </button>
            )}
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {activities.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No recent system activities recorded.
              </div>
            ) : activities.slice(0, 5).map((act) => (
              <div key={act.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#EBF5F0] text-[#059669] flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    {act.action.includes('Upload') ? 'UP' : act.action.includes('User') ? 'US' : 'AI'}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{getActionLabel(act.action)}</div>
                    <div className="text-xs text-slate-600 font-medium">{act.target}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{t('admin', 'actBy', 'By')} {act.user} • {getCategoryName(act.category)}</div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between text-right shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                    {t('admin', 'actCompleted', act.status || 'Completed')}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 font-medium">{formatAdminTime(act.timestamp, settings.general.timezone)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION D: QUICK ACTIONS */}
        <div className="bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D81B60]" />
              <span>{t('admin', 'quickActionsTitle', 'Admin Quick Actions')}</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {t('admin', 'quickActionsSub', 'Direct shortcuts for high-frequency admin operations.')}
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={() => navigateTo('upload')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-emerald-200 hover:border-[#059669] bg-[#F4F9F6] hover:bg-[#EBF5F0] transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <UploadCloud className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-[#059669]">
                      {t('admin', 'qaUploadDoc', 'Upload Document')}
                    </div>
                    <div className="text-[11px] text-slate-500">{t('admin', 'qaUploadDocSub', 'Add research or guidelines')}</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#059669]" />
              </button>

              <button
                onClick={() => navigateTo('library')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#059669] bg-slate-50/50 hover:bg-[#EBF5F0]/60 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <BookOpen className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-[#059669]">
                      {t('admin', 'qaBrowseLib', 'Browse Library')}
                    </div>
                    <div className="text-[11px] text-slate-500">{t('admin', 'qaBrowseLibSub', 'Inspect chunks & metadata')}</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#059669]" />
              </button>

              {/* Temporarily hidden until AI key is enabled
              <button
                onClick={() => navigateTo('ai')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#D81B60] bg-slate-50/50 hover:bg-pink-50/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#D81B60] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Cpu className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-[#D81B60]">
                      {t('admin', 'qaManageAI', 'Manage AI Engine')}
                    </div>
                    <div className="text-[11px] text-slate-500">{t('admin', 'qaManageAISub', 'Model tuning & playground')}</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#D81B60]" />
              </button>
              */}

              <button
                onClick={() => navigateTo('settings')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#059669] bg-slate-50/50 hover:bg-[#EBF5F0]/60 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Sliders className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-[#059669]">
                      {t('admin', 'qaPlatformSettings', 'Platform Settings')}
                    </div>
                    <div className="text-[11px] text-slate-500">{t('admin', 'qaPlatformSettingsSub', 'System & admin security')}</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#059669]" />
              </button>
            </div>
          </div>

          <div className="pt-4 text-center">
            <span className="text-[11px] font-medium text-slate-400">
              {t('admin', 'archVersion', 'HealthSakhi Clinical Architecture v2.4')}
            </span>
          </div>
        </div>

      </div>

      {/* 4. PATIENT FEEDBACK INBOX (Live from MariaDB /api/feedback) */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-emerald-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">Patient Feedback Inbox</h3>
            <p className="text-xs text-slate-500">Submitted feedback stored in backend database</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={fbSearch}
              onChange={(e) => { setFbSearch(e.target.value); setFbPage(1); }}
              placeholder="Search feedback..."
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#059669]"
            />
            <select
              value={fbStatusFilter}
              onChange={(e) => { setFbStatusFilter(e.target.value); setFbPage(1); }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white outline-none"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>
            <span className="px-2.5 py-1 rounded-full bg-[#EBF5F0] text-[#059669] text-xs font-bold">
              {filteredFeedback.length} entries
            </span>
          </div>
        </div>
        {filteredFeedback.length === 0 ? (
          <div className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
            No matching patient feedback found.
          </div>
        ) : (
          <>
          <div className="space-y-2.5">
            {paginatedFeedback.map((fb) => (
              <div key={fb.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-slate-900 flex flex-wrap items-center gap-2">
                    <span>{fb.category || 'General'}</span>
                    <span className="text-amber-600">★ {fb.rating}/5</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] uppercase">{fb.status}</span>
                  </div>
                  <p className="text-slate-600 break-words">{fb.message}</p>
                  {fb.admin_notes && (
                    <p className="text-[11px] text-[#059669] font-semibold">Note: {fb.admin_notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {fb.status !== 'reviewed' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const notes = window.prompt('Optional admin note:', fb.admin_notes || '');
                        if (notes === null) return;
                        const r = await updateFeedbackStatus(fb.id, 'reviewed', notes.trim() || null);
                        if (showToast) showToast(r.ok ? 'Feedback marked as reviewed.' : 'Failed to update feedback status.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#059669] text-slate-700 font-semibold cursor-pointer"
                    >
                      Mark Reviewed
                    </button>
                  )}
                  {fb.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const notes = window.prompt('Optional resolution note:', fb.admin_notes || '');
                        if (notes === null) return;
                        const r = await updateFeedbackStatus(fb.id, 'resolved', notes.trim() || null);
                        if (showToast) showToast(r.ok ? 'Feedback marked as resolved.' : 'Failed to update feedback status.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#059669] text-white font-semibold hover:bg-[#047857] cursor-pointer"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {fbTotalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>Page {fbPage} of {fbTotalPages}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={fbPage <= 1}
                  onClick={() => setFbPage(p => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={fbPage >= fbTotalPages}
                  onClick={() => setFbPage(p => Math.min(fbTotalPages, p + 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </div>

    </div>
  );
}
