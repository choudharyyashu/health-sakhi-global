import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Download,
  Trash2,
  UserPlus,
  AlertCircle,
  FileText,
  CheckCircle2,
  Edit3,
  EyeOff
} from 'lucide-react';
import { apiUrl } from '../config/api';
import { COMPANY_INFO } from '../config/company';
import { useLanguage } from '../context/LanguageContext';

export default function PrivacyCentreModal({ isOpen, onClose, onNavigate, onOpenPolicies }) {
  const { tx, tf } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Nomination state
  const [nomineeName, setNomineeName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [nomineeContact, setNomineeContact] = useState('');

  // Grievance state
  const [grievanceCategory, setGrievanceCategory] = useState('Data Access / Correction');
  const [grievanceDesc, setGrievanceDesc] = useState('');

  const token = typeof window !== 'undefined' ? sessionStorage.getItem('globalhealth_auth_token') : null;
  const isSignedIn = Boolean(token);

  useEffect(() => {
    if (!isOpen || !isSignedIn) return;
    fetch(apiUrl('/api/portal/nomination'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data.nomination) {
          setNomineeName(data.nomination.nominee_name || '');
          setRelationship(data.nomination.relationship || '');
          setNomineeContact(data.nomination.nominee_contact || '');
        }
      })
      .catch(() => {});
  }, [isOpen, isSignedIn, token]);

  if (!isOpen) return null;

  const clearAlerts = () => {
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleExportData = async () => {
    clearAlerts();
    if (!isSignedIn) {
      const localSummary = {
        exportedAt: new Date().toISOString(),
        mode: 'Guest Session',
        language: localStorage.getItem('healthorbit_language') || 'EN',
        disclaimerAccepted: sessionStorage.getItem('healthorbit_disclaimer_ack') === 'true',
        aiConsentAccepted: sessionStorage.getItem('healthsakhi_ai_consent_ack') === 'true',
      };
      const blob = new Blob([JSON.stringify(localSummary, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'healthsakhi-guest-session-data.json';
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg('Guest session summary downloaded.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/portal/export'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Export failed.');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'healthsakhi-personal-data-export.json';
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg('Your personal data export has been downloaded.');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to export data.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteData = async () => {
    clearAlerts();
    if (isSignedIn) {
      setLoading(true);
      try {
        const res = await fetch(apiUrl('/api/portal/account'), {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data?.success) throw new Error(data?.error || 'Deletion failed.');
      } catch (err) {
        setErrorMsg(err.message || 'Unable to delete account data.');
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    }
    try {
      localStorage.removeItem('healthorbit_search_history');
      localStorage.removeItem('healthorbit_saved_cards');
      sessionStorage.removeItem('healthsakhi_ai_consent_ack');
      sessionStorage.removeItem('healthorbit_disclaimer_ack');
    } catch {
      // ignore
    }
    setStatusMsg(isSignedIn ? 'Account records and local session data deleted.' : 'Local session data erased.');
  };

  const handleWithdrawConsent = () => {
    clearAlerts();
    try {
      sessionStorage.removeItem('healthsakhi_ai_consent_ack');
      sessionStorage.removeItem('healthorbit_disclaimer_ack');
      localStorage.removeItem('healthorbit_search_history');
    } catch {
      // ignore
    }
    setStatusMsg('AI processing consent withdrawn for this session.');
  };

  const handleSaveNomination = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!isSignedIn) {
      setErrorMsg('Please sign in to save a statutory nominee to your account.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/portal/nomination'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nomineeName, relationship, nomineeContact }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Could not save nomination.');
      setStatusMsg('Statutory nominee saved successfully.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save nominee.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitGrievance = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!isSignedIn) {
      window.location.href = `mailto:${COMPANY_INFO.grievanceEmail}?subject=${encodeURIComponent(grievanceCategory)}&body=${encodeURIComponent(grievanceDesc)}`;
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/portal/grievance'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ category: grievanceCategory, description: grievanceDesc }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Could not submit grievance.');
      setGrievanceDesc('');
      setStatusMsg(tf('Privacy concern submitted (Reference ID: {id}).', { id: data.id }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit grievance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-emerald-950/10 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-[#F4F9F6] border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#2E8B57]" />
            <div>
              <h2 className="text-base font-black text-slate-900">{tx("My Privacy Centre")}</h2>
              <p className="text-[11px] text-slate-500">{tx("Your information. Your choice. (DPDP Act 2023 Data Rights)")}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-emerald-100 text-slate-500 cursor-pointer"
            aria-label={tx("Close Privacy Centre")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-100 flex gap-2 overflow-x-auto text-xs font-bold">
          {[
            { id: 'overview', label: 'Data Rights' },
            { id: 'nomination', label: 'Nominate a Person' },
            { id: 'grievance', label: 'Report Concern' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                clearAlerts();
                setActiveTab(tab.id);
              }}
              className={`px-3 py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[#2E8B57] text-[#2E8B57]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tx(tab.label)}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{tx(statusMsg)}</span>
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{tx(errorMsg)}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">{tx("What information do we collect?")}</div>
                <p className="text-slate-600 leading-relaxed">
                  {tx("Guest users can browse without registering. Registered accounts store only name, email, saved educational history, and optional nominee details. We never ask for Aadhaar, PAN, or residential address.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleExportData}
                  className="p-3.5 rounded-2xl border border-emerald-200 bg-[#F4F9F6] hover:bg-[#EBF5F0] text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-bold text-[#059669]">
                    <Download className="w-4 h-4" />
                    <span>{tx("Request My Personal Information")}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{tx("Download a JSON copy of your stored data.")}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onNavigate) onNavigate(isSignedIn ? '/user/dashboard' : '/login');
                  }}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <Edit3 className="w-4 h-4 text-[#2E8B57]" />
                    <span>{tx("Correct My Information")}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{tx("Update your profile details in your dashboard.")}</p>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleWithdrawConsent}
                  className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-bold text-amber-800">
                    <EyeOff className="w-4 h-4" />
                    <span>{tx("Withdraw My Consent")}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{tx("Revoke AI processing consent for this session.")}</p>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDeleteData}
                  className="p-3.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-bold text-rose-800">
                    <Trash2 className="w-4 h-4" />
                    <span>{tx("Request Deletion of My Data")}</span>
                  </div>
                  <p className="text-[11px] text-rose-700">{tx("Erase stored conversations, profile, and local cache.")}</p>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenPolicies) onOpenPolicies('data-retention-deletion');
                }}
                className="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-between font-bold text-slate-700 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2E8B57]" />
                  {tx("View Data Retention & 15 Compliance Policies")}
                </span>
                <span className="text-[#2E8B57]">{tx("Open →")}</span>
              </button>
            </div>
          )}

          {activeTab === 'nomination' && (
            <form onSubmit={handleSaveNomination} className="space-y-3">
              <p className="text-slate-600">
                {tx("Under the DPDP Act 2023, you may nominate an individual to exercise your data rights in the event of death or incapacity.")}
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{tx("Nominee Full Name")}</label>
                <input
                  type="text"
                  required
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder={tx("e.g. Anita Sharma")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E8B57]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{tx("Relationship")}</label>
                <input
                  type="text"
                  required
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder={tx("e.g. Spouse / Parent / Adult Child")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E8B57]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{tx("Nominee Email or Phone")}</label>
                <input
                  type="text"
                  required
                  value={nomineeContact}
                  onChange={(e) => setNomineeContact(e.target.value)}
                  placeholder={tx("e.g. nominee@example.com")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E8B57]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E8B57] hover:bg-[#247147] text-white font-bold cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{tx("Save Statutory Nominee")}</span>
              </button>
            </form>
          )}

          {activeTab === 'grievance' && (
            <form onSubmit={handleSubmitGrievance} className="space-y-3">
              <p className="text-slate-600">
                {tx("Report any privacy, consent, or data handling concern directly to our Data Protection & Grievance Officer (")}{COMPANY_INFO.grievanceEmail}).
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{tx("Concern Category")}</label>
                <select
                  value={grievanceCategory}
                  onChange={(e) => setGrievanceCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E8B57]"
                >
                  <option value="Data Access / Correction">{tx("Data Access / Correction")}</option>
                  <option value="Consent Withdrawal">{tx("Consent Withdrawal")}</option>
                  <option value="Data Deletion Request">{tx("Data Deletion Request")}</option>
                  <option value="Children's Privacy">{tx("Children's Privacy")}</option>
                  <option value="Other Privacy Concern">{tx("Other Privacy Concern")}</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{tx("Description")}</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={grievanceDesc}
                  onChange={(e) => setGrievanceDesc(e.target.value)}
                  placeholder={tx("Describe your privacy concern (do not include sensitive medical records)...")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#2E8B57]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E8B57] hover:bg-[#247147] text-white font-bold cursor-pointer"
              >
                <AlertCircle className="w-4 h-4" />
                <span>{isSignedIn ? tx("Submit Privacy Concern") : tx("Email Grievance Officer")}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
