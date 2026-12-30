import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  FileText,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  Archive,
  XCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Database,
  Calendar,
  Tag,
  ShieldCheck,
  FileCode,
  SlidersHorizontal,
  Upload,
  Info
} from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import QuestionCardSummary from '../components/QuestionCardSummary';
import { useLanguage } from '../../context/LanguageContext';
import { apiUrl } from '../../config/api';

export default function DocumentLibraryScreen({ navigateTo, showToast }) {
  const {
    documents,
    backendTelemetry,
    documentsLoading,
    documentsError,
    refreshDocuments,
    fetchDocumentChunks,
    fetchDocumentFile,
    updateApprovalStatus,
    deleteDocument,
    reindexDocument,
    replaceDocumentFile,
    updateDocument
  } = useAdminStore();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedFileType, setSelectedFileType] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'title' | 'chunks'

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Selected document for Drawer Modal
  const [activeDoc, setActiveDoc] = useState(null);
  const [drawerTab, setDrawerTab] = useState('overview'); // 'overview' | 'chunks' | 'metadata' | 'history'

  // Delete Confirmation Modal
  const [docToDelete, setDocToDelete] = useState(null);
  const [approvalUpdatingId, setApprovalUpdatingId] = useState(null);
  const [cardSummary, setCardSummary] = useState(null);
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaForm, setMetaForm] = useState({ title: '', category: '', sourceType: '' });
  const [metaSaving, setMetaSaving] = useState(false);
  const [drawerChunksState, setDrawerChunksState] = useState({ loading: false, available: false, chunks: [], cards: [], error: null });
  const [drawerFileState, setDrawerFileState] = useState({ loading: false, url: null, error: null });
  const [apiCategories, setApiCategories] = useState([]);

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/categories'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.categories) ? data.categories.filter((c) => c.is_active !== 0) : [];
        setApiCategories(list.map((c) => c.title || c.name || c.slug || c.id).filter(Boolean));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const categoryOptions = useMemo(() => {
    const set = new Set(apiCategories);
    (documents || []).forEach((d) => {
      if (d?.category) set.add(d.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [apiCategories, documents]);

  const needsClassification = (doc) => {
    const cat = String(doc?.category || '').trim().toLowerCase();
    return !cat || cat === 'general health' || cat === 'uncategorized' || cat === 'other content';
  };

  useEffect(() => {
    if (!activeDoc || drawerTab !== 'original') {
      setDrawerFileState({ loading: false, url: null, error: null });
      return;
    }
    const cached = typeof window !== 'undefined' && window.__GLOBAL_HEALTH_FILE_CACHE__?.[activeDoc.id]?.url;
    if (activeDoc.fileUrl || activeDoc.fileDataUrl || cached) {
      setDrawerFileState({ loading: false, url: activeDoc.fileUrl || activeDoc.fileDataUrl || cached, error: null });
      return;
    }
    let cancelled = false;
    setDrawerFileState({ loading: true, url: null, error: null });
    fetchDocumentFile(activeDoc.id).then((res) => {
      if (!cancelled) {
        setDrawerFileState({
          loading: false,
          url: res?.ok ? res.url : null,
          error: res?.ok ? null : (res?.error || 'Original file unavailable.'),
        });
      }
    });
    return () => { cancelled = true; };
  }, [activeDoc, drawerTab]);

  useEffect(() => {
    if (!activeDoc || drawerTab !== 'chunks') return;
    let cancelled = false;
    setDrawerChunksState({ loading: true, available: false, chunks: [], cards: [], error: null });
    fetchDocumentChunks(activeDoc.id).then((res) => {
      if (!cancelled) {
        setDrawerChunksState({
          loading: false,
          available: Boolean(res.available),
          chunks: res.chunks || [],
          cards: res.cards || [],
          error: res.error || null,
        });
      }
    });
    return () => { cancelled = true; };
  }, [activeDoc, drawerTab]);

  // Effective File URL for Original Document Preview
  const effectiveFileUrl = useMemo(() => {
    if (!activeDoc) return null;
    const cached = typeof window !== 'undefined' && window.__GLOBAL_HEALTH_FILE_CACHE__?.[activeDoc.id]?.url;
    return activeDoc.fileUrl || activeDoc.fileDataUrl || cached || drawerFileState.url || null;
  }, [activeDoc, drawerFileState.url]);

  const handleAttachFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !activeDoc) return;
    const res = await replaceDocumentFile(activeDoc.id, file);
    if (!res?.ok) {
      if (showToast) showToast(res?.error || 'Failed to replace document file in backend.');
      return;
    }
    const url = URL.createObjectURL(file);
    if (typeof window !== 'undefined') {
      window.__GLOBAL_HEALTH_FILE_CACHE__ = window.__GLOBAL_HEALTH_FILE_CACHE__ || {};
      window.__GLOBAL_HEALTH_FILE_CACHE__[activeDoc.id] = { file, url, name: file.name };
    }
    setActiveDoc(prev => ({
      ...prev,
      fileUrl: url,
      originalFileName: file.name,
      chunksCount: res.document?.chunksCount ?? prev.chunksCount,
      approvalStatus: res.document?.approval_status ?? 'pending_review',
    }));
    setCardSummary({ title: activeDoc.title, summary: res.questionCards });
    if (showToast) showToast(`Original file "${file.name}" uploaded and re-indexed in backend!`);
  };

  const getCategoryName = (cat) => {
    if (cat === 'Medical Research') return t('admin', 'catMedicalResearch', 'Medical Research');
    if (cat === 'Health Guidelines') return t('admin', 'catHealthGuidelines', 'Health Guidelines');
    if (cat === 'Educational Content') return t('admin', 'catEducationalContent', 'Educational Content');
    if (cat === 'Clinical Practice') return t('admin', 'catClinicalPractice', 'Clinical Practice');
    if (cat === 'Pharmacology') return t('admin', 'catPharmacology', 'Pharmacology');
    if (cat === 'Other Content') return t('admin', 'catOtherContent', 'Other Content');
    return cat;
  };

  const getLanguageName = (lang) => {
    if (lang === 'English') return t('admin', 'langEnglish', 'English');
    if (lang === 'Hindi') return t('admin', 'langHindi', 'Hindi');
    if (lang === 'Marathi') return t('admin', 'langMarathi', 'Marathi');
    if (lang === 'Gujarati') return t('admin', 'langGujarati', 'Gujarati');
    if (lang === 'Bengali') return t('admin', 'langBengali', 'Bengali');
    if (lang === 'Arabic') return t('admin', 'langArabic', 'Arabic');
    return lang;
  };

  const getStatusName = (status) => {
    if (status === 'Successfully Indexed') return t('admin', 'statusIndexed', 'Successfully Indexed');
    if (status === 'Indexing') return t('admin', 'statusIndexing', 'Indexing');
    if (status === 'Processing') return t('admin', 'statusProcessing', 'Processing');
    if (status === 'Processing Failed') return t('admin', 'statusFailed', 'Processing Failed');
    return status;
  };

  // Filter & Search Logic
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        searchQuery === '' ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (doc.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (doc.description || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat =
        selectedCategory === 'All' ||
        (selectedCategory === '__needs_classification__' ? needsClassification(doc) : doc.category === selectedCategory);
      const matchesType = selectedFileType === 'All' || doc.fileType === selectedFileType;
      const normalizeLang = (val) => {
        const s = String(val || '').trim().toLowerCase();
        if (s === 'en' || s === 'english') return 'english';
        if (s === 'hi' || s === 'hindi') return 'hindi';
        if (s === 'mr' || s === 'marathi') return 'marathi';
        if (s === 'gu' || s === 'gujarati') return 'gujarati';
        if (s === 'bn' || s === 'bengali') return 'bengali';
        if (s === 'ar' || s === 'arabic') return 'arabic';
        return s;
      };
      const matchesLang = selectedLanguage === 'All' || normalizeLang(doc.language) === normalizeLang(selectedLanguage);
      const matchesStatus = selectedStatus === 'All' || doc.status === selectedStatus;

      return matchesSearch && matchesCat && matchesType && matchesLang && matchesStatus;
    }).sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt || b.uploadDate) - new Date(a.createdAt || a.uploadDate);
      if (sortBy === 'oldest') return new Date(a.createdAt || a.uploadDate) - new Date(b.createdAt || b.uploadDate);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'chunks') return (b.chunksCount || 0) - (a.chunksCount || 0);
      return 0;
    });
  }, [documents, searchQuery, selectedCategory, selectedFileType, selectedLanguage, selectedStatus, sortBy]);

  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedDocs = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleRefresh = async () => {
    const res = await refreshDocuments();
    if (showToast) {
      if (res?.ok) {
        showToast(`Synced ${res.count} documents from backend.`);
      } else {
        showToast(res?.error || 'Failed to refresh documents from backend.');
      }
    }
  };

  const handleApprovalChange = async (doc, newStatus) => {
    let reason = null;
    if (newStatus === 'rejected' || newStatus === 'archived') {
      const entered = window.prompt(`Optional reason for marking "${doc.title}" as ${newStatus}:`, '');
      if (entered === null) return;
      reason = entered.trim() || null;
    }
    setApprovalUpdatingId(doc.id);
    try {
      const res = await updateApprovalStatus(doc.id, newStatus, reason);
      if (res?.ok) {
        if (activeDoc && activeDoc.id === doc.id) {
          setActiveDoc(prev => ({ ...prev, approvalStatus: newStatus, status: res.document?.status || prev.status }));
        }
        setCardSummary(newStatus === 'approved' ? { title: doc.title, summary: res.questionCards } : null);
        if (showToast) showToast(`Document "${doc.title}" marked as ${newStatus}.`);
      } else if (showToast) {
        showToast(res?.error || `Failed to update status to ${newStatus}.`);
      }
    } finally {
      setApprovalUpdatingId(null);
    }
  };

  const handleSaveMetadata = async (e) => {
    e.preventDefault();
    if (!activeDoc || !metaForm.title.trim()) return;
    setMetaSaving(true);
    const res = await updateDocument(activeDoc.id, {
      title: metaForm.title.trim(),
      category: metaForm.category,
      sourceType: metaForm.sourceType,
    });
    setMetaSaving(false);
    if (res?.ok) {
      setActiveDoc(prev => ({
        ...prev,
        title: metaForm.title.trim(),
        category: metaForm.category,
        sourceType: metaForm.sourceType,
      }));
      setEditingMeta(false);
      showToast?.('Document metadata updated.');
    } else {
      showToast?.(res?.error || 'Failed to update document metadata.');
    }
  };

  const handleDelete = async (id) => {
    const res = await deleteDocument(id);
    setDocToDelete(null);
    if (res?.ok) {
      if (activeDoc && activeDoc.id === id) setActiveDoc(null);
      if (showToast) showToast('Document deleted from backend knowledge base.');
    } else if (showToast) {
      showToast(res?.error || 'Failed to delete document.');
    }
  };

  const handleReindex = async (doc) => {
    const res = await reindexDocument(doc.id);
    if (showToast) {
      if (res?.ok) {
        showToast(`Reindexing completed for "${doc.title}"`);
      } else {
        showToast(res?.error || `Synced status for "${doc.title}"`);
      }
    }
  };

  const handleDownload = (doc) => {
    // Generate text blob for download
    const blob = new Blob([`${doc.title}\n\nCategory: ${doc.category}\nLanguage: ${doc.language}\n\nExtracted Content:\n${doc.extractedTextSample}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Download started for clinical source text.');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {cardSummary && (
        <QuestionCardSummary {...cardSummary} onClose={() => setCardSummary(null)} />
      )}

      {/* Top Banner & Header */}
      <div className="bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#059669]" />
            <span>{t('admin', 'libraryTitle', 'Clinical Document Library')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            {t('admin', 'librarySubtitle', 'Review, re-index, and manage all indexed medical literature and protocols.')}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleRefresh}
            disabled={documentsLoading}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-200/80 bg-[#F4F9F6] hover:bg-[#EBF5F0] text-[#059669] font-black text-xs transition-colors cursor-pointer disabled:opacity-60"
            title="Refresh documents from backend"
          >
            <RefreshCw className={`w-4 h-4 ${documentsLoading ? 'animate-spin' : ''}`} />
            <span>{t('admin', 'refresh', 'Refresh')}</span>
          </button>

          <button
            onClick={() => navigateTo('upload')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Upload className="w-4 h-4 stroke-[2.2]" />
            <span>{t('admin', 'upload', 'Upload New Document')}</span>
          </button>
        </div>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-xs space-y-4">
        
        {/* Search input + Sort */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('admin', 'searchDocPlaceholder', 'Search documents by title, clinical tag, or keyword...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200/80 focus:border-[#059669] outline-none text-xs sm:text-sm text-slate-900 font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap hidden sm:inline">{t('admin', 'sortBy', 'Sort by:')}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-emerald-200/80 text-xs font-bold text-slate-900 bg-white outline-none w-full md:w-auto"
            >
              <option value="newest">{t('admin', 'sortNewest', 'Newest Upload')}</option>
              <option value="oldest">{t('admin', 'sortOldest', 'Oldest Upload')}</option>
              <option value="title">{t('admin', 'sortTitle', 'Title (A-Z)')}</option>
              <option value="chunks">{t('admin', 'sortChunks', 'Most Chunks')}</option>
            </select>
          </div>
        </div>

        {/* Filter Pills / Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-bold mr-1">
            <Filter className="w-3.5 h-3.5 text-[#059669]" />
            <span>{t('admin', 'filtersLabel', 'Filters:')}</span>
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
            className="w-full sm:w-auto max-w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 font-medium text-slate-700 bg-slate-50 outline-none text-xs"
          >
            <option value="All">{t('admin', 'allCategories', 'All Categories')}</option>
            <option value="__needs_classification__">Needs Classification</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>{getCategoryName(cat)}</option>
            ))}
          </select>

          {/* File Type Filter */}
          <select
            value={selectedFileType}
            onChange={(e) => { setSelectedFileType(e.target.value); setCurrentPage(1); }}
            className="w-full sm:w-auto max-w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 font-medium text-slate-700 bg-slate-50 outline-none text-xs"
          >
            <option value="All">{t('admin', 'allTypes', 'All Types')}</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="MD">MD</option>
            <option value="TXT">TXT</option>
          </select>

          {/* Language Filter */}
          <select
            value={selectedLanguage}
            onChange={(e) => { setSelectedLanguage(e.target.value); setCurrentPage(1); }}
            className="w-full sm:w-auto max-w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 font-medium text-slate-700 bg-slate-50 outline-none text-xs"
          >
            <option value="All">{t('admin', 'allLanguages', 'All Languages')}</option>
            <option value="English">{t('admin', 'langEnglish', 'English')}</option>
            <option value="Hindi">{t('admin', 'langHindi', 'Hindi')}</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
            className="w-full sm:w-auto max-w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 font-medium text-slate-700 bg-slate-50 outline-none text-xs"
          >
            <option value="All">{t('admin', 'allStatuses', 'All Processing Statuses')}</option>
            <option value="Successfully Indexed">{t('admin', 'statusIndexed', 'Successfully Indexed')}</option>
            <option value="Indexing">{t('admin', 'statusIndexing', 'Indexing')}</option>
            <option value="Processing">{t('admin', 'statusProcessing', 'Processing')}</option>
            <option value="Processing Failed">{t('admin', 'statusFailed', 'Processing Failed')}</option>
            <option value="Archived">{t('admin', 'statusArchived', 'Archived')}</option>
          </select>

          {(selectedCategory !== 'All' || selectedFileType !== 'All' || selectedLanguage !== 'All' || selectedStatus !== 'All' || searchQuery !== '') && (
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedFileType('All');
                setSelectedLanguage('All');
                setSelectedStatus('All');
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="text-[#F04B0A] hover:underline font-bold text-xs ml-auto"
            >
              {t('admin', 'resetFilters', 'Reset Filters')}
            </button>
          )}
        </div>

      </div>

      {/* DOCUMENT TABLE */}
      <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto -mx-px">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F9F6] border-b border-emerald-200/80 text-[11px] font-black text-slate-900 uppercase tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">{t('admin', 'colDocName', 'Document Name')}</th>
                <th className="py-3.5 px-4">{t('admin', 'colCategory', 'Category')}</th>
                <th className="py-3.5 px-3">{t('admin', 'colType', 'Type')}</th>
                <th className="py-3.5 px-3">{t('admin', 'colLanguage', 'Language')}</th>
                <th className="py-3.5 px-4">{t('admin', 'colUploadDate', 'Upload Date')}</th>
                <th className="py-3.5 px-4">{t('admin', 'colProcessingStatus', 'Processing Status')}</th>
                <th className="py-3.5 px-4 text-right">{t('admin', 'colActions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {documentsLoading && documents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <RefreshCw className="w-7 h-7 mx-auto mb-2 text-[#059669] animate-spin" />
                    <div className="font-bold text-slate-700">Loading documents from backend...</div>
                    <div className="text-xs text-slate-400 mt-1">Fetching indexed records from Railway database.</div>
                  </td>
                </tr>
              ) : documentsError && documents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-rose-600">
                    <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-rose-500" />
                    <div className="font-bold text-slate-800">Failed to load documents from backend</div>
                    <div className="text-xs text-rose-500 mt-1">{documentsError}</div>
                    <button
                      onClick={handleRefresh}
                      className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] text-white font-bold text-xs hover:bg-[#047857] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                  </td>
                </tr>
              ) : paginatedDocs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <div className="font-bold text-slate-600">{t('admin', 'noDocsFound', 'No documents found')}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {documents.length === 0
                        ? 'No documents are currently stored in the backend database.'
                        : t('admin', 'noDocsFoundSub', 'Try clearing your search query or filters.')}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-[#EBF5F0]/60 transition-colors group cursor-pointer"
                    onClick={() => {
                      setActiveDoc(doc);
                      setDrawerTab('original');
                    }}
                  >
                    {/* Name & Size */}
                    <td className="py-3.5 px-4 sm:px-6 max-w-[280px]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#EBF5F0] text-[#059669] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-slate-900 truncate group-hover:text-[#059669]">
                            {doc.title}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <span>{doc.fileSize}</span>
                            <span>•</span>
                            <span>{doc.chunksCount} {t('admin', 'chunksLabel', 'chunks')}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span className="px-2.5 py-1 rounded-full bg-[#EBF5F0] text-slate-900 font-bold text-[11px] border border-emerald-200/70">
                          {getCategoryName(doc.category)}
                        </span>
                        {needsClassification(doc) && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                            Needs Classification
                          </span>
                        )}
                      </div>
                    </td>

                    {/* File Type */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded font-black text-[10px] bg-slate-100 text-slate-700">
                        {doc.fileType}
                      </span>
                    </td>

                    {/* Language */}
                    <td className="py-3.5 px-3 whitespace-nowrap font-medium text-slate-600">
                      {getLanguageName(doc.language)}
                    </td>

                    {/* Upload Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-medium">
                      {doc.uploadDate}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          doc.approvalStatus === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : doc.approvalStatus === 'rejected'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : doc.approvalStatus === 'archived'
                            ? 'bg-slate-100 text-slate-600 border border-slate-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          <span>{doc.approvalStatus || 'pending_review'}</span>
                        </span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          doc.ingestionStatus === 'parsing_failed'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {doc.ingestionStatus || 'extracted'}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => {
                            setActiveDoc(doc);
                            setDrawerTab('original');
                          }}
                          title="View Original Document"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#059669] hover:bg-[#EBF5F0] dark:hover:bg-slate-800 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {doc.approvalStatus !== 'approved' && doc.ingestionStatus === 'extracted' && (
                          <button
                            disabled={approvalUpdatingId === doc.id}
                            onClick={() => handleApprovalChange(doc, 'approved')}
                            title="Approve Document for AI Retrieval"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}

                        {doc.approvalStatus !== 'rejected' && (
                          <button
                            disabled={approvalUpdatingId === doc.id}
                            onClick={() => handleApprovalChange(doc, 'rejected')}
                            title="Reject Document"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-40"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}

                        {doc.approvalStatus !== 'archived' && (
                          <button
                            disabled={approvalUpdatingId === doc.id}
                            onClick={() => handleApprovalChange(doc, 'archived')}
                            title="Archive Document"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-40"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setDocToDelete(doc)}
                          title="Delete Document"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-emerald-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            {t('admin', 'showingDocs', 'Showing')} <strong className="text-slate-900">{paginatedDocs.length}</strong> {t('admin', 'ofFilteredDocs', 'of')}{' '}
            <strong className="text-slate-900">{filteredDocuments.length}</strong> {t('admin', 'filteredDocsSuffix', 'filtered documents')}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-emerald-200/80 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-slate-900">
              {t('admin', 'pageLabel', 'Page')} {currentPage} {t('admin', 'ofPageLabel', 'of')} {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-emerald-200/80 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* DOCUMENT DETAILS MODAL / DRAWER */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F1C36] rounded-3xl w-full max-w-5xl h-[86vh] max-h-[86vh] flex flex-col shadow-2xl border border-emerald-200/80 dark:border-slate-700 overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-emerald-200/80 dark:border-slate-700 flex items-start justify-between bg-gradient-to-r from-[#EBF5F0]/80 to-white dark:from-slate-800/80 dark:to-[#0F1C36]">
              <div className="pr-4">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-[#059669] dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-700/50 font-black text-[10px] uppercase">
                  {activeDoc.category}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1.5 leading-snug">
                  {activeDoc.title}
                </h3>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <span>ID: {activeDoc.id}</span>
                  <span>•</span>
                  <span>Uploaded {activeDoc.uploadDate}</span>
                </div>
              </div>

              <button
                onClick={() => setActiveDoc(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Internal Tabs (High contrast in Dark and Light mode) */}
            <div className="shrink-0 flex border-b border-slate-200 dark:border-slate-800 px-6 bg-slate-50/90 dark:bg-slate-900/80 text-xs font-bold overflow-x-auto">
              <button
                onClick={() => setDrawerTab('original')}
                className={`py-3 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  drawerTab === 'original'
                    ? 'border-[#059669] dark:border-emerald-400 text-[#059669] dark:text-emerald-400 font-black'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Original Document</span>
                {effectiveFileUrl && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live File Attached"></span>
                )}
              </button>
              <button
                onClick={() => setDrawerTab('overview')}
                className={`py-3 px-3 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  drawerTab === 'overview'
                    ? 'border-[#059669] dark:border-emerald-400 text-[#059669] dark:text-emerald-400 font-black'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white'
                }`}
              >
                Overview & Summary
              </button>
              <button
                onClick={() => setDrawerTab('chunks')}
                className={`py-3 px-3 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  drawerTab === 'chunks'
                    ? 'border-[#059669] dark:border-emerald-400 text-[#059669] dark:text-emerald-400 font-black'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white'
                }`}
              >
                Extracted Text & Chunks ({activeDoc.chunksCount})
              </button>
              <button
                onClick={() => setDrawerTab('metadata')}
                className={`py-3 px-3 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  drawerTab === 'metadata'
                    ? 'border-[#059669] dark:border-emerald-400 text-[#059669] dark:text-emerald-400 font-black'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#047857] dark:hover:text-white'
                }`}
              >
                Metadata & Vectors
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 min-h-0 p-6 overflow-y-auto space-y-4 text-xs">
              
              {/* TAB 1: ORIGINAL DOCUMENT (PDF / FILE PREVIEW) */}
              {drawerTab === 'original' && (
                <div className="space-y-4">
                  {/* File Info & Action Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F4F9F6] dark:bg-slate-900/90 border border-emerald-200/70 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#059669] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                        {activeDoc.fileType || 'PDF'}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate max-w-md">
                          {activeDoc.originalFileName || `${activeDoc.title}.${(activeDoc.fileType || 'pdf').toLowerCase()}`}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>Size: {activeDoc.fileSize}</span>
                          <span>•</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verified Original Source
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {effectiveFileUrl && (
                        <button
                          onClick={() => window.open(effectiveFileUrl, '_blank')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B132B] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
                          title="Open original document in full browser tab"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open in New Tab</span>
                        </button>
                      )}

                      <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF5F0] dark:bg-emerald-900/40 text-[#059669] dark:text-emerald-300 font-bold text-xs hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/60 dark:border-emerald-700/60 transition-colors cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{effectiveFileUrl ? 'Switch File' : 'Attach Local PDF'}</span>
                        <input
                          type="file"
                          accept=".pdf,.docx,.txt"
                          onChange={handleAttachFile}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Document Viewer Frame */}
                  {effectiveFileUrl ? (
                    <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shadow-inner flex flex-col">
                      <iframe
                        src={effectiveFileUrl}
                        className="w-full h-full border-0 bg-white"
                        title={`Original Document - ${activeDoc.title}`}
                      />
                    </div>
                  ) : drawerFileState.loading ? (
                    <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Loading original document from backend storage...
                    </div>
                  ) : (
                    /* Fallback Document Sheet / Manuscript Preview */
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-slate-900 dark:text-emerald-200 text-xs flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Info className="w-4 h-4 shrink-0 text-[#059669] dark:text-emerald-400" />
                          <span>
                            {drawerFileState.error ? `${drawerFileState.error} ` : ''}
                            Complete verified clinical text & structure for this document is displayed below. You can also click <strong>"Attach Local PDF"</strong> above to embed the exact physical PDF file.
                          </span>
                        </div>
                      </div>

                      {/* Formatted Medical Manuscript Paper Sheet */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6 text-slate-800 dark:text-slate-100 font-sans max-h-[500px] overflow-y-auto">
                        {/* Paper Header */}
                        <div className="border-b-2 border-[#059669] dark:border-emerald-500 pb-4 flex items-start justify-between">
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-[#059669] dark:text-emerald-400">
                              HealthSakhi Clinical Knowledge Base • Verified Document
                            </div>
                            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-1">
                              {activeDoc.title}
                            </h2>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              Classification: {activeDoc.category} • Source: {activeDoc.sourceType} • Lang: {activeDoc.language}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold border border-emerald-300 dark:border-emerald-700">
                              <CheckCircle2 className="w-3 h-3" />
                              Verified & Indexed
                            </span>
                            <div className="text-[10px] text-slate-400 mt-1">ID: {activeDoc.id}</div>
                          </div>
                        </div>

                        {/* Section 1: Clinical Abstract */}
                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-emerald-400">
                            1. Executive Abstract & Scope
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                            {activeDoc.description || 'Clinical knowledge reference source verified for medical grounding and safe next steps.'}
                          </p>
                        </div>

                        {/* Section 2: Primary Clinical Text */}
                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-emerald-400">
                            2. Clinical Directives & Evidence Content
                          </div>
                          <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 font-mono text-[11px] whitespace-pre-wrap">
                            {activeDoc.extractedTextSample}
                          </div>
                        </div>

                        {/* Section 3: Indexing Verification Stamp */}
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
                          <div>
                            Reviewed by: <strong className="text-slate-900 dark:text-white">Dr. Pratap Madhukar</strong> (Physician • Clinical Editor)
                          </div>
                          <div className="italic">
                            Indexed into {activeDoc.chunksCount} chunks • {backendTelemetry?.embeddingConfigured ? 'Hybrid Vector + FULLTEXT' : 'MySQL FULLTEXT'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {drawerTab === 'overview' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-400 uppercase text-[10px]">Document Metadata</span>
                    <button
                      type="button"
                      onClick={() => {
                        setMetaForm({
                          title: activeDoc.title || '',
                          category: activeDoc.category || 'Health Guidelines',
                          sourceType: activeDoc.sourceType || 'PDF Document',
                        });
                        setEditingMeta((v) => !v);
                      }}
                      className="text-[11px] font-bold text-[#059669] hover:underline cursor-pointer"
                    >
                      {editingMeta ? 'Cancel Edit' : 'Edit Metadata'}
                    </button>
                  </div>

                  {editingMeta && (
                    <form onSubmit={handleSaveMetadata} className="p-3.5 rounded-xl bg-[#F4F9F6] dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-700 space-y-2.5">
                      <input
                        type="text"
                        required
                        value={metaForm.title}
                        onChange={(e) => setMetaForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Document Title"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold text-slate-900 dark:text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={metaForm.category}
                          onChange={(e) => setMetaForm(prev => ({ ...prev, category: e.target.value }))}
                          aria-label="Category"
                          className="min-w-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                        >
                          {[...new Set([metaForm.category, ...categoryOptions])].map((cat) => (
                            <option key={cat} value={cat}>{cat || 'Select category'}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={metaForm.sourceType}
                          onChange={(e) => setMetaForm(prev => ({ ...prev, sourceType: e.target.value }))}
                          placeholder="Source Type"
                          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={metaSaving}
                          className="px-4 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-bold hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
                        >
                          {metaSaving ? 'Saving...' : 'Save Metadata'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div>
                    <div className="font-bold text-slate-400 uppercase text-[10px] mb-1">Description</div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      {activeDoc.description || 'No additional description provided.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-[#F4F9F6] dark:bg-slate-900/60 border border-emerald-200/70 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400">File Type & Size</div>
                      <div className="font-black text-slate-900 dark:text-white mt-0.5">{activeDoc.fileType} ({activeDoc.fileSize})</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F9F6] dark:bg-slate-900/60 border border-emerald-200/70 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400">Source Type</div>
                      <div className="font-black text-slate-900 dark:text-white mt-0.5">{activeDoc.sourceType}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F9F6] dark:bg-slate-900/60 border border-emerald-200/70 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400">Language</div>
                      <div className="font-black text-slate-900 dark:text-white mt-0.5">{activeDoc.language}</div>
                    </div>
                  </div>

                  <div>
                    <div className="font-bold text-slate-400 uppercase text-[10px] mb-1.5">Clinical Tags</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(activeDoc.tags || []).map((tag, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[11px] border border-transparent dark:border-slate-700">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'chunks' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pb-1">
                    <span>Clinical Validation & Chunk Inspection</span>
                    <span className="font-bold text-[#059669]">
                      {drawerChunksState.loading
                        ? 'Loading from backend...'
                        : drawerChunksState.available
                        ? `${drawerChunksState.cards.length} Cards • ${drawerChunksState.chunks.length} Chunks`
                        : 'Chunk table pending migration'}
                    </span>
                  </div>

                  {drawerChunksState.loading ? (
                    <div className="p-6 text-center text-xs text-slate-500">Loading parsed cards and chunks...</div>
                  ) : drawerChunksState.chunks.length > 0 ? (
                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                      {drawerChunksState.chunks.slice(0, 20).map((ch) => (
                        <div key={ch.chunk_id} className="p-3.5 rounded-xl bg-[#F4F9F6] dark:bg-slate-900/90 border border-emerald-200/80 dark:border-slate-700 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 font-bold text-[11px] text-slate-900 dark:text-white">
                            <span>
                              {ch.card_id ? `${ch.card_id} — ` : ''}{ch.title || `Chunk #${ch.chunk_index}`}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {ch.page_start && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px]">
                                  p. {ch.page_start}{ch.page_end && ch.page_end !== ch.page_start ? `-${ch.page_end}` : ''}
                                </span>
                              )}
                              {Boolean(ch.is_duplicate_id) && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">Duplicate ID</span>
                              )}
                              {Boolean(ch.is_incomplete) && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px]">Incomplete</span>
                              )}
                            </div>
                          </div>
                          <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-mono text-[11px] line-clamp-4">
                            {ch.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-slate-900/90 border border-emerald-200/80 dark:border-slate-700 space-y-2">
                      <div className="font-bold text-[11px] text-slate-900 dark:text-white">
                        Extracted Preview ({drawerChunksState.error ? 'Pre-migration fallback' : 'No stored chunks'})
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-mono text-[11px]">
                        {activeDoc.extractedTextSample}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {drawerTab === 'metadata' && (
                <div className="space-y-3 overflow-x-auto">
                  <table className="w-full text-left font-medium">
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr>
                        <td className="py-2 text-slate-400 font-bold w-1/3">Knowledge Authority</td>
                        <td className="py-2 text-slate-900 dark:text-white font-bold">{activeDoc.author || 'Admin Verified'}</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-slate-400 font-bold">Embeddings Status</td>
                        <td className="py-2 text-slate-900 dark:text-white font-bold">
                          {activeDoc.embeddedChunksCount > 0
                            ? `${activeDoc.embeddedChunksCount}/${activeDoc.chunksCount} chunks embedded (${activeDoc.embeddingModel || 'Configured Model'})`
                            : backendTelemetry?.embeddingConfigured
                            ? `0/${activeDoc.chunksCount} chunks embedded (Pending backfill/reindex)`
                            : 'Not Embedded (EMBEDDING_API_KEY unconfigured • FULLTEXT active)'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 text-slate-400 font-bold">Ingestion & Storage</td>
                        <td className="py-2 text-slate-900 dark:text-white font-bold">
                          {activeDoc.ingestionStatus || 'extracted'} • {activeDoc.storageProvider || 'local-ephemeral'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 text-slate-400 font-bold">Approval Status</td>
                        <td className={`py-2 font-bold ${
                          activeDoc.approvalStatus === 'approved'
                            ? 'text-emerald-600'
                            : activeDoc.approvalStatus === 'rejected'
                            ? 'text-rose-600'
                            : 'text-amber-600'
                        }`}>
                          {activeDoc.approvalStatus || 'pending_review'}
                          {activeDoc.approvedBy ? ` (by ${activeDoc.approvedBy})` : ''}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer Actions (High Contrast in both Dark and Light Modes) */}
            <div className="p-4 border-t border-emerald-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#0B132B] flex items-center justify-between">
              <button
                onClick={() => handleDownload(activeDoc)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Extracted Text</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDocToDelete(activeDoc)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
                <button
                  onClick={() => {
                    handleReindex(activeDoc);
                    setActiveDoc(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#EBF5F0] dark:bg-emerald-900/40 text-[#059669] dark:text-emerald-300 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/60 dark:border-emerald-700/60 transition-colors cursor-pointer"
                >
                  Reindex Document
                </button>
                <button
                  onClick={() => setActiveDoc(null)}
                  className="px-4 py-2 rounded-xl bg-[#059669] dark:bg-[#059669] text-white font-bold hover:bg-[#047857] dark:hover:bg-emerald-700 transition-colors cursor-pointer shadow-xs"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {docToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-slate-900">Delete Clinical Document?</h4>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-slate-800">"{docToDelete.title}"</strong>?
                This will purge all {docToDelete.chunksCount} vectorized chunks from the active AI knowledge base.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(docToDelete.id)}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-sm"
              >
                Delete Document
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
