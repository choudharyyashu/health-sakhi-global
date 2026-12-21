import React, { useState, useEffect, useCallback } from 'react';
import { Globe, Clock, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { apiUrl } from '../../config/api';
import { getRealAuthToken } from '../../context/RealAuthContext';

const getAuthHeaders = () => {
  const token = getRealAuthToken() || sessionStorage.getItem('globalhealth_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function LanguageApprovalManagerScreen({ showToast }) {
  const [docs, setDocs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submittingKey, setSubmittingKey] = useState(null);
  const [previewDocId, setPreviewDocId] = useState(null);

  const loadDocuments = useCallback(() => {
    setLoading(true);
    setError('');
    fetch(apiUrl('/api/documents'), { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => setDocs(Array.isArray(data?.documents) ? data.documents : []))
      .catch((err) => setError(err.message || 'Unable to load documents.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleLanguageAction = async (docId, language, action) => {
    let reason = '';
    if (action === 'reject') {
      reason = window.prompt(`Enter rejection reason for ${language.toUpperCase()}:`) || '';
      if (!reason.trim()) {
        setError('Rejection reason is required.');
        return;
      }
    }
    if (!window.confirm(`Confirm ${action} for ${language.toUpperCase()} on this document?`)) {
      return;
    }

    const key = `${docId}-${language}`;
    setSubmittingKey(key);
    setError('');
    try {
      const res = await fetch(apiUrl(`/api/documents/${docId}/language-approval`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ language, action, reason: reason.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Failed (${res.status})`);
      }
      if (showToast) showToast(`${language.toUpperCase()} ${action}d successfully.`);
      loadDocuments();
    } catch (err) {
      setError(err.message || 'Unable to update language approval.');
    } finally {
      setSubmittingKey(null);
    }
  };

  const LANG_CODES = [
    { code: 'en', label: 'EN', name: 'English', dir: 'ltr' },
    { code: 'hi', label: 'HI', name: 'Hindi', dir: 'ltr' },
    { code: 'mr', label: 'MR', name: 'Marathi', dir: 'ltr' },
    { code: 'gu', label: 'GU', name: 'Gujarati', dir: 'ltr' },
    { code: 'bn', label: 'BN', name: 'Bengali', dir: 'ltr' },
    { code: 'ar', label: 'AR', name: 'Arabic', dir: 'rtl' },
  ];

  const isDocFullyApproved = (d) =>
    Boolean(d.en_approved && d.hi_approved && d.mr_approved && d.gu_approved && d.bn_approved && d.ar_approved);

  const filtered = docs.filter((d) => {
    if (filter === 'pending') return !isDocFullyApproved(d);
    if (filter === 'approved') return isDocFullyApproved(d);
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#059669]" />
            Language Approval Manager (EN / HI / MR / GU / BN / AR)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tracks per-language clinical approval status. Translations remain pending until native-speaker medical review is recorded.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${filter === 'all' ? 'bg-[#059669] text-white' : 'text-slate-600'}`}
          >
            All ({docs.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${filter === 'pending' ? 'bg-[#059669] text-white' : 'text-slate-600'}`}
          >
            Pending Review
          </button>
          <button
            type="button"
            onClick={() => setFilter('approved')}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${filter === 'approved' ? 'bg-[#059669] text-white' : 'text-slate-600'}`}
          >
            All 6 Approved
          </button>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          Approving one language never approves others. Note: backend currently persists per-language boolean flags (`en_approved`–`ar_approved`), reviewer name, and `last_reviewed_at`; per-language translation text and rejection-reason history require backend `document_language_approvals` exposure.
        </span>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-6 text-xs text-slate-500">Loading documents...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">No documents match this filter.</div>
          ) : (
            filtered.map((doc) => {
              const primaryLang = String(doc.language || 'English').toLowerCase();
              const isPreviewOpen = previewDocId === doc.id;
              const reviewedDate = doc.last_reviewed_at
                ? new Date(doc.last_reviewed_at).toLocaleString()
                : 'Not yet reviewed';
              return (
              <div key={doc.id} className="p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-xs font-black text-slate-900">{doc.title || doc.file_name || doc.id}</div>
                    <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                      <span>Content ID: {doc.content_id || 'Pending assignment'}</span>
                      <span>· Version: v{doc.content_version || '1.0'}</span>
                      <span>· Source Language: {doc.language || 'English'}</span>
                      <span>· Reviewer: {doc.reviewer_name || 'Unassigned'}</span>
                      <span>· Last Reviewed: {reviewedDate}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDocId(isPreviewOpen ? null : doc.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0 self-start"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#059669]" />
                    {isPreviewOpen ? 'Hide Preview' : 'Content Preview'}
                  </button>
                </div>

                {isPreviewOpen && (
                  <div
                    dir={primaryLang.startsWith('ar') ? 'rtl' : 'ltr'}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-h-40 overflow-y-auto whitespace-pre-wrap"
                  >
                    {doc.extracted_text
                      ? `${doc.extracted_text.slice(0, 600)}${doc.extracted_text.length > 600 ? '...' : ''}`
                      : 'Source text preview unavailable in list payload. Open Document Library to inspect full extracted chunks.'}
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  {LANG_CODES.map((lang) => {
                    const approved = Boolean(doc[`${lang.code}_approved`]);
                    const hasSourceMatch =
                      primaryLang.startsWith(lang.code) || primaryLang === lang.name.toLowerCase();
                    const hasTranslation = Boolean(doc.translations?.[lang.code]) || hasSourceMatch;
                    const busy = submittingKey === `${doc.id}-${lang.code}`;
                    const statusLabel = approved
                      ? 'Approved'
                      : hasTranslation
                        ? 'Review pending'
                        : 'Translation unavailable';
                    return (
                      <div key={lang.code} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${approved ? 'text-emerald-800' : hasTranslation ? 'text-amber-800' : 'text-slate-600'}`}>
                          {approved ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {lang.label}: {statusLabel}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLanguageAction(doc.id, lang.code, 'approve')}
                          className="text-[10px] font-bold px-2 py-1 rounded bg-[#059669] text-white hover:bg-[#047857] cursor-pointer disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLanguageAction(doc.id, lang.code, 'reject')}
                          className="text-[10px] font-bold px-2 py-1 rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
