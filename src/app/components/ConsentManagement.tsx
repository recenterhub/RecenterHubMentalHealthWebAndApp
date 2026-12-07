import React, { useState, useEffect } from "react";
import {
  CheckCircle, XCircle, Clock, Shield, FileText, AlertTriangle,
  ChevronDown, ChevronUp, Lock, Eye, RotateCcw, Info,
} from "lucide-react";

interface ConsentRecord {
  id: string;
  type: "assessment" | "telehealth" | "data_processing" | "research" | "marketing";
  title: string;
  description: string;
  legalBasis: string;
  version: string;
  grantedAt: string | null;
  withdrawnAt: string | null;
  required: boolean;
}

interface ConsentAuditEntry {
  id: string;
  consentType: string;
  action: "granted" | "withdrawn" | "updated";
  timestamp: string;
  ipAddress: string;
  userAgent: string;
}

const CONSENT_TYPES: ConsentRecord[] = [
  {
    id: "c_assessment",
    type: "assessment",
    title: "Mental Health Screening & Assessment",
    description: "I consent to completing validated mental health screening tools (PHQ-9, GAD-7, PCL-5, AUDIT) and understand these are not diagnostic tools. My responses will be stored securely to track my wellness over time and may be shared with any assigned clinician.",
    legalBasis: "Legitimate interest & explicit consent (GDPR Art. 9(2)(a))",
    version: "2.1",
    required: true,
    grantedAt: null,
    withdrawnAt: null,
  },
  {
    id: "c_telehealth",
    type: "telehealth",
    title: "Telehealth & Remote Sessions",
    description: "I consent to receiving mental health support via video calls, chat, and digital messaging through RecenterHub. I understand that sessions may be conducted by licensed professionals and that session summaries may be documented in my clinical record.",
    legalBasis: "Explicit consent for health data processing (GDPR Art. 9(2)(a))",
    version: "1.8",
    required: false,
    grantedAt: null,
    withdrawnAt: null,
  },
  {
    id: "c_data",
    type: "data_processing",
    title: "Data Processing & Storage",
    description: "I consent to RecenterHub collecting and processing my personal and health data for the purpose of providing mental health services in accordance with the Nigeria Data Protection Act 2023.",
    legalBasis: "Contract performance & legitimate interest (GDPR Art. 6(1)(b)(f))",
    version: "3.0",
    required: true,
    grantedAt: null,
    withdrawnAt: null,
  },
  {
    id: "c_research",
    type: "research",
    title: "Anonymised Research Participation",
    description: "I optionally consent to my anonymised and aggregated data being used for mental health research to improve the effectiveness of digital mental health interventions. No personally identifiable information will be shared. I may withdraw this consent at any time.",
    legalBasis: "Explicit consent for research (GDPR Art. 9(2)(j))",
    version: "1.2",
    required: false,
    grantedAt: null,
    withdrawnAt: null,
  },
  {
    id: "c_marketing",
    type: "marketing",
    title: "Wellness Tips & Communications",
    description: "I optionally consent to receive personalised wellness tips, updates about new features, and relevant mental health resources via email. I may unsubscribe at any time.",
    legalBasis: "Explicit consent (GDPR Art. 6(1)(a))",
    version: "1.0",
    required: false,
    grantedAt: null,
    withdrawnAt: null,
  },
];

const LS_KEY = "rcenter_consents";
const LS_AUDIT_KEY = "rcenter_consent_audit";

function loadConsents(): ConsentRecord[] {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (!saved) return CONSENT_TYPES;
    const parsed: ConsentRecord[] = JSON.parse(saved);
    return CONSENT_TYPES.map(ct => {
      const saved = parsed.find(p => p.id === ct.id);
      if (!saved) return ct;
      if (saved.version !== ct.version) return ct;
      return { ...ct, grantedAt: saved.grantedAt, withdrawnAt: saved.withdrawnAt };
    });
  } catch {
    return CONSENT_TYPES;
  }
}

function loadAudit(): ConsentAuditEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LS_AUDIT_KEY) || "[]");
  } catch {
    return [];
  }
}

function ConsentCard({
  record,
  onGrant,
  onWithdraw,
}: {
  record: ConsentRecord;
  onGrant: (id: string) => void;
  onWithdraw: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isGranted = record.grantedAt !== null && record.withdrawnAt === null;

  const typeColor: Record<string, string> = {
    assessment: "from-teal-500 to-teal-600",
    telehealth: "from-blue-500 to-blue-600",
    data_processing: "from-violet-500 to-violet-600",
    research: "from-amber-500 to-amber-600",
    marketing: "from-rose-400 to-rose-500",
  };

  return (
    <div className={`bg-white border rounded-xl overflow-hidden transition-all ${isGranted ? "border-emerald-300" : "border-gray-200"}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 bg-gradient-to-br ${typeColor[record.type] || "from-gray-400 to-gray-500"} rounded-lg flex items-center justify-center flex-shrink-0`}>
            {record.type === "assessment" && <FileText className="w-4 h-4 text-white" />}
            {record.type === "telehealth" && <Shield className="w-4 h-4 text-white" />}
            {record.type === "data_processing" && <Lock className="w-4 h-4 text-white" />}
            {record.type === "research" && <Eye className="w-4 h-4 text-white" />}
            {record.type === "marketing" && <Info className="w-4 h-4 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900">{record.title}</p>
                  {record.required && (
                    <span className="text-xs bg-red-100 text-red-600 font-medium px-1.5 py-0.5 rounded-full">Required</span>
                  )}
                  <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">v{record.version}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{record.legalBasis}</p>
              </div>
              {isGranted ? (
                <div className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-xs font-medium">Consented</span>
                </div>
              ) : record.grantedAt && record.withdrawnAt ? (
                <div className="flex items-center gap-1 text-gray-400">
                  <XCircle className="w-4 h-4" />
                  <span className="text-xs font-medium">Withdrawn</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-amber-500">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-medium">Pending</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          className="mt-3 flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? "Hide details" : "Read full consent text"}
        </button>

        {expanded && (
          <div className="mt-3 bg-gray-50 rounded-lg p-3">
            <p className="text-sm text-gray-700 leading-relaxed">{record.description}</p>
            {record.grantedAt && (
              <p className="text-xs text-gray-400 mt-2">
                Consented on {new Date(record.grantedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            )}
            {record.withdrawnAt && (
              <p className="text-xs text-red-400 mt-1">
                Withdrawn on {new Date(record.withdrawnAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          {!isGranted && (
            <button
              onClick={() => onGrant(record.id)}
              className="flex-1 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" /> I Agree & Consent
            </button>
          )}
          {isGranted && !record.required && (
            <button
              onClick={() => onWithdraw(record.id)}
              className="flex-1 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Withdraw Consent
            </button>
          )}
          {isGranted && record.required && (
            <div className="flex-1 py-2 bg-emerald-50 text-emerald-700 text-sm rounded-lg flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Active Consent
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AuditEntry({ entry }: { entry: ConsentAuditEntry }) {
  const actionColor: Record<string, string> = {
    granted: "text-emerald-600",
    withdrawn: "text-red-500",
    updated: "text-blue-600",
  };
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
      <div className={`text-xs font-semibold capitalize ${actionColor[entry.action]} w-16 flex-shrink-0`}>
        {entry.action}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-700 truncate">{entry.consentType}</p>
        <p className="text-xs text-gray-400">{new Date(entry.timestamp).toLocaleString()}</p>
      </div>
    </div>
  );
}

export default function ConsentManagement() {
  const [consents, setConsents] = useState<ConsentRecord[]>(loadConsents);
  const [audit, setAudit] = useState<ConsentAuditEntry[]>(loadAudit);
  const [showAudit, setShowAudit] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(consents));
  }, [consents]);

  useEffect(() => {
    localStorage.setItem(LS_AUDIT_KEY, JSON.stringify(audit));
  }, [audit]);

  const addAudit = (consentType: string, action: ConsentAuditEntry["action"]) => {
    const entry: ConsentAuditEntry = {
      id: `a${Date.now()}`,
      consentType,
      action,
      timestamp: new Date().toISOString(),
      ipAddress: "anonymised",
      userAgent: navigator.userAgent.split(")")[0].split("(")[1] || "Unknown",
    };
    setAudit(prev => [entry, ...prev].slice(0, 50));
  };

  const handleGrant = (id: string) => {
    const record = consents.find(c => c.id === id);
    if (!record) return;
    setConsents(prev => prev.map(c => c.id === id ? { ...c, grantedAt: new Date().toISOString(), withdrawnAt: null } : c));
    addAudit(record.title, "granted");
  };

  const handleWithdraw = (id: string) => {
    const record = consents.find(c => c.id === id);
    if (!record || record.required) return;
    setConsents(prev => prev.map(c => c.id === id ? { ...c, withdrawnAt: new Date().toISOString() } : c));
    addAudit(record.title, "withdrawn");
  };

  const totalGranted = consents.filter(c => c.grantedAt && !c.withdrawnAt).length;
  const requiredPending = consents.filter(c => c.required && (!c.grantedAt || c.withdrawnAt)).length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Consent Management</h1>
            <p className="text-sm text-gray-500">Your data rights & privacy preferences</p>
          </div>
        </div>
      </div>

      {/* GDPR notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Your Data Rights (GDPR / NDPA 2023 / KDPA 2019)</p>
            <p className="text-blue-700">You have the right to access, rectify, erase, and port your data. You may withdraw non-required consents at any time without affecting prior processing. Contact privacy@recenterhub.com to exercise any right.</p>
          </div>
        </div>
      </div>

      {requiredPending > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700">{requiredPending} required consent{requiredPending !== 1 ? "s" : ""} pending — some features may be restricted until granted.</p>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Consented", value: totalGranted, color: "text-emerald-600" },
          { label: "Total Types", value: consents.length, color: "text-gray-700" },
          { label: "Audit Entries", value: audit.length, color: "text-violet-600" },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Consent cards */}
      <div className="space-y-3 mb-6">
        {consents.map(record => (
          <ConsentCard key={record.id} record={record} onGrant={handleGrant} onWithdraw={handleWithdraw} />
        ))}
      </div>

      {/* Audit trail */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowAudit(e => !e)}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold text-gray-800">Consent Audit Trail</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">{audit.length}</span>
          </div>
          {showAudit ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {showAudit && (
          <div className="px-4 pb-4">
            {audit.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No audit entries yet</p>
            ) : (
              audit.map(entry => <AuditEntry key={entry.id} entry={entry} />)
            )}
          </div>
        )}
      </div>
    </div>
  );
}
