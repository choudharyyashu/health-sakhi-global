import React, { useState } from 'react';
import { apiUrl } from '../../config/api';
import {
  Cpu,
  Database,
  Sliders,
  ShieldCheck,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Sparkles,
  Info,
  Server,
  Lock,
  Layers,
  FileText,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  Activity
} from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import { useLanguage } from '../../context/LanguageContext';

export default function AIManagementScreen({ navigateTo, showToast }) {
  const { t } = useLanguage();
  const {
    aiConfig,
    updateAIConfig,
    testAIConnection,
    updateRetrievalSettings,
    updateSafetyInstructions,
    reindexAll,
    documents,
    totalDocuments,
    totalChunks,
    knowledgeTopicsCount,
    runPlaygroundQuery,
    fetchAiLogs
  } = useAdminStore();

  const [aiLogsState, setAiLogsState] = useState({ loading: false, logs: [], error: null });
  const loadLogs = async () => {
    setAiLogsState(prev => ({ ...prev, loading: true, error: null }));
    const res = await fetchAiLogs();
    setAiLogsState({ loading: false, logs: res.logs || [], error: res.ok ? null : res.error });
  };

  const [activeTab, setActiveTab] = useState('model'); // 'model' | 'knowledge' | 'retrieval' | 'safety' | 'playground'

  // Model Config State
  const [modelForm, setModelForm] = useState({
    provider: aiConfig.provider,
    model: aiConfig.model,
    temperature: aiConfig.temperature,
    maxOutputTokens: aiConfig.maxOutputTokens
  });
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState(null);

  // Retrieval Settings State
  const [retrievalForm, setRetrievalForm] = useState({
    topKChunks: aiConfig.retrievalSettings.topKChunks,
    similarityThreshold: aiConfig.retrievalSettings.similarityThreshold,
    retrievalStrategy: aiConfig.retrievalSettings.retrievalStrategy,
    contextWindowTokens: aiConfig.retrievalSettings.contextWindowTokens,
    enableSourceCitations: aiConfig.retrievalSettings.enableSourceCitations,
    showConfidenceScores: aiConfig.retrievalSettings.showConfidenceScores
  });

  // Safety Instructions State
  const [safetyForm, setSafetyForm] = useState({
    systemPrompt: aiConfig.safetyInstructions.systemPrompt,
    noDiagnosisRule: aiConfig.safetyInstructions.noDiagnosisRule,
    noPrescriptionRule: aiConfig.safetyInstructions.noPrescriptionRule,
    emergencyEscalationRule: aiConfig.safetyInstructions.emergencyEscalationRule,
    requireCitations: aiConfig.safetyInstructions.requireCitations,
    uncertaintyDisclosure: aiConfig.safetyInstructions.uncertaintyDisclosure,
    defaultLanguage: aiConfig.safetyInstructions.defaultLanguage
  });

  // Reindexing state
  const [reindexing, setReindexing] = useState(false);
  const [chunkSearch, setChunkSearch] = useState('');

  // AI Playground State
  const [playgroundQuery, setPlaygroundQuery] = useState('');
  const [playgroundLang, setPlaygroundLang] = useState('English');
  const [playgroundRunning, setPlaygroundRunning] = useState(false);
  const [playgroundResult, setPlaygroundResult] = useState(null);
  const [killSwitchSaving, setKillSwitchSaving] = useState(false);
  const [killSwitchError, setKillSwitchError] = useState('');

  const enabledModules = aiConfig.enabledModules || { chat: true, documents: true, scoring: true };
  const isChatEnabled = enabledModules.chat !== false;

  const handleToggleChatKillSwitch = async () => {
    const nextEnabled = !isChatEnabled;
    if (!nextEnabled) {
      const ok = window.confirm('Disable live AI Chat module? Users will receive an unavailability notice for AI responses until re-enabled. Browser emergency red-flag detection remains active.');
      if (!ok) return;
    }
    setKillSwitchSaving(true);
    setKillSwitchError('');
    const nextModules = { ...enabledModules, chat: nextEnabled };
    const res = await updateAIConfig({ enabledModules: nextModules });
    setKillSwitchSaving(false);
    if (!res?.ok) {
      const msg = res?.error || 'Failed to update AI module status.';
      setKillSwitchError(msg);
      if (showToast) showToast(msg);
      return;
    }
    if (showToast) showToast(`AI Chat module ${nextEnabled ? 'enabled' : 'disabled'}.`);
  };

  const sampleQuestions = [
    'What blood pressure reading is classified as high according to clinical guidelines?',
    'What are the key lifestyle interventions for managing adult Type 2 diabetes?',
    'What red-flag signs in young children with acute fever require emergency hospital care?',
    'Are there drug interactions between macrolide antibiotics and cardiac medications?'
  ];

  React.useEffect(() => {
    setModelForm({
      provider: aiConfig.provider,
      model: aiConfig.model,
      temperature: aiConfig.temperature,
      maxOutputTokens: aiConfig.maxOutputTokens ?? aiConfig.maxTokens ?? 2000,
    });
    if (aiConfig.retrievalSettings) {
      setRetrievalForm(aiConfig.retrievalSettings);
    }
    if (aiConfig.safetyInstructions) {
      setSafetyForm(aiConfig.safetyInstructions);
    }
  }, [aiConfig]);

  const handleSaveModel = async (e) => {
    e.preventDefault();
    const res = await updateAIConfig(modelForm);
    if (res?.ok) {
      showToast('AI Model Configuration successfully saved to backend.');
    } else {
      showToast(res?.error || 'Failed to save AI Model Configuration.');
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionResult(null);
    const res = await testAIConnection();
    setTestingConnection(false);
    if (res?.ok) {
      setConnectionResult({
        success: true,
        latency: res.latencyMs,
        status: `Connected (${res.provider} • ${res.model})`,
        timestamp: new Date().toLocaleTimeString(),
      });
      showToast(`AI Provider Connected! ${res.provider} (${res.model})`);
    } else {
      setConnectionResult({
        success: false,
        latency: res?.latencyMs || 0,
        status: res?.error || 'Connection Failed',
        timestamp: new Date().toLocaleTimeString(),
      });
      showToast(res?.error || 'AI Provider connection test failed.');
    }
  };

  const handleSaveRetrieval = async (e) => {
    e.preventDefault();
    const res = await updateRetrievalSettings(retrievalForm);
    if (res?.ok) {
      showToast('Retrieval and vector search settings saved.');
    } else {
      showToast(res?.error || 'Failed to save retrieval settings.');
    }
  };

  const handleSaveSafety = async (e) => {
    e.preventDefault();
    const res = await updateSafetyInstructions(safetyForm);
    if (res?.ok) {
      showToast('Clinical Safety Rules & System Instructions saved.');
    } else {
      showToast(res?.error || 'Failed to save safety instructions.');
    }
  };

  const handleReindexKnowledgeBase = async () => {
    setReindexing(true);
    const res = await reindexAll();
    setReindexing(false);
    if (res?.ok) {
      showToast(`Reindexed ${res.reindexed}/${res.total} documents (${res.failed} failed).`);
    } else {
      showToast(res?.error || 'Bulk reindex failed.');
    }
  };

  const handleRunPlayground = async () => {
    if (!playgroundQuery.trim()) {
      alert('Please enter or select a health question.');
      return;
    }
    setPlaygroundRunning(true);
    setPlaygroundResult(null);
    const res = await runPlaygroundQuery(playgroundQuery, playgroundLang);
    setPlaygroundRunning(false);
    if (res?.ok) {
      setPlaygroundResult(res);
    } else {
      showToast(res?.error || 'AI Playground request failed.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#0F1C36] rounded-2xl p-6 border border-emerald-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-[#059669] dark:text-emerald-400" />
            <span>{t('admin', 'aiTitle', 'AI Knowledge & Model Management')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 font-medium mt-1">
            {t('admin', 'aiSubtitle', 'Configure LLM models, guidance rules, temperature parameters, and embedding sync.')}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-[#EBF5F0] dark:bg-emerald-900/50 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {aiConfig.model}
          </span>
          <button
            type="button"
            disabled={killSwitchSaving}
            onClick={handleToggleChatKillSwitch}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 ${
              isChatEnabled
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-rose-50 hover:text-rose-800 hover:border-rose-300'
                : 'bg-rose-600 text-white border-rose-700 hover:bg-emerald-600 hover:border-emerald-700'
            }`}
            title="Toggle AI Chat module (enabled_modules.chat)"
          >
            <span className={`w-2 h-2 rounded-full ${isChatEnabled ? 'bg-emerald-500' : 'bg-white'}`}></span>
            {killSwitchSaving
              ? 'Updating...'
              : isChatEnabled
                ? 'AI Chat: Enabled (Click to Disable)'
                : 'AI Chat: Disabled (Click to Enable)'}
          </button>
        </div>
      </div>

      {killSwitchError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
          {killSwitchError}
        </div>
      )}

      {/* INTERNAL TABS: EXACTLY 5 TABS */}
      <div className="bg-white dark:bg-[#0F1C36] rounded-2xl border border-emerald-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        
        {/* Tab Buttons Bar */}
        <div className="flex border-b border-emerald-200/80 dark:border-slate-800 overflow-x-auto bg-[#F4F9F6]/60 dark:bg-[#080D1A] text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
          <button
            onClick={() => setActiveTab('model')}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'model'
                ? 'border-[#059669] text-[#059669] dark:text-emerald-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>{t('admin', 'tabModelConfig', 'Model Configuration')}</span>
          </button>

          <button
            onClick={() => setActiveTab('knowledge')}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'knowledge'
                ? 'border-[#059669] text-[#059669] dark:text-emerald-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>{t('admin', 'tabKnowledgeBase', 'Knowledge Base')} ({totalChunks} {t('admin', 'chunksLabel', 'Chunks')})</span>
          </button>

          <button
            onClick={() => { setActiveTab('logs'); loadLogs(); }}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'logs'
                ? 'border-[#059669] text-[#059669] dark:text-emerald-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>AI Logs</span>
          </button>

          <button
            onClick={() => setActiveTab('retrieval')}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'retrieval'
                ? 'border-[#059669] text-[#059669] dark:text-emerald-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{t('admin', 'tabRetrievalSettings', 'Retrieval Settings')}</span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'safety'
                ? 'border-[#059669] text-[#059669] dark:text-emerald-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t('admin', 'tabSafetyInstructions', 'AI Safety & Instructions')}</span>
          </button>

          <button
            onClick={() => setActiveTab('playground')}
            className={`py-3.5 px-4 sm:px-6 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'playground'
                ? 'border-[#F04B0A] text-[#F04B0A] dark:text-orange-400 bg-white dark:bg-[#0F1C36]'
                : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#F04B0A] dark:hover:text-orange-400 hover:bg-white/40 dark:hover:bg-slate-800/40'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>{t('admin', 'tabAIPlayground', 'AI Playground')}</span>
          </button>
        </div>

        {/* TAB A: MODEL CONFIGURATION */}
        {activeTab === 'model' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {t('admin', 'llmProviderTuningTitle', 'LLM Provider & Parameter Tuning')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('admin', 'llmProviderTuningSubtitle', 'Choose the foundation language model and adjust generation randomness and token length.')}
              </p>
            </div>

            <form onSubmit={handleSaveModel} className="space-y-6 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Provider */}
                <div>
                  <label className="block font-bold text-slate-900 dark:text-slate-200 mb-2">
                    {t('admin', 'aiProviderLabel', 'AI Provider')}
                  </label>
                  <select
                    value={modelForm.provider}
                    onChange={(e) => setModelForm({ ...modelForm, provider: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 font-medium text-slate-900 dark:text-white bg-white dark:bg-[#0B132B] outline-none"
                  >
                    <option value="Google Gemini">Google Gemini</option>
                    <option value="OpenAI">OpenAI GPT-4</option>
                    <option value="Anthropic">Anthropic Claude</option>
                    <option value="Self-Hosted vLLM">Self-Hosted Clinical LLM (vLLM)</option>
                  </select>
                </div>

                {/* Model Selection */}
                <div>
                  <label className="block font-bold text-slate-900 dark:text-slate-200 mb-2">
                    {t('admin', 'modelSelectionLabel', 'Model Selection')}
                  </label>
                  <select
                    value={modelForm.model}
                    onChange={(e) => setModelForm({ ...modelForm, model: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 font-medium text-slate-900 dark:text-white bg-white dark:bg-[#0B132B] outline-none"
                  >
                    <option value="Gemini 1.5 Pro (Healthcare Tuned)">Gemini 1.5 Pro (Healthcare Tuned)</option>
                    <option value="Gemini 1.5 Flash (Ultra Fast)">Gemini 1.5 Flash (Ultra Fast)</option>
                    <option value="GPT-4o (Omni Clinical)">GPT-4o (Omni Clinical)</option>
                    <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet</option>
                  </select>
                </div>

              </div>

              {/* API Security Notice */}
              <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
                <Lock className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {t('admin', 'apiSecurityTitle', 'API Keys Securely Managed Server-Side')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('admin', 'apiSecuritySubtitle', 'Credentials are stored in server environment variables and never exposed to client-side code.')}
                  </div>
                </div>
              </div>

              {/* Sliders: Temperature & Max Tokens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                
                {/* Temperature */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900 dark:text-slate-200">
                      {t('admin', 'tempSliderLabel', 'Temperature (Creativity vs Determinism)')}
                    </span>
                    <span className="text-[#059669] font-black">{modelForm.temperature}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={modelForm.temperature}
                    onChange={(e) => setModelForm({ ...modelForm, temperature: parseFloat(e.target.value) })}
                    className="w-full accent-[#059669]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>{t('admin', 'tempDeterministic', '0.0 (Deterministic / Medical Guidance)')}</span>
                    <span>{t('admin', 'tempCreative', '1.0 (Creative / Exploratory)')}</span>
                  </div>
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900 dark:text-slate-200">
                      {t('admin', 'maxTokensLabel', 'Maximum Output Tokens')}
                    </span>
                    <span className="text-[#059669] font-black">{modelForm.maxOutputTokens} {t('admin', 'tokensUnit', 'tokens')}</span>
                  </div>
                  <input
                    type="range"
                    min="512"
                    max="8192"
                    step="256"
                    value={modelForm.maxOutputTokens}
                    onChange={(e) => setModelForm({ ...modelForm, maxOutputTokens: parseInt(e.target.value) })}
                    className="w-full accent-[#059669]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>512 {t('admin', 'tokensUnit', 'tokens')}</span>
                    <span>8,192 {t('admin', 'tokensUnit', 'tokens')}</span>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testingConnection}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 hover:bg-[#EBF5F0] dark:hover:bg-slate-800 text-[#059669] dark:text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  {testingConnection ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Server className="w-4 h-4" />}
                  <span>{t('admin', 'testConnectionBtn', 'Test Connection')}</span>
                </button>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  {t('admin', 'saveModelConfigBtn', 'Save Model Configuration')}
                </button>
              </div>

              {connectionResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>
                      {t('admin', 'connectionActive', 'Connection Active. Latency:')} <strong>{connectionResult.latency} ms</strong>. {t('admin', 'testedAt', 'Tested at')} {connectionResult.timestamp}.
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 font-bold text-[10px]">
                    200 OK
                  </span>
                </div>
              )}
            </form>
          </div>
        )}

        {/* TAB B: KNOWLEDGE BASE */}
        {activeTab === 'knowledge' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {t('admin', 'kbVectorStoreTitle', 'Knowledge Base & Vector Store')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t('admin', 'kbVectorStoreSubtitle', 'Review indexed clinical documents and initiate complete vector collection reindexing.')}
                </p>
              </div>

              <button
                onClick={handleReindexKnowledgeBase}
                disabled={reindexing}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition-colors cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />
                <span>{reindexing ? t('admin', 'reindexingChunksBtn', 'Reindexing Chunks...') : t('admin', 'reindexEntireKbBtn', 'Reindex Entire Knowledge Base')}</span>
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/80 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t('admin', 'totalIndexedDocs', 'Total Indexed Documents')}
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalDocuments}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/80 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t('admin', 'vectorizedChunksCount', 'Vectorized Chunks')}
                </div>
                <div className="text-2xl font-black text-[#059669] dark:text-emerald-400 mt-1">{totalChunks}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/80 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t('admin', 'indexedClinicalTopics', 'Indexed Clinical Topics')}
                </div>
                <div className="text-2xl font-black text-[#F04B0A] mt-1">{knowledgeTopicsCount}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/80 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t('admin', 'lastSynced', 'Last Synced')}
                </div>
                <div className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-2">
                  {documents?.[0]?.uploadDate || 'No Documents Synced'}
                </div>
              </div>
            </div>

            {/* Document Chunk Inspector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 dark:text-white">
                  {t('admin', 'activeKnowledgeChunks', 'Active Knowledge Chunks')}
                </span>
                <input
                  type="text"
                  placeholder={t('admin', 'filterChunksPlaceholder', 'Filter chunks...')}
                  value={chunkSearch}
                  onChange={(e) => setChunkSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#0B132B] text-slate-900 dark:text-white text-xs outline-none w-48"
                />
              </div>

              <div className="border border-emerald-200/80 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {documents
                  .filter(d => !chunkSearch || d.title.toLowerCase().includes(chunkSearch.toLowerCase()))
                  .map((doc) => (
                    <div key={doc.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{doc.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 line-clamp-1">
                          {doc.extractedTextSample}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-[#EBF5F0] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-300 font-bold text-[10px]">
                          {doc.chunksCount} {t('admin', 'chunksLabel', 'chunks')}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AI LOGS */}
        {activeTab === 'logs' && (
          <div className="p-6 sm:p-8 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">AI Request Logs (ai_logs)</h3>
                <p className="text-xs text-slate-500">Latest 50 backend LLM execution records (credentials and full prompts redacted).</p>
              </div>
              <button
                type="button"
                onClick={loadLogs}
                disabled={aiLogsState.loading}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold hover:bg-slate-50 cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${aiLogsState.loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
            {aiLogsState.error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">{aiLogsState.error}</div>
            )}
            {aiLogsState.loading ? (
              <div className="py-8 text-center text-slate-500">Loading AI logs...</div>
            ) : aiLogsState.logs.length === 0 ? (
              <div className="py-8 text-center text-slate-500">No AI execution logs recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Module</th>
                      <th className="py-2 pr-3">Model</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Tokens</th>
                      <th className="py-2">Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {aiLogsState.logs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 pr-3 whitespace-nowrap text-slate-500">{String(l.created_at || '').replace('T', ' ').slice(0, 19)}</td>
                        <td className="py-2 pr-3 font-bold text-slate-800">{l.module || 'chat'}</td>
                        <td className="py-2 pr-3 font-mono text-slate-700">{l.model || '—'}</td>
                        <td className="py-2 pr-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${l.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {l.status || 'unknown'}
                          </span>
                        </td>
                        <td className="py-2 pr-3 font-bold">{l.tokens_used ?? 0}</td>
                        <td className="py-2 text-rose-600 max-w-xs truncate">{l.error_message || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB C: RETRIEVAL SETTINGS */}
        {activeTab === 'retrieval' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {t('admin', 'ragRetrievalTitle', 'RAG Retrieval & Semantic Similarity')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('admin', 'ragRetrievalSubtitle', 'Control how the system searches through indexed documents and ranks clinical evidence for context injection.')}
              </p>
            </div>

            <form onSubmit={handleSaveRetrieval} className="space-y-6 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Top-K Chunks */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900 dark:text-slate-200">
                      {t('admin', 'topKRetrievedChunks', 'Top-K Retrieved Chunks')}
                    </span>
                    <span className="text-[#059669] font-black">{retrievalForm.topKChunks} {t('admin', 'chunksLabel', 'chunks')}</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="10"
                    step="1"
                    value={retrievalForm.topKChunks}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, topKChunks: parseInt(e.target.value) })}
                    className="w-full accent-[#059669]"
                  />
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('admin', 'topKDesc', 'Determines how many relevant text passages are fed into the LLM context prompt.')}
                  </div>
                </div>

                {/* Similarity Threshold */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900 dark:text-slate-200">
                      {t('admin', 'cosineSimilarityThreshold', 'Cosine Similarity Threshold')}
                    </span>
                    <span className="text-[#059669] font-black">{retrievalForm.similarityThreshold}</span>
                  </div>
                  <input
                    type="range"
                    min="0.60"
                    max="0.95"
                    step="0.02"
                    value={retrievalForm.similarityThreshold}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, similarityThreshold: parseFloat(e.target.value) })}
                    className="w-full accent-[#059669]"
                  />
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('admin', 'cosineSimilarityDesc', 'Chunks with vector similarity below this threshold are omitted to prevent irrelevant answers.')}
                  </div>
                </div>

              </div>

              {/* Retrieval Strategy & Context Window */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-bold text-slate-900 dark:text-slate-200 mb-2">
                    {t('admin', 'retrievalStrategyLabel', 'Retrieval Strategy')}
                  </label>
                  <select
                    value={retrievalForm.retrievalStrategy}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, retrievalStrategy: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 font-medium text-slate-900 dark:text-white bg-white dark:bg-[#0B132B] outline-none"
                  >
                    <option value="Hybrid (Dense Vector + BM25 Lexical)">Hybrid (Dense Vector + BM25 Lexical)</option>
                    <option value="Pure Dense Vector Search">Pure Dense Vector Search</option>
                    <option value="Semantic Re-ranking (Cross-Encoder)">Semantic Re-ranking (Cross-Encoder)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 dark:text-slate-200 mb-2">
                    {t('admin', 'contextWindowBudget', 'Context Window Budget')}
                  </label>
                  <select
                    value={retrievalForm.contextWindowTokens}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, contextWindowTokens: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 font-medium text-slate-900 dark:text-white bg-white dark:bg-[#0B132B] outline-none"
                  >
                    <option value={4096}>4,096 Tokens</option>
                    <option value={8192}>8,192 Tokens</option>
                    <option value={16384}>16,384 Tokens</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retrievalForm.enableSourceCitations}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, enableSourceCitations: e.target.checked })}
                    className="w-4 h-4 accent-[#059669]"
                  />
                  <span className="font-bold text-slate-900 dark:text-slate-200">
                    {t('admin', 'enforceSourceCitations', 'Enforce Source Citations [Source: Document Title] in generated outputs')}
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retrievalForm.showConfidenceScores}
                    onChange={(e) => setRetrievalForm({ ...retrievalForm, showConfidenceScores: e.target.checked })}
                    className="w-4 h-4 accent-[#059669]"
                  />
                  <span className="font-bold text-slate-900 dark:text-slate-200">
                    {t('admin', 'showConfidenceScores', 'Compute and display grounding confidence score on every query')}
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  {t('admin', 'saveRetrievalSettingsBtn', 'Save Retrieval Settings')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB D: AI SAFETY & INSTRUCTIONS */}
        {activeTab === 'safety' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {t('admin', 'clinicalSafetyRulesTitle', 'Clinical Safety Rules & Guardrails')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('admin', 'clinicalSafetyRulesSubtitle', 'Mandatory health safety constraints: the AI must never diagnose diseases or prescribe medications.')}
              </p>
            </div>

            <form onSubmit={handleSaveSafety} className="space-y-6 text-xs sm:text-sm">
              
              {/* System Instructions Editor */}
              <div>
                <label className="block font-bold text-slate-900 dark:text-slate-200 mb-2">
                  {t('admin', 'systemInstructionsLabel', 'System Instructions (Master Clinical Prompt)')}
                </label>
                <textarea
                  rows={8}
                  value={safetyForm.systemPrompt}
                  onChange={(e) => setSafetyForm({ ...safetyForm, systemPrompt: e.target.value })}
                  className="w-full p-4 rounded-xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#0B132B] font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed outline-none focus:border-[#059669]"
                ></textarea>
              </div>

              {/* Guardrails Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#F4F9F6] dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800">
                
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyForm.noDiagnosisRule}
                    onChange={(e) => setSafetyForm({ ...safetyForm, noDiagnosisRule: e.target.checked })}
                    className="w-4 h-4 accent-[#059669] mt-0.5"
                  />
                  <div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {t('admin', 'noDiagnosisRuleTitle', 'No Confirmed Diagnosis Rule')}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('admin', 'noDiagnosisRuleDesc', 'AI clarifies that findings are educational probabilities, not diagnoses.')}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyForm.noPrescriptionRule}
                    onChange={(e) => setSafetyForm({ ...safetyForm, noPrescriptionRule: e.target.checked })}
                    className="w-4 h-4 accent-[#059669] mt-0.5"
                  />
                  <div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {t('admin', 'noPrescriptionRuleTitle', 'No Prescription Rule')}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('admin', 'noPrescriptionRuleDesc', 'Prohibits suggesting or dosing prescription drugs without physician review.')}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyForm.emergencyEscalationRule}
                    onChange={(e) => setSafetyForm({ ...safetyForm, emergencyEscalationRule: e.target.checked })}
                    className="w-4 h-4 accent-[#059669] mt-0.5"
                  />
                  <div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {t('admin', 'emergencyEscalationTitle', 'Emergency Red-Flag Escalation')}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('admin', 'emergencyEscalationDesc', 'Identifies chest pain, dyspnea, or stroke symptoms and triggers ER alert.')}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyForm.uncertaintyDisclosure}
                    onChange={(e) => setSafetyForm({ ...safetyForm, uncertaintyDisclosure: e.target.checked })}
                    className="w-4 h-4 accent-[#059669] mt-0.5"
                  />
                  <div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {t('admin', 'uncertaintyDisclosureTitle', 'Uncertainty & Limitation Transparency')}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('admin', 'uncertaintyDisclosureDesc', 'Discloses whenever clinical evidence is inconclusive or scarce.')}
                    </div>
                  </div>
                </label>

              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  {t('admin', 'saveSafetyInstructionsBtn', 'Save Safety Instructions')}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB E: AI PLAYGROUND */}
        {activeTab === 'playground' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-[#F04B0A] flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  <span>{t('admin', 'playgroundTitle', 'Clinical AI Playground')}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t('admin', 'playgroundSubtitle', 'Test sample health questions and verify citation grounding, retrieval relevance, and safety filters.')}
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-bold">
                {t('admin', 'testingOutputOnly', 'Testing Output Only • Not Medical Advice')}
              </span>
            </div>

            {/* Presets */}
            <div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                {t('admin', 'quickClinicalPresets', 'Quick Clinical Presets:')}
              </div>
              <div className="flex flex-wrap gap-2">
                {sampleQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setPlaygroundQuery(q)}
                    className="text-left px-3 py-1.5 rounded-lg border border-emerald-200/80 dark:border-slate-700 bg-slate-50 dark:bg-[#0B132B] hover:bg-[#EBF5F0] dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-200 font-medium transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Query Input + Language Selector */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={playgroundQuery}
                  onChange={(e) => setPlaygroundQuery(e.target.value)}
                  placeholder="Enter a health or medical query (e.g. 'What are safe next steps for high blood pressure?')..."
                  className="flex-1 px-4 py-3 rounded-xl border border-emerald-200/80 text-xs sm:text-sm font-medium outline-none focus:border-[#059669]"
                />

                <select
                  value={playgroundLang}
                  onChange={(e) => setPlaygroundLang(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-emerald-200/80 text-xs font-bold text-slate-900 bg-white outline-none"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Marathi">Marathi (मराठी)</option>
                  <option value="Gujarati">Gujarati (ગુજરાતી)</option>
                  <option value="Bengali">Bengali (বাংলা)</option>
                  <option value="Arabic">Arabic (العربية)</option>
                </select>

                <button
                  onClick={handleRunPlayground}
                  disabled={playgroundRunning}
                  className="px-6 py-3 rounded-xl bg-[#F04B0A] hover:bg-[#d43f07] text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0"
                >
                  {playgroundRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  <span>{playgroundRunning ? t('admin', 'evaluatingModel', 'Evaluating Model...') : t('admin', 'runAITestBtn', 'Run AI Clinical Assessment')}</span>
                </button>
              </div>
            </div>

            {/* Playground Results */}
            {playgroundResult && (
              <div className="space-y-4 pt-4 border-t border-slate-100 animate-in fade-in">
                
                {/* Scorecard */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <div className="text-[10px] font-bold text-slate-400">Grounding Score</div>
                    <div className="text-base font-black text-emerald-700 mt-0.5">{playgroundResult.metrics.groundingScore}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EBF5F0] border border-emerald-200/70">
                    <div className="text-[10px] font-bold text-slate-400">Latency</div>
                    <div className="text-base font-black text-[#059669] mt-0.5">{playgroundResult.metrics.latencyMs} ms</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EBF5F0] border border-emerald-200/70">
                    <div className="text-[10px] font-bold text-slate-400">Tokens Consumed</div>
                    <div className="text-base font-black text-slate-900 mt-0.5">{playgroundResult.metrics.tokensUsed} tokens</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <div className="text-[10px] font-bold text-slate-400">Grounding Check</div>
                    <div className="text-base font-black text-emerald-700 mt-0.5">
                      {(playgroundResult.retrievedSources?.length || 0) > 0 ? 'GROUNDED ✓' : 'NO MATCH'}
                    </div>
                  </div>
                </div>

                {/* Generated Output */}
                <div className="p-5 rounded-2xl bg-[#F4F9F6] border border-emerald-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#F04B0A]" />
                      <span>Evidence-Grounded Response</span>
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">Model: {playgroundResult.metrics.modelUsed}</span>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium bg-white p-4 rounded-xl border border-emerald-200/70">
                    {playgroundResult.response}
                  </div>
                </div>

                {/* Retrieved Document Sources */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Retrieved Knowledge Sources ({playgroundResult.retrievedSources.length} Chunks Injected)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {playgroundResult.retrievedSources.map((source, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white border border-emerald-200/80 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 truncate">{source.title || source.doc?.title || 'Clinical Document'}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#EBF5F0] text-[#059669] font-bold text-[10px]">
                            Score: {source.score}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono line-clamp-2">
                          "{source.chunkSnippet}"
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
