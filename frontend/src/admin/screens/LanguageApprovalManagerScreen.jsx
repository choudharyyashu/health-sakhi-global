import React, { useState, useEffect, useCallback } from 'react';
import { Globe, Clock, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import { adminRequest } from '../utils/adminApi';
import { formatAdminTime } from '../utils/adminTime';

const LANGUAGES_WITHOUT_TRANSLATIONS = ['Marathi', 'Gujarati', 'Bengali', 'Arabic'];

export default function LanguageApprovalManagerScreen({ showToast }) {
  const { timezone } = useAdminStore().settings.general;
  const [docs, setDocs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submittingId, setSubmittingId] = useState(null);
  const [translations, setTranslations] = useState({}); // document id -> { cards, hindi, rejectionReason }
  const [preview, setPreview] = useState({ docId: null, cards: null });

  const loadDocuments = useCallback(async () => {
    try {
      setDocs((await adminRequest('/api/documents')).documents);
      setTranslations((await adminRequest('/api/documents/translations')).translations);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const togglePreview = async (docId) => {
    if (preview.docId === docId) {
      setPreview({ docId: null, cards: null });
      return;
    }
    setPreview({ docId, cards: null });
    try {
      const { cards } = await adminRequest(`/api/documents/${docId}/translations/hi`);
      setPreview((prev) => (prev.docId === docId ? { docId, cards } : prev));
    } catch (err) {
      setError(err.message);
      setPreview({ docId: null, cards: null });
    }
  };

  const decideHindi = async (docId, action) => {
    let reason = '';
    if (action === 'reject') {
      reason = (window.prompt('Why is the Hindi not right? (needed to reject)') || '').trim();
      if (!reason) return;
    } else if (!window.confirm('Show the Hindi of this document on the website? Please read it first with "Read the Hindi".')) {
      return;
    }
    setSubmittingId(docId);
    setError('');
    try {
      await adminRequest(`/api/documents/${docId}/language-approval`, { method: 'PATCH', body: { language: 'hi', action, reason } });
      showToast(action === 'approve' ? 'Approved. Visitors who choose Hindi now see it.' : 'Rejected. The website shows English for this document.');
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId(null);
    }
  };

  const hasHindi = (doc) => translations[doc.id]?.hindi > 0;

  const filtered = docs.filter((d) => {
    if (filter === 'pending') return hasHindi(d) && !d.hi_approved;
    if (filter === 'approved') return Boolean(d.hi_approved);
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#059669]" />
            Language Approvals
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Read a translation and approve it. Only then do visitors see it on the website; until then they see English.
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
            Hindi waiting
          </button>
          <button
            type="button"
            onClick={() => setFilter('approved')}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${filter === 'approved' ? 'bg-[#059669] text-white' : 'text-slate-600'}`}
          >
            Hindi approved
          </button>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          English goes live when the document is approved in Document Library. Hindi needs its own approval here. Marathi, Gujarati, Bengali and Arabic have no translations of the question cards yet, so there is nothing to approve for them. When a document&apos;s file is replaced, its Hindi must be approved again.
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
              const status = translations[doc.id];
              const isPreviewOpen = preview.docId === doc.id;
              const isLive = doc.approval_status === 'approved';
              const isBusy = submittingId === doc.id;
              return (
                <div key={doc.id} className="p-4 flex flex-col gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-black text-slate-900 break-words">{doc.title || doc.file_name || doc.id}</div>
                    <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                      <span>Version {doc.content_version || '1.0'}</span>
                      <span>· {status?.cards || 0} question cards</span>
                      {doc.reviewer_name && <span>· Reviewed by {doc.reviewer_name}, {formatAdminTime(doc.last_reviewed_at, timezone)}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <LanguageStatus isDone={isLive} text={isLive ? 'English: on the website' : 'English: approve the document first'} />
                    {hasHindi(doc) ? (
                      <>
                        <LanguageStatus
                          isDone={Boolean(doc.hi_approved)}
                          text={`Hindi: ${doc.hi_approved ? 'approved' : 'waiting for review'} (${status.hindi} of ${status.cards} cards translated)`}
                        />
                        <button type="button" onClick={() => togglePreview(doc.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                          <Eye className="w-3.5 h-3.5 text-[#059669]" />
                          {isPreviewOpen ? 'Hide the Hindi' : 'Read the Hindi'}
                        </button>
                        {!doc.hi_approved && (
                          <button type="button" disabled={isBusy} onClick={() => decideHindi(doc.id, 'approve')} className="px-2.5 py-1.5 rounded-lg bg-[#059669] text-white hover:bg-[#047857] cursor-pointer disabled:opacity-50">
                            Approve Hindi
                          </button>
                        )}
                        <button type="button" disabled={isBusy} onClick={() => decideHindi(doc.id, 'reject')} className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer disabled:opacity-50">
                          Reject Hindi
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-500">Hindi: no translation yet</span>
                    )}
                    <span className="text-slate-500">{LANGUAGES_WITHOUT_TRANSLATIONS.join(', ')}: no translation yet</span>
                  </div>

                  {status?.rejectionReason && !doc.hi_approved && (
                    <p className="text-[11px] text-rose-700"><b>Rejected:</b> {status.rejectionReason}</p>
                  )}

                  {isPreviewOpen && (
                    <div className="max-h-96 overflow-y-auto rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200">
                      {!preview.cards && <p className="p-3 text-xs text-slate-500">Loading...</p>}
                      {preview.cards?.map((card) => (
                        <div key={card.number} className="p-3 space-y-1 text-xs text-slate-700">
                          <p className="text-[11px] text-slate-500">{card.number} · {card.title}</p>
                          <HindiText value={card.hi} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function LanguageStatus({ isDone, text }) {
  const Icon = isDone ? CheckCircle2 : Clock;
  return (
    <span className={`inline-flex items-center gap-1 ${isDone ? 'text-emerald-800' : 'text-amber-800'}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {text}
    </span>
  );
}

/** Shows every text of a translated card, whatever its parts are called. */
function HindiText({ value }) {
  if (typeof value === 'string') return <p className="whitespace-pre-line">{value}</p>;
  return Object.entries(value || {}).map(([key, part]) => <HindiText key={key} value={part} />);
}
