import React, { useState, useEffect } from 'react';
import { ShieldAlert, Search, Clock, CheckCircle2, XCircle, Globe } from 'lucide-react';
import { DRAFT_EMERGENCY_CATEGORIES } from '../../utils/redflag';
import { useAdminStore } from '../store/adminStore';
import { adminRequest } from '../utils/adminApi';
import { formatAdminTime } from '../utils/adminTime';
import { useLanguage } from '../../context/LanguageContext';

const MIN_KEYWORD_CHARS = 3; // shorter ones would match ordinary words

const STATUS_BADGES = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  pending_clinical_review: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  published: 'bg-[#059669] text-white border-[#059669]',
  stale: 'bg-orange-50 text-orange-800 border-orange-200',
  inactive: 'bg-slate-200 text-slate-600 border-slate-300',
};

const STATUS_LABELS = {
  draft: 'Draft',
  pending_clinical_review: 'Pending Clinical Review',
  approved: 'Approved',
  rejected: 'Rejected',
  published: 'Published / Active',
  stale: 'Stale / Reapproval Required',
  inactive: 'Inactive',
};

export default function EmergencyRuleManagerScreen({ showToast }) {
  const { tx } = useLanguage();
  const { timezone } = useAdminStore().settings.general;
  const [search, setSearch] = useState('');
  const [rules, setRules] = useState(() =>
    DRAFT_EMERGENCY_CATEGORIES.map((r) => ({
      ...r,
      keywordsText: r.draftKeywords.join(', '),
      publishedKeywords: [],
      rejectionReason: '',
      reviewedAt: null,
      publishedAt: null,
      auditHistory: [],
    }))
  );
  const [editingId, setEditingId] = useState(null);
  const [draftInput, setDraftInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedAuditId, setExpandedAuditId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoadingSettings(true);
    adminRequest('/api/settings')
      .then((data) => {
        if (!active) return;
        const savedState = data?.settings?.emergencyRulesState;
        setRules((prev) =>
          prev.map((r) => {
            const st = savedState?.[r.id];
            const kws = Array.isArray(st?.draftKeywords) ? st.draftKeywords : r.draftKeywords;
            return {
              ...r,
              ...(st || {}),
              draftKeywords: kws,
              keywordsText: kws.join(', '),
            };
          })
        );
      })
      .catch((err) => {
        if (active) setErrorMsg(err?.message || 'Unable to load saved emergency rule state.');
      })
      .finally(() => {
        if (active) setLoadingSettings(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistRules = async (updatedRules, toastText) => {
    setSaving(true);
    setErrorMsg('');
    const emergencyRulesState = Object.fromEntries(
      updatedRules.map((r) => [
        r.id,
        {
          approvalStatus: r.approvalStatus,
          version: r.version,
          draftKeywords: r.draftKeywords,
          publishedKeywords: r.publishedKeywords,
          rejectionReason: r.rejectionReason || '',
          reviewedAt: r.reviewedAt || null,
          publishedAt: r.publishedAt || null,
          auditHistory: Array.isArray(r.auditHistory) ? r.auditHistory.slice(-10) : [],
        },
      ])
    );

    try {
      await adminRequest('/api/settings', { method: 'PUT', body: { settings: { emergencyRulesState } } });
      setRules(updatedRules);
      if (showToast && toastText) showToast(toastText);
      return true;
    } catch (err) {
      setErrorMsg(err.message || 'Unable to save rule update.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async (id) => {
    const parsed = draftInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (parsed.length === 0) {
      setErrorMsg('Please enter at least one draft keyword.');
      return;
    }
    const tooShort = parsed.find((word) => word.length < MIN_KEYWORD_CHARS);
    if (tooShort) {
      setErrorMsg(`"${tooShort}" is too short. Each keyword needs at least ${MIN_KEYWORD_CHARS} characters.`);
      return;
    }
    const now = new Date().toISOString();
    const updated = rules.map((r) =>
      r.id === id
        ? {
            ...r,
            keywordsText: parsed.join(', '),
            draftKeywords: parsed,
            approvalStatus: 'pending_clinical_review',
            auditHistory: [...(r.auditHistory || []), { action: 'edit_draft', at: now }],
          }
        : r
    );
    const ok = await persistRules(updated, 'Draft saved. It needs approval and publishing before the chatbot uses it.');
    if (ok) setEditingId(null);
  };

  const handleRuleTransition = async (id, action) => {
    const target = rules.find((r) => r.id === id);
    if (!target) return;
    if (action === 'publish' && target.approvalStatus !== 'approved') {
      setErrorMsg('Only approved rules can be published.');
      return;
    }

    let reason = '';
    if (action === 'reject') {
      reason = window.prompt(`Enter rejection reason for "${target.label}":`) || '';
      if (!reason.trim()) {
        setErrorMsg('Rejection reason is required.');
        return;
      }
    }
    if (!window.confirm(`Confirm ${action.toUpperCase()} for "${target.label}"?`)) return;

    const now = new Date().toISOString();
    const nextStatus =
      action === 'approve'
        ? 'approved'
        : action === 'reject'
          ? 'rejected'
          : action === 'publish'
            ? 'published'
            : 'inactive';

    const updated = rules.map((r) =>
      r.id === id
        ? {
            ...r,
            approvalStatus: nextStatus,
            publishedKeywords: action === 'publish' ? r.draftKeywords : action === 'deactivate' ? [] : r.publishedKeywords,
            rejectionReason: action === 'reject' ? reason.trim() : r.rejectionReason,
            reviewedAt: action === 'approve' || action === 'reject' ? now : r.reviewedAt,
            publishedAt: action === 'publish' ? now : r.publishedAt,
            auditHistory: [...(r.auditHistory || []), { action, at: now, reason: reason.trim() || undefined }],
          }
        : r
    );
    await persistRules(updated, `Rule "${target.label}" updated to ${nextStatus}.`);
  };

  const filtered = rules.filter(
    (r) =>
      r.label.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.keywordsText.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            {tx('Emergency Rule Manager (25-Category Clinical Governance)')}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {tx('Edit the keywords, approve them, then publish. A published keyword makes the chatbot show the emergency message at once, normally within a few seconds.')}
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tx('Search 25 categories...')}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
          />
        </div>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
        {tx('The app also has built-in warning signs (the starting keywords below, such as chest pain or cannot breathe). They are always on for safety. Deactivate removes only what was published here.')}
      </div>

      {loadingSettings && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          {tx('Loading saved emergency rule governance state...')}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
        {filtered.map((rule) => (
          <div key={rule.id} className="p-4 flex flex-col gap-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-slate-900">{rule.label}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">{rule.id}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">v{rule.version || 1}</span>
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGES[rule.approvalStatus] || STATUS_BADGES.pending_clinical_review}`}>
                  {rule.approvalStatus === 'approved' || rule.approvalStatus === 'published' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : rule.approvalStatus === 'rejected' ? (
                    <XCircle className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {tx(STATUS_LABELS[rule.approvalStatus] || rule.approvalStatus)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {editingId !== rule.id && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setEditingId(rule.id);
                      setDraftInput(rule.keywordsText);
                      setErrorMsg('');
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                  >
                    {tx('Edit Draft')}
                  </button>
                )}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleRuleTransition(rule.id, 'approve')}
                  className="px-2.5 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-bold hover:bg-[#047857] cursor-pointer disabled:opacity-50"
                >
                  {tx('Approve')}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleRuleTransition(rule.id, 'reject')}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                >
                  {tx('Reject')}
                </button>
                {rule.approvalStatus === 'approved' && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleRuleTransition(rule.id, 'publish')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    <Globe className="w-3 h-3" />
                    {tx('Publish / Activate')}
                  </button>
                )}
                {rule.publishedKeywords.length > 0 && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleRuleTransition(rule.id, 'deactivate')}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                  >
                    {tx('Deactivate')}
                  </button>
                )}
              </div>
            </div>

            {editingId === rule.id ? (
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mt-1">
                <input
                  type="text"
                  value={draftInput}
                  onChange={(e) => setDraftInput(e.target.value)}
                  className="flex-1 min-w-[180px] text-xs px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveDraft(rule.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? tx('Saving...') : tx('Save Draft')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-600 cursor-pointer"
                >
                  {tx('Cancel')}
                </button>
              </div>
            ) : (
              <div className="text-[11px] text-slate-600 space-y-1">
                <p><span className="font-semibold">{tx('Keywords:')}</span> {rule.keywordsText}</p>
                {rule.publishedKeywords.length > 0 && (
                  <p className="text-emerald-800"><span className="font-semibold">{tx('Live in the chatbot now:')}</span> {rule.publishedKeywords.join(', ')}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px] text-slate-500">
                  <span>{tx('Reviewed:')} {rule.reviewedAt ? formatAdminTime(rule.reviewedAt, timezone) : tx('Not yet reviewed')}</span>
                  {rule.publishedAt && <span>{tx('Published:')} {formatAdminTime(rule.publishedAt, timezone)}</span>}
                  {Array.isArray(rule.auditHistory) && rule.auditHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpandedAuditId(expandedAuditId === rule.id ? null : rule.id)}
                      className="font-semibold text-[#059669] hover:underline cursor-pointer"
                    >
                      {expandedAuditId === rule.id ? tx('Hide Audit History') : `${tx('Audit History')} (${rule.auditHistory.length})`}
                    </button>
                  )}
                </div>
                {rule.rejectionReason && (
                  <p className="text-rose-700"><span className="font-semibold">{tx('Rejection reason:')}</span> {rule.rejectionReason}</p>
                )}
                {expandedAuditId === rule.id && Array.isArray(rule.auditHistory) && rule.auditHistory.length > 0 && (
                  <div className="mt-1 p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-[10.5px]">
                    {rule.auditHistory.map((entry, idx) => (
                      <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {entry.action || entry.status || 'update'}
                          {entry.reviewer ? ` by ${entry.reviewer}` : ''}
                          {entry.reason ? ` — ${entry.reason}` : ''}
                        </span>
                        <span>{entry.at ? formatAdminTime(entry.at, timezone) : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
