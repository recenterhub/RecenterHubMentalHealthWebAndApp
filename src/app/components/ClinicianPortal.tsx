import React, { useState } from "react";
import {
  Calendar, FileText, Clock, User, ChevronDown, ChevronUp,
  Lock, Plus, Search, Filter, CheckCircle, AlertCircle,
  Video, MessageSquare, BarChart2, Shield, X, Save,
} from "lucide-react";

interface Session {
  access_token: string;
}

interface Appointment {
  id: string;
  patientName: string;
  patientId: string;
  date: string;
  time: string;
  type: "video" | "chat" | "in-person";
  status: "scheduled" | "completed" | "cancelled" | "no-show";
  notes?: string;
}

interface SessionNote {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  type: "initial" | "follow-up" | "crisis" | "discharge";
  content: string;
  locked: boolean;
  createdAt: string;
}

interface PatientSummary {
  id: string;
  name: string;
  age: number;
  lastSession: string;
  phq9: number;
  gad7: number;
  status: "stable" | "monitoring" | "urgent";
  totalSessions: number;
}

const MOCK_APPOINTMENTS: Appointment[] = [
  { id: "a1", patientName: "Amara Nwosu", patientId: "p1", date: "2026-08-05", time: "09:00", type: "video", status: "scheduled" },
  { id: "a2", patientName: "Kenji Osei", patientId: "p2", date: "2026-08-05", time: "11:00", type: "video", status: "scheduled" },
  { id: "a3", patientName: "Fatima Al-Rashid", patientId: "p3", date: "2026-08-04", time: "14:00", type: "chat", status: "completed", notes: "Patient reported improvement in sleep patterns." },
  { id: "a4", patientName: "Chidi Eze", patientId: "p4", date: "2026-08-03", time: "10:00", type: "in-person", status: "completed" },
  { id: "a5", patientName: "Ngozi Adeyemi", patientId: "p5", date: "2026-08-06", time: "15:30", type: "video", status: "scheduled" },
];

const MOCK_NOTES: SessionNote[] = [
  {
    id: "n1", patientId: "p3", patientName: "Fatima Al-Rashid", date: "2026-08-04",
    type: "follow-up", locked: true, createdAt: "2026-08-04T14:45:00Z",
    content: "Patient presented with decreased anxiety symptoms compared to last session. PHQ-9 score improved from 14 to 10. Continued CBT techniques focusing on cognitive restructuring. Patient expressed satisfaction with sleep hygiene interventions. Plan: Continue weekly sessions, introduce mindfulness exercises.",
  },
  {
    id: "n2", patientId: "p4", patientName: "Chidi Eze", date: "2026-08-03",
    type: "initial", locked: false, createdAt: "2026-08-03T10:50:00Z",
    content: "Initial assessment completed. Patient referred by GP for work-related burnout and anxiety. GAD-7 score: 16 (severe). Discussed treatment options including CBT and mindfulness-based stress reduction. Patient agreeable to weekly sessions. Safety assessment: no risk identified.",
  },
];

const MOCK_PATIENTS: PatientSummary[] = [
  { id: "p1", name: "Amara Nwosu", age: 32, lastSession: "2026-07-28", phq9: 8, gad7: 10, status: "stable", totalSessions: 6 },
  { id: "p2", name: "Kenji Osei", age: 41, lastSession: "2026-07-30", phq9: 16, gad7: 14, status: "monitoring", totalSessions: 12 },
  { id: "p3", name: "Fatima Al-Rashid", age: 28, lastSession: "2026-08-04", phq9: 10, gad7: 9, status: "stable", totalSessions: 8 },
  { id: "p4", name: "Chidi Eze", age: 35, lastSession: "2026-08-03", phq9: 12, gad7: 16, status: "monitoring", totalSessions: 1 },
  { id: "p5", name: "Ngozi Adeyemi", age: 24, lastSession: "2026-07-22", phq9: 21, gad7: 18, status: "urgent", totalSessions: 4 },
];

type Tab = "appointments" | "notes" | "patients";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-gray-100 text-gray-500",
    "no-show": "bg-orange-100 text-orange-700",
    stable: "bg-emerald-100 text-emerald-700",
    monitoring: "bg-amber-100 text-amber-700",
    urgent: "bg-red-100 text-red-700",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${map[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function AppointmentCard({ appt, onAddNote }: { appt: Appointment; onAddNote: (appt: Appointment) => void }) {
  const typeIcon = appt.type === "video" ? <Video className="w-3.5 h-3.5" /> : appt.type === "chat" ? <MessageSquare className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />;
  const isToday = appt.date === new Date().toISOString().split("T")[0];
  return (
    <div className={`bg-white border rounded-xl p-4 ${isToday && appt.status === "scheduled" ? "border-emerald-300 shadow-sm shadow-emerald-100" : "border-gray-200"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900 truncate">{appt.patientName}</p>
            {isToday && appt.status === "scheduled" && (
              <span className="text-xs bg-emerald-100 text-emerald-700 font-medium px-1.5 py-0.5 rounded-full">Today</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">{typeIcon} {appt.type}</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {appt.time}</span>
            <span>•</span>
            <span>{new Date(appt.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <StatusBadge status={appt.status} />
          {appt.status === "completed" && (
            <button
              onClick={() => onAddNote(appt)}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Note
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function NoteCard({ note }: { note: SessionNote }) {
  const [expanded, setExpanded] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const typeColor: Record<string, string> = {
    initial: "bg-blue-100 text-blue-700",
    "follow-up": "bg-emerald-100 text-emerald-700",
    crisis: "bg-red-100 text-red-700",
    discharge: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-semibold text-gray-900 truncate">{note.patientName}</p>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full capitalize ${typeColor[note.type]}`}>{note.type}</span>
            {note.locked && <Lock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />}
          </div>
          <p className="text-xs text-gray-500">{new Date(note.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </div>
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100">
          {note.locked && !revealed ? (
            <div className="mt-3 text-center">
              <Lock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">This note is locked for security</p>
              <button
                onClick={() => setRevealed(true)}
                className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Reveal Note
              </button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-700 leading-relaxed">{note.content}</p>
          )}
        </div>
      )}
    </div>
  );
}

function PatientRow({ patient }: { patient: PatientSummary }) {
  const getSeverityLabel = (score: number, max: number) => {
    const pct = score / max;
    if (pct < 0.25) return "Minimal";
    if (pct < 0.5) return "Mild";
    if (pct < 0.75) return "Moderate";
    return "Severe";
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-sm font-bold text-emerald-700 flex-shrink-0">
              {patient.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{patient.name}</p>
              <p className="text-xs text-gray-500">Age {patient.age} · {patient.totalSessions} sessions</p>
            </div>
          </div>
        </div>
        <StatusBadge status={patient.status} />
      </div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gray-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-500 mb-0.5">PHQ-9</p>
          <p className="font-bold text-gray-900">{patient.phq9}</p>
          <p className="text-xs text-gray-500">{getSeverityLabel(patient.phq9, 27)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-500 mb-0.5">GAD-7</p>
          <p className="font-bold text-gray-900">{patient.gad7}</p>
          <p className="text-xs text-gray-500">{getSeverityLabel(patient.gad7, 21)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-500 mb-0.5">Last Session</p>
          <p className="text-xs font-semibold text-gray-700">{new Date(patient.lastSession).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-500 mb-0.5">Sessions</p>
          <p className="font-bold text-gray-900">{patient.totalSessions}</p>
        </div>
      </div>
    </div>
  );
}

interface AddNoteModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  onSave: (note: Omit<SessionNote, "id" | "createdAt">) => void;
}

function AddNoteModal({ appointment, onClose, onSave }: AddNoteModalProps) {
  const [content, setContent] = useState("");
  const [type, setType] = useState<SessionNote["type"]>("follow-up");
  const [locked, setLocked] = useState(true);

  if (!appointment) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="font-bold text-gray-900">Add Session Note</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 space-y-4">
          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-sm font-medium text-emerald-800">{appointment.patientName}</p>
            <p className="text-xs text-emerald-600">{appointment.date} at {appointment.time}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Note Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(["initial", "follow-up", "crisis", "discharge"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`py-2 px-3 text-sm rounded-lg border transition-colors capitalize ${type === t ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-medium" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
                >
                  {t.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Session Notes</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={6}
              placeholder="Document session observations, interventions, patient response, and next steps..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={locked} onChange={e => setLocked(e.target.checked)} className="rounded" />
            <Lock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-700">Lock note (requires authentication to view)</span>
          </label>
        </div>
        <div className="flex gap-3 p-4 border-t border-gray-200">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
          <button
            onClick={() => {
              if (!content.trim()) return;
              onSave({ patientId: appointment.patientId, patientName: appointment.patientName, date: appointment.date, type, content, locked });
              onClose();
            }}
            className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Note
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ClinicianPortal({ session }: { session: Session }) {
  const [activeTab, setActiveTab] = useState<Tab>("appointments");
  const [appointments, setAppointments] = useState(MOCK_APPOINTMENTS);
  const [notes, setNotes] = useState(MOCK_NOTES);
  const [addNoteTarget, setAddNoteTarget] = useState<Appointment | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const todayAppts = appointments.filter(a => a.date === new Date().toISOString().split("T")[0] && a.status === "scheduled");
  const urgentPatients = MOCK_PATIENTS.filter(p => p.status === "urgent");

  const filteredAppts = appointments.filter(a => {
    const matchSearch = a.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAddNote = (note: Omit<SessionNote, "id" | "createdAt">) => {
    const newNote: SessionNote = { ...note, id: `n${Date.now()}`, createdAt: new Date().toISOString() };
    setNotes(prev => [newNote, ...prev]);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Clinician Portal</h1>
            <p className="text-sm text-gray-500">Secure clinical workspace</p>
          </div>
        </div>
      </div>

      {/* Alert banners */}
      {urgentPatients.length > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800">Urgent Review Required</p>
            <p className="text-sm text-red-700">{urgentPatients.map(p => p.name).join(", ")} {urgentPatients.length === 1 ? "requires" : "require"} immediate attention based on recent screening scores.</p>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Today's Appts", value: todayAppts.length, icon: <Calendar className="w-4 h-4 text-teal-600" />, bg: "bg-teal-50" },
          { label: "Total Patients", value: MOCK_PATIENTS.length, icon: <User className="w-4 h-4 text-blue-600" />, bg: "bg-blue-50" },
          { label: "Session Notes", value: notes.length, icon: <FileText className="w-4 h-4 text-purple-600" />, bg: "bg-purple-50" },
          { label: "Urgent Cases", value: urgentPatients.length, icon: <AlertCircle className="w-4 h-4 text-red-500" />, bg: "bg-red-50" },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center mb-2`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
        {([
          { id: "appointments", label: "Appointments", icon: <Calendar className="w-4 h-4" /> },
          { id: "notes", label: "Session Notes", icon: <FileText className="w-4 h-4" /> },
          { id: "patients", label: "Patients", icon: <User className="w-4 h-4" /> },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <div className="flex-1 min-w-[160px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search patients..."
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            >
              <option value="all">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="space-y-3">
            {filteredAppts.map(appt => (
              <AppointmentCard key={appt.id} appt={appt} onAddNote={setAddNoteTarget} />
            ))}
            {filteredAppts.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No appointments found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes Tab */}
      {activeTab === "notes" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">{notes.length} notes · All notes are encrypted at rest</p>
            <div className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
              <Lock className="w-3 h-3" /> HIPAA Compliant
            </div>
          </div>
          {notes.map(note => <NoteCard key={note.id} note={note} />)}
          {notes.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No session notes yet</p>
            </div>
          )}
        </div>
      )}

      {/* Patients Tab */}
      {activeTab === "patients" && (
        <div className="space-y-3">
          {MOCK_PATIENTS.map(patient => <PatientRow key={patient.id} patient={patient} />)}
        </div>
      )}

      <AddNoteModal
        appointment={addNoteTarget}
        onClose={() => setAddNoteTarget(null)}
        onSave={handleAddNote}
      />
    </div>
  );
}
