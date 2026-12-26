import React, { useState, useRef, useEffect } from 'react';
import { apiUrl } from '../../config/api';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  X,
  FileCheck,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Info,
  Clock,
  Layers,
  Database,
  Cpu
} from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import QuestionCardSummary from '../components/QuestionCardSummary';
import { useLanguage } from '../../context/LanguageContext';

export default function UploadDocumentScreen({ navigateTo, showToast }) {
  const { uploadDocument, documents, settings } = useAdminStore();
  const { t } = useLanguage();

  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    subcategory: '',
    sourceType: 'WHO Guideline',
    description: '',
    language: 'English',
    tags: 'Clinical Guidance, Evidence Based, Protocol'
  });

  useEffect(() => {
    let active = true;
    setCategoriesLoading(true);
    setCategoriesError('');
    fetch(apiUrl('/api/categories'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.categories) ? data.categories.filter((c) => c.is_active !== 0) : [];
        setCategories(list);
      })
      .catch((err) => {
        if (!active) return;
        setCategoriesError(err?.message || 'Failed to load categories');
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => { active = false; };
  }, []);

  const [pipelineState, setPipelineState] = useState(null); 
  // null | { step: 'validating'|'extracting'|'chunking'|'indexing'|'completed'|'failed', progress: number, error?: string }

  const fileInputRef = useRef(null);

  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  const maxFileSize = (settings.systemLimits?.maxFileSizeMB || 50) * 1024 * 1024;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFiles(Array.from(e.target.files));
    }
  };

  const processSelectedFiles = (selectedFiles) => {
    const valid = [];
    for (const file of selectedFiles) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'docx', 'txt'].includes(ext)) {
        alert(`File format .${ext} is not supported. Please upload PDF, DOCX, or TXT.`);
        continue;
      }
      if (file.size > maxFileSize) {
        alert(`File "${file.name}" exceeds the ${settings.systemLimits?.maxFileSizeMB || 50} MB limit.`);
        continue;
      }
      // Check duplicate
      const duplicate = documents.some(d => d.title.toLowerCase() === file.name.replace(/\.[^/.]+$/, '').toLowerCase());
      if (duplicate) {
        const proceed = window.confirm(`A document with similar title already exists in the Knowledge Base. Do you want to upload a new version?`);
        if (!proceed) continue;
      }

      valid.push(file);
    }

    if (valid.length > 0) {
      setFiles(valid);
      // Auto-populate Title if empty
      if (!formData.title) {
        const baseName = valid[0].name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setFormData(prev => ({ ...prev, title: baseName }));
      }
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleStartPipeline = async () => {
    if (files.length === 0) {
      alert('Please select at least one document to upload.');
      return;
    }
    if (!formData.title.trim()) {
      alert('Please provide a Document Title.');
      return;
    }
    if (!formData.category.trim()) {
      alert('Please select a Primary Medical Category.');
      return;
    }

    setPipelineState({ step: 'validating', progress: 20 });

    try {
      setPipelineState({ step: 'extracting', progress: 50 });

      let lastUploadedDoc = null;
      const cardSummaries = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const docTitle = files.length > 1
          ? `${formData.title.trim()} (${i + 1}/${files.length})`
          : formData.title.trim();

        const uploadedDoc = await uploadDocument({
          file,
          title: docTitle,
          category: formData.category,
          sourceType: formData.sourceType,
          language: formData.language,
          tags: formData.tags,
          description: formData.description,
        });

        const fileBlobUrl = URL.createObjectURL(file);
        window.__GLOBAL_HEALTH_FILE_CACHE__ = window.__GLOBAL_HEALTH_FILE_CACHE__ || {};
        window.__GLOBAL_HEALTH_FILE_CACHE__[uploadedDoc.id] = {
          file,
          url: fileBlobUrl,
          name: file.name
        };
        lastUploadedDoc = uploadedDoc;
        cardSummaries.push({ id: uploadedDoc.id, title: docTitle, summary: uploadedDoc.questionCards });
      }

      setPipelineState({ step: 'indexing', progress: 90 });
      setPipelineState({ step: 'completed', progress: 100, docId: lastUploadedDoc?.id, cardSummaries });
      if (showToast) {
        showToast(
          files.length > 1
            ? `${files.length} documents uploaded and indexed in backend database!`
            : 'Document successfully uploaded and indexed in backend database!'
        );
      }
    } catch (err) {
      setPipelineState({ step: 'failed', progress: 0, error: err?.message || 'Upload failed.' });
      if (showToast) showToast(err?.message || 'Failed to upload document to backend.');
    }
  };

  const resetForm = () => {
    setFiles([]);
    setFormData({
      title: '',
      category: '',
      subcategory: '',
      sourceType: 'WHO Guideline',
      description: '',
      language: 'English',
      tags: 'Clinical Guidance, Evidence Based, Protocol'
    });
    setPipelineState(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Header Info Banner */}
      <div className="bg-white dark:bg-[#0F1C36] rounded-2xl p-6 border border-emerald-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <UploadCloud className="w-6 h-6 text-[#059669] dark:text-emerald-400" />
            <span>{t('admin', 'uploadTitle', 'Upload Healthcare Knowledge Document')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 font-medium mt-1">
            {t('admin', 'uploadSubtitle', 'Add medical guidelines, clinical trials, or guidance protocols to knowledge base.')}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Pending Clinical Review
          </span>
        </div>
      </div>

      {/* Main Grid: Upload Area + Metadata Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (5 cols): File Dropper & Selected Files */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Drag & Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer bg-white dark:bg-[#0F1C36] flex flex-col items-center justify-center min-h-[240px] ${
              isDragging
                ? 'border-[#059669] bg-[#F4F9F6] dark:bg-[#15274D] scale-[1.01]'
                : 'border-emerald-200/80 dark:border-slate-800 hover:border-[#059669] dark:hover:border-emerald-400 hover:bg-[#F4F9F6] dark:hover:bg-slate-800/40'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              multiple
              accept=".pdf,.docx,.txt"
              className="hidden"
            />
            
            <div className="w-14 h-14 rounded-2xl bg-[#EBF5F0] dark:bg-emerald-900/50 text-[#059669] dark:text-emerald-400 flex items-center justify-center mb-3 shadow-xs">
              <UploadCloud className="w-7 h-7 stroke-[2.2]" />
            </div>

            <div className="text-sm font-black text-slate-900 dark:text-white mb-1">
              {t('admin', 'dropzoneTitle', 'Drag & Drop your document here')}
            </div>
            
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span>or </span><span className="text-[#059669] dark:text-emerald-400 font-bold underline">{t('admin', 'browseFiles', 'browse files')}</span> <span>{t('admin', 'fromComputer', 'from your computer')}</span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400 dark:text-slate-300 bg-slate-50 dark:bg-[#0B132B] px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800">
              <span>{t('admin', 'supportsFileTypes', 'Supports PDF, DOCX, TXT')}</span>
              <span>•</span>
              <span>Max {settings.systemLimits?.maxFileSizeMB || 50} MB</span>
            </div>
          </div>

          {/* Selected File List */}
          {files.length > 0 && (
            <div className="bg-white dark:bg-[#0F1C36] rounded-2xl p-4 border border-emerald-200/80 dark:border-slate-800 shadow-xs space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Selected Documents ({files.length})</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">Ready for extraction</span>
              </div>

              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <FileText className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{file.name}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-400">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.name.split('.').pop().toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(idx);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Guidelines Box */}
          <div className="bg-[#F4F9F6] dark:bg-[#0B132B] rounded-2xl p-4 border border-emerald-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
              <span>Indexing Standards</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-relaxed">
              Text is extracted (with optional OCR if configured), parsed into clinical cards or character-window chunks, and indexed for MySQL FULLTEXT retrieval (vector embeddings are added only when configured). All uploads remain Pending Clinical Review until approved.
            </p>
          </div>

        </div>

        {/* Right Column (7 cols): Document Metadata Form */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0F1C36] rounded-2xl p-6 sm:p-8 border border-emerald-200/80 dark:border-slate-800 shadow-xs space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white">{t('admin', 'docTaxonomyTitle', 'Document Metadata & Taxonomy')}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
              {t('admin', 'docTaxonomyDesc', 'Provide clinical categorization so the AI retrieval engine can filter by relevant domain.')}
            </p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Title */}
            <div>
              <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">
                {t('admin', 'docTitleLabel', 'Document Title')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Clinical Practice Guidelines for Adult Diabetes 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#0B132B] focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            {/* Category & Source Type Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">
                  {t('admin', 'medCategoryLabel', 'Primary Medical Category')} <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.category}
                  disabled={categoriesLoading}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: '' })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium bg-white dark:bg-[#0B132B]"
                >
                  <option value="" className="dark:bg-[#0B132B] dark:text-white">
                    {categoriesLoading ? 'Loading categories...' : '-- Select Primary Medical Category --'}
                  </option>
                  {[
                    { label: 'Landing page tiles', list: categories.filter((c) => c.section === 'life-stage') },
                    { label: 'Other categories', list: categories.filter((c) => c.section !== 'life-stage') },
                  ].filter((group) => group.list.length > 0).map((group) => (
                    <optgroup key={group.label} label={group.label} className="dark:bg-[#0B132B] dark:text-white">
                      {group.list.map((cat) => (
                        <option key={cat.id} value={cat.title} className="dark:bg-[#0B132B] dark:text-white">
                          {cat.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  After approval, question cards in this document appear on this category's page.
                </p>
                {categoriesError && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{categoriesError}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">
                  {t('admin', 'sourceTypeLabel', 'Source Type')} <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.sourceType}
                  onChange={(e) => setFormData({ ...formData, sourceType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium bg-white dark:bg-[#0B132B]"
                >
                  <option value="WHO Guideline" className="dark:bg-[#0B132B] dark:text-white">WHO Guideline</option>
                  <option value="Clinical Protocol" className="dark:bg-[#0B132B] dark:text-white">Clinical Protocol</option>
                  <option value="Research Journal" className="dark:bg-[#0B132B] dark:text-white">Research Journal</option>
                  <option value="Hospital Manual" className="dark:bg-[#0B132B] dark:text-white">Hospital Manual</option>
                  <option value="Government Health Advisory" className="dark:bg-[#0B132B] dark:text-white">Government Health Advisory</option>
                  <option value="Textbook / Reference" className="dark:bg-[#0B132B] dark:text-white">Textbook / Reference</option>
                </select>
              </div>
            </div>

            {/* Language & Tags Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">{t('admin', 'docLanguageLabel', 'Language')}</label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium bg-white dark:bg-[#0B132B]"
                >
                  <option value="English" className="dark:bg-[#0B132B] dark:text-white">English (EN)</option>
                  <option value="Hindi" className="dark:bg-[#0B132B] dark:text-white">Hindi (हिन्दी)</option>
                  <option value="Marathi" className="dark:bg-[#0B132B] dark:text-white">Marathi (मराठी)</option>
                  <option value="Gujarati" className="dark:bg-[#0B132B] dark:text-white">Gujarati (ગુજરાતી)</option>
                  <option value="Bengali" className="dark:bg-[#0B132B] dark:text-white">Bengali (বাংলা)</option>
                  <option value="Arabic" className="dark:bg-[#0B132B] dark:text-white">Arabic (العربية)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">{t('admin', 'tagsLabel', 'Tags / Keywords')}</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Comma-separated tags (e.g. Cardiology, BP, Adult)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#0B132B] focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block font-bold text-slate-900 dark:text-slate-200 mb-1.5">{t('admin', 'docDescOptional', 'Description (Optional)')}</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief summary of document clinical scope and audience..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#0B132B] focus:border-[#059669] dark:focus:border-emerald-400 outline-none text-xs sm:text-sm text-slate-900 dark:text-white font-medium resize-none"
              ></textarea>
            </div>

            {/* Upload Button */}
            {!pipelineState && (
              <button
                type="button"
                onClick={handleStartPipeline}
                disabled={files.length === 0}
                className={`w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  files.length > 0
                    ? 'bg-[#059669] hover:bg-[#047857] text-white shadow-md shadow-emerald-900/15'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                <UploadCloud className="w-5 h-5 stroke-[2.2]" />
                <span>Upload &amp; Process Document</span>
              </button>
            )}

            {/* PROCESSING PIPELINE STATUS DISPLAY */}
            {pipelineState && (
              <div className="p-5 rounded-2xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/80 dark:border-slate-800 space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                    {pipelineState.step === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : pipelineState.step === 'failed' ? (
                      <AlertTriangle className="w-5 h-5 text-rose-500" />
                    ) : (
                      <RefreshCw className="w-5 h-5 text-[#059669] dark:text-emerald-400 animate-spin" />
                    )}
                    <span>
                      {pipelineState.step === 'validating' && 'Stage 1/4: File Validation...'}
                      {pipelineState.step === 'extracting' && 'Stage 2/4: Uploading & Text Extraction...'}
                      {pipelineState.step === 'chunking' && 'Stage 3/4: Card Parsing & Chunking...'}
                      {pipelineState.step === 'indexing' && 'Stage 4/4: FULLTEXT Knowledge Indexing...'}
                      {pipelineState.step === 'completed' && 'Uploaded & Extracted! Pending Clinical Review.'}
                      {pipelineState.step === 'failed' && 'Upload or Extraction Failed.'}
                    </span>
                  </span>
                  <span className="font-black text-[#059669] dark:text-emerald-400 text-sm">{pipelineState.progress}%</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 rounded-full bg-emerald-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      pipelineState.step === 'completed' ? 'bg-emerald-500' : 'bg-[#059669]'
                    }`}
                    style={{ width: `${pipelineState.progress}%` }}
                  ></div>
                </div>

                {/* Processing Steps Checklist */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-semibold">
                  <div className={`p-2 rounded-lg flex items-center gap-1.5 ${pipelineState.progress >= 25 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('admin', 'stepValidated', 'Validated')}</span>
                  </div>
                  <div className={`p-2 rounded-lg flex items-center gap-1.5 ${pipelineState.progress >= 50 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('admin', 'stepExtracted', 'Extracted')}</span>
                  </div>
                  <div className={`p-2 rounded-lg flex items-center gap-1.5 ${pipelineState.progress >= 75 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('admin', 'stepChunked', 'Chunked')}</span>
                  </div>
                  <div className={`p-2 rounded-lg flex items-center gap-1.5 ${pipelineState.progress === 100 ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t('admin', 'stepPendingReview', 'Pending Review')}</span>
                  </div>
                </div>

                {pipelineState.cardSummaries?.map((c) => (
                  <QuestionCardSummary key={c.id} title={files.length > 1 ? c.title : null} summary={c.summary} />
                ))}

                {/* Action buttons after completion */}
                {pipelineState.step === 'completed' && (
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button
                      onClick={() => navigateTo('library')}
                      className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-[#059669] text-white font-bold text-xs hover:bg-[#047857] transition-colors cursor-pointer text-center"
                    >
                      View in Document Library
                    </button>
                    <button
                      onClick={resetForm}
                      className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white border border-emerald-200/80 text-slate-900 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer text-center"
                    >
                      Upload Another Document
                    </button>
                  </div>
                )}

                {pipelineState.step === 'failed' && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between gap-3">
                    <span>{pipelineState.error || 'Upload failed. Please check backend connection and try again.'}</span>
                    <button
                      onClick={() => setPipelineState(null)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 cursor-pointer shrink-0"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
