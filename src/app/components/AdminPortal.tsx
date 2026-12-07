import React, { useState } from "react";
import {
  Shield, CheckCircle, XCircle, Clock, Users, FileText,
  BarChart2, AlertTriangle, Search, Eye, ChevronDown,
  ChevronUp, Globe, TrendingUp, Flag, Award, Settings,
  RefreshCw,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

interface LicenseApplication {
  id: string;
  name: string;
  email: string;
  specialization: string;
  country: string;
  licenseNumber: string;
  issuingBody: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
  documents: string[];
}

interface CommunityReport {
  id: string;
  reportedContent: string;
  reporter: string;
  category: "harassment" | "misinformation" | "spam" | "inappropriate";
  severity: "low" | "medium" | "high";
  status: "pending" | "reviewed" | "actioned";
  createdAt: string;
}

interface ContentItem {
  id: string;
  title: string;
  type: "article" | "exercise" | "prompt" | "resource";
  status: "published" | "draft" | "flagged";
  author: string;
  views: number;
  lastUpdated: string;
}

const MOCK_LICENSES: LicenseApplication[] = [
  { id: "l1", name: "Dr. Oluwaseun Adebayo", email: "s.adebayo@example.com", specialization: "Clinical Psychologist", country: "Nigeria", licenseNumber: "NCP-2024-00341", issuingBody: "Nigerian Council of Psychologists", submittedAt: "2026-07-28", status: "pending", documents: ["license.pdf", "degree.pdf"] },
  { id: "l2", name: "Dr. Amina Bello", email: "a.bello@example.com", specialization: "Psychiatrist", country: "Nigeria", licenseNumber: "MDCN-2022-08831", issuingBody: "Medical and Dental Council of Nigeria", submittedAt: "2026-07-30", status: "pending", documents: ["license.pdf"] },
  { id: "l3", name: "Dr. Chinedu Okafor", email: "c.okafor@example.com", specialization: "Counselling Psychologist", country: "Nigeria", licenseNumber: "NCP-2023-4421", issuingBody: "Nigerian Council of Psychologists", submittedAt: "2026-07-25", status: "approved", documents: ["license.pdf", "degree.pdf", "cpd.pdf"] },
  { id: "l4", name: "Dr. Hajara Musa", email: "h.musa@example.com", specialization: "Therapist (CBT)", country: "Nigeria", licenseNumber: "APROCON-2021-00128", issuingBody: "Association of Professional Counsellors in Nigeria", submittedAt: "2026-07-20", status: "rejected", documents: ["license.pdf"] },
];

const MOCK_REPORTS: CommunityReport[] = [
  { id: "r1", reportedContent: "User posted potentially triggering content without content warning...", reporter: "user_2841", category: "inappropriate", severity: "medium", status: "pending", createdAt: "2026-08-03T10:20:00Z" },
  { id: "r2", reportedContent: "Comment spreading misinformation about medication side effects...", reporter: "user_1192", category: "misinformation", severity: "high", status: "pending", createdAt: "2026-08-02T14:05:00Z" },
  { id: "r3", reportedContent: "Repeated promotional posts for unregulated supplements...", reporter: "user_3308", category: "spam", severity: "low", status: "reviewed", createdAt: "2026-07-31T09:45:00Z" },
];

const MOCK_CONTENT: ContentItem[] = [
  { id: "c1", title: "Understanding CBT: A Beginner's Guide", type: "article", status: "published", author: "E. Adekoya", views: 3241, lastUpdated: "2026-07-15" },
  { id: "c2", title: "5-Minute Mindfulness Breathing", type: "exercise", status: "published", author: "F. Kehinde", views: 8103, lastUpdated: "2026-07-20" },
  { id: "c3", title: "Navigating Grief: Journal Prompts", type: "prompt", status: "draft", author: "E. Adekoya", views: 0, lastUpdated: "2026-08-01" },
  { id: "c4", title: "Trauma-Informed Workbook", type: "resource", status: "flagged", author: "External", views: 521, lastUpdated: "2026-06-28" },
];

const ANALYTICS_DATA = {
  weeklySignups: [
    { day: "Mon", users: 24 }, { day: "Tue", users: 31 }, { day: "Wed", users: 18 },
    { day: "Thu", users: 42 }, { day: "Fri", users: 38 }, { day: "Sat", users: 27 }, { day: "Sun", users: 19 },
  ],
  monthlyAssessments: [
    { month: "Mar", count: 312 }, { month: "Apr", count: 408 }, { month: "May", count: 521 },
    { month: "Jun", count: 634 }, { month: "Jul", count: 712 }, { month: "Aug", count: 289 },
  ],
  countryBreakdown: [
    { country: "Lagos", users: 1840 }, { country: "FCT", users: 920 }, { country: "Rivers", users: 740 },
    { country: "Oyo", users: 530 }, { country: "Kano", users: 410 }, { country: "Enugu", users: 280 }, { country: "Kaduna", users: 180 },
  ],
};

type Tab = "licenses" | "moderation" | "content" | "analytics";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    reviewed: "bg-blue-100 text-blue-700",
    actioned: "bg-purple-100 text-purple-700",
    published: "bg-emerald-100 text-emerald-700",
    draft: "bg-gray-100 text-gray-600",
    flagged: "bg-red-100 text-red-700",
    low: "bg-gray-100 text-gray-600",
    medium: "bg-amber-100 text-amber-700",
    high: "bg-red-100 text-red-700",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${map[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function LicenseCard({ app, onUpdate }: { app: LicenseApplication; onUpdate: (id: string, status: "approved" | "rejected") => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-start gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-700 flex-shrink-0">
          {app.name.split(" ").filter(p => p.startsWith("Dr")).length > 0 ? app.name.split(" ")[1]?.[0] : app.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900">{app.name}</p>
            <StatusBadge status={app.status} />
          </div>
          <p className="text-sm text-gray-500">{app.specialization} · {app.country}</p>
          <p className="text-xs text-gray-400 mt-0.5">Submitted {new Date(app.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />}
      </div>
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 space-y-3">
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <p className="text-xs text-gray-500">License Number</p>
              <p className="text-sm font-medium text-gray-900">{app.licenseNumber}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Issuing Body</p>
              <p className="text-sm font-medium text-gray-900">{app.issuingBody}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm text-gray-700">{app.email}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Documents</p>
              <p className="text-sm text-gray-700">{app.documents.length} attached</p>
            </div>
          </div>
          {app.status === "pending" && (
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => onUpdate(app.id, "approved")}
                className="flex-1 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => onUpdate(app.id, "rejected")}
                className="flex-1 py-2 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReportCard({ report, onAction }: { report: CommunityReport; onAction: (id: string) => void }) {
  const categoryColor: Record<string, string> = {
    harassment: "text-red-600",
    misinformation: "text-orange-600",
    spam: "text-gray-500",
    inappropriate: "text-purple-600",
  };
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2">
          <Flag className={`w-4 h-4 ${categoryColor[report.category]}`} />
          <span className="text-sm font-semibold text-gray-800 capitalize">{report.category}</span>
          <StatusBadge status={report.severity} />
        </div>
        <StatusBadge status={report.status} />
      </div>
      <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-2 mb-3 line-clamp-2">{report.reportedContent}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Reported by {report.reporter} · {new Date(report.createdAt).toLocaleDateString()}</span>
        {report.status === "pending" && (
          <button
            onClick={() => onAction(report.id)}
            className="text-xs text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1"
          >
            <Eye className="w-3 h-3" /> Mark Reviewed
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState<Tab>("licenses");
  const [licenses, setLicenses] = useState(MOCK_LICENSES);
  const [reports, setReports] = useState<CommunityReport[]>(() => {
    try {
      const communityReports = JSON.parse(localStorage.getItem("recenterhub_community_reports") || "[]");
      const mapped = communityReports.map((report: any) => ({
        id: String(report.id),
        reportedContent: report.content,
        reporter: "Community member",
        category: "inappropriate",
        severity: "medium",
        status: report.status || "pending",
        createdAt: report.reportedAt,
      }));
      return [...mapped, ...MOCK_REPORTS];
    } catch {
      return MOCK_REPORTS;
    }
  });
  const [content, setContent] = useState(MOCK_CONTENT);
  const [searchQuery, setSearchQuery] = useState("");

  const pendingLicenses = licenses.filter(l => l.status === "pending").length;
  const pendingReports = reports.filter(r => r.status === "pending").length;

  const handleLicenseUpdate = (id: string, status: "approved" | "rejected") => {
    setLicenses(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const handleReportAction = (id: string) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: "reviewed" } : r));
    const stored = JSON.parse(localStorage.getItem("recenterhub_community_reports") || "[]");
    localStorage.setItem("recenterhub_community_reports", JSON.stringify(stored.map((report: any) => String(report.id) === id ? { ...report, status: "reviewed" } : report)));
  };

  const handleContentStatus = (id: string, status: ContentItem["status"]) => {
    setContent(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-violet-600 rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Administrator Portal</h1>
            <p className="text-sm text-gray-500">Platform management & oversight</p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Pending Licenses", value: pendingLicenses, icon: <Award className="w-4 h-4 text-amber-600" />, bg: "bg-amber-50" },
          { label: "Active Professionals", value: licenses.filter(l => l.status === "approved").length, icon: <Users className="w-4 h-4 text-teal-600" />, bg: "bg-teal-50" },
          { label: "Open Reports", value: pendingReports, icon: <Flag className="w-4 h-4 text-red-500" />, bg: "bg-red-50" },
          { label: "Total Users", value: "4,901", icon: <Globe className="w-4 h-4 text-blue-600" />, bg: "bg-blue-50" },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center mb-2`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 overflow-x-auto">
        {([
          { id: "licenses", label: "Licenses", badge: pendingLicenses, icon: <Award className="w-4 h-4" /> },
          { id: "moderation", label: "Moderation", badge: pendingReports, icon: <Flag className="w-4 h-4" /> },
          { id: "content", label: "Content", badge: 0, icon: <FileText className="w-4 h-4" /> },
          { id: "analytics", label: "Analytics", badge: 0, icon: <BarChart2 className="w-4 h-4" /> },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-colors relative ${activeTab === tab.id ? "bg-white text-violet-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
            {tab.badge > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* License Verification */}
      {activeTab === "licenses" && (
        <div className="space-y-3">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search applications..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
            />
          </div>
          {licenses
            .filter(l => l.name.toLowerCase().includes(searchQuery.toLowerCase()) || l.country.toLowerCase().includes(searchQuery.toLowerCase()))
            .map(app => <LicenseCard key={app.id} app={app} onUpdate={handleLicenseUpdate} />)}
        </div>
      )}

      {/* Community Moderation */}
      {activeTab === "moderation" && (
        <div className="space-y-3">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-700">{pendingReports} report{pendingReports !== 1 ? "s" : ""} awaiting review. High-severity cases should be reviewed within 24 hours.</p>
          </div>
          {reports.map(report => <ReportCard key={report.id} report={report} onAction={handleReportAction} />)}
        </div>
      )}

      {/* Content Management */}
      {activeTab === "content" && (
        <div className="space-y-3">
          {content.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900">{item.title}</p>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="capitalize">{item.type}</span>
                    <span>By {item.author}</span>
                    <span>{item.views.toLocaleString()} views</span>
                    <span>Updated {new Date(item.lastUpdated).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {item.status !== "published" && (
                    <button onClick={() => handleContentStatus(item.id, "published")} className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors font-medium">Publish</button>
                  )}
                  {item.status !== "draft" && (
                    <button onClick={() => handleContentStatus(item.id, "draft")} className="text-xs px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium">Unpublish</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analytics */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Weekly New Signups</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={ANALYTICS_DATA.weeklySignups} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="users" fill="#7c3aed" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Monthly Assessments</h3>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={ANALYTICS_DATA.monthlyAssessments} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">Users by Nigerian State</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={ANALYTICS_DATA.countryBreakdown} layout="vertical" margin={{ top: 0, right: 10, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="country" type="category" tick={{ fontSize: 11 }} width={65} />
                <Tooltip />
                <Bar dataKey="users" fill="#14b8a6" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Avg Session Duration", value: "18 min", trend: "+2 min" },
              { label: "Assessment Completion", value: "74%", trend: "+5%" },
              { label: "30-day Retention", value: "62%", trend: "+8%" },
              { label: "Crisis Alerts Sent", value: "23", trend: "this month" },
            ].map(metric => (
              <div key={metric.label} className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">{metric.label}</p>
                <p className="text-xl font-bold text-gray-900">{metric.value}</p>
                <p className="text-xs text-emerald-600 flex items-center gap-0.5 mt-0.5"><TrendingUp className="w-3 h-3" />{metric.trend}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
