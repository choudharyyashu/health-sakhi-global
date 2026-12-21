import React, { useState, useEffect } from 'react';
import { History, Search, RotateCcw, AlertTriangle, CheckCircle2, GitCompare } from 'lucide-react';
import { apiUrl } from '../../config/api';
import { getRealAuthToken } from '../../context/RealAuthContext';

const getAuthHeaders = () => {
  const token = getRealAuthToken() || sessionStorage.getItem('globalhealth_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function ContentVersionHistoryScreen({ showToast }) {
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [versions, setVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [compareIds, setCompareIds] = useState({ left: '', right: '' });

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/documents'), { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        if (!active) return;
        setDocs(Array.isArray(data?.documents) ? data.documents : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load documents.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadVersions = async (docId) => {
    setSelectedDocId(docId);
    setVersionsLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch(apiUrl(`/api/documents/${docId}/versions`), { headers: getAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      const list = Array.isArray(data?.versions) ? data.versions : [];
      setVersions(list);
      setCompareIds({
        left: list[1]?.id ? String(list[1].id) : '',
        right: list[0]?.id ? String(list[0].id) : '',
      });
    } catch (err) {
      setError(err.message || 'Unable to load version history.');
      setVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  };

  const handleRollback = async (docId, targetVersionId, versionNumber) => {
    if (!targetVersionId) {
      setError('Invalid target version ID.');
      return;
    }
    if (!window.confirm(`Rollback document to v${versionNumber} (Version ID: ${targetVersionId})? This creates a new version entry and resets language approvals.`)) {
      return;
    }
    setRollingBack(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch(apiUrl(`/api/documents/${docId}/rollback`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ targetVersionId, confirm: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Rollback failed (${res.status})`);
      const msg = `Rolled back to v${versionNumber} (recorded as v${data.versionNumber || versionNumber}). Re-verify all 6 language approvals.`;
      setSuccessMsg(msg);
      if (showToast) showToast(msg);
      await loadVersions(docId);
    } catch (err) {
      setError(err.message || 'Rollback failed.');
    } finally {
      setRollingBack(false);
    }
  };

  const filtered = docs.filter(
    (d) =>
      (d.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (d.content_id || '').toLowerCase().includes(search.toLowerCase()) ||
      (d.id || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-[#059669]" />
            Content Version History &amp; Rollback
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Select a document to inspect immutable versions and perform authorized rollback.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or Content ID..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          Rollback changes the selected document&apos;s active version metadata and preserves prior history. Note: backend rollback currently resets EN/HI/MR flags only and does not automatically rebuild extracted text chunks or reset GU/BN/AR flags.
        </span>
      </div>

      {loading ? (
        <div className="p-6 text-xs text-slate-500">Loading content versions...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">No matching documents found.</div>
          ) : (
            filtered.map((doc) => (
              <div key={doc.id} className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-black text-slate-900">{doc.title || doc.file_name || doc.id}</div>
                    <div className="text-[11px] text-slate-500">
                      Content ID: {doc.content_id || 'Pending assignment'} · Version: {doc.content_version || '1.0'} · Status: {doc.approval_status || 'pending_review'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Reviewer: {doc.reviewer_name || 'Unassigned'} · Last Reviewed: {doc.last_reviewed_at || 'Review pending'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadVersions(doc.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto cursor-pointer"
                  >
                    View Versions
                  </button>
                </div>

                {selectedDocId === doc.id && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    {versionsLoading ? (
                      <div className="text-xs text-slate-500">Loading versions...</div>
                    ) : versions.length === 0 ? (
                      <div className="text-xs text-slate-500">No historical versions recorded yet.</div>
                    ) : (
                      <>
                        {versions.map((v) => (
                          <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                            <div className="space-y-0.5">
                              <div>
                                <span className="font-bold text-slate-900">v{v.version_number}</span>
                                <span className="text-slate-500 ml-2">by {v.created_by || 'Unknown'}</span>
                                {v.rollback_from_version && (
                                  <span className="text-amber-700 ml-2">(rollback from v{v.rollback_from_version})</span>
                                )}
                              </div>
                              <div className="text-[10.5px] text-slate-500">
                                Version ID: {v.id} · Created: {v.created_at ? new Date(v.created_at).toLocaleString() : 'Timestamp unavailable'}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={rollingBack}
                              onClick={() => handleRollback(doc.id, v.id, v.version_number)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Rollback to v{v.version_number}
                            </button>
                          </div>
                        ))}

                        {versions.length >= 2 && (
                          <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                              <GitCompare className="w-3.5 h-3.5 text-[#059669]" />
                              <span>Version Comparison</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {['left', 'right'].map((side) => {
                                const ver = versions.find((item) => String(item.id) === String(compareIds[side]));
                                return (
                                  <div key={side} className="space-y-1.5">
                                    <select
                                      value={compareIds[side]}
                                      onChange={(e) => setCompareIds((prev) => ({ ...prev, [side]: e.target.value }))}
                                      className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-slate-50"
                                    >
                                      {versions.map((v) => (
                                        <option key={v.id} value={String(v.id)}>
                                          v{v.version_number} ({v.created_at ? new Date(v.created_at).toLocaleDateString() : `ID ${v.id}`})
                                        </option>
                                      ))}
                                    </select>
                                    <div className="p-2 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-700 max-h-32 overflow-y-auto whitespace-pre-wrap">
                                      {ver?.content_snapshot
                                        ? ver.content_snapshot.slice(0, 500)
                                        : `Metadata only (v${ver?.version_number || '?'} by ${ver?.created_by || 'Unknown'}). Full text snapshot not returned by this endpoint.`}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
