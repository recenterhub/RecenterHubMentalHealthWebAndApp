import React, { useState, useEffect, useRef } from 'react';
import { projectId } from '../utils/supabase/info';
import {
  ChevronRight, ChevronLeft, Check, Upload, User,
  RefreshCw, Shield, AlertTriangle, Activity, Heart,
} from 'lucide-react';

interface AssessmentProps {
  session: any;
  onComplete: () => void;
}

const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could notice? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself in some way",
];

const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid, as if something awful might happen",
];

const PCL5_QUESTIONS = [
  "Repeated, disturbing, and unwanted memories of a stressful experience",
  "Repeated, disturbing dreams of a stressful experience",
  "Suddenly feeling or acting as if a stressful experience were actually happening again (as if you were reliving it)",
  "Feeling very upset when something reminded you of a stressful experience",
  "Avoiding memories, thoughts, or feelings related to a stressful experience",
  "Feeling distant or cut off from other people",
  "Feeling irritable or having angry outbursts with little or no provocation",
  "Being \"super-alert,\" watchful, or on guard",
];

const AUDIT_QUESTIONS = [
  {
    q: "How often do you have a drink containing alcohol?",
    options: ["Never", "Monthly or less", "2–4 times per month", "2–3 times per week", "4 or more times per week"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How many standard drinks do you have on a typical day when you are drinking?",
    options: ["1 or 2", "3 or 4", "5 or 6", "7, 8, or 9", "10 or more"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often do you have six or more drinks on one occasion?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often during the last year have you found that you were not able to stop drinking once you had started?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often during the last year have you failed to do what was normally expected of you because of your drinking?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often during the last year have you needed a drink in the morning to get yourself going after a heavy drinking session?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often during the last year have you had a feeling of guilt or remorse after drinking?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "How often during the last year have you been unable to remember what happened the night before because you had been drinking?",
    options: ["Never", "Less than monthly", "Monthly", "Weekly", "Daily or almost daily"],
    values: [0, 1, 2, 3, 4],
  },
  {
    q: "Have you or someone else been injured as a result of your drinking?",
    options: ["No", "Yes, but not in the last year", "Yes, during the last year"],
    values: [0, 2, 4],
  },
  {
    q: "Has a relative, friend, doctor, or other health worker been concerned about your drinking or suggested you cut down?",
    options: ["No", "Yes, but not in the last year", "Yes, during the last year"],
    values: [0, 2, 4],
  },
];

const PHQ_GAD_SCALE = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 },
];

const PCL5_SCALE = [
  { label: "Not at all", value: 0 },
  { label: "A little bit", value: 1 },
  { label: "Moderately", value: 2 },
  { label: "Quite a bit", value: 3 },
  { label: "Extremely", value: 4 },
];

function sumAnswered(arr: number[]) {
  return arr.filter(v => v >= 0).reduce((a, b) => a + b, 0);
}

function allAnswered(arr: number[], len: number) {
  return arr.length === len && arr.every(v => v >= 0);
}

type Severity = { label: string; color: string; pathway: string[] };

function getDepSeverity(s: number): Severity {
  if (s <= 4) return { label: "Minimal", color: "emerald", pathway: ["Self-monitoring and lifestyle wellness", "Mood tracking and journaling", "Mindfulness and relaxation exercises"] };
  if (s <= 9) return { label: "Mild", color: "yellow", pathway: ["Guided self-help resources (CBT workbooks)", "Regular physical activity and sleep hygiene", "Consider brief counselling if symptoms persist"] };
  if (s <= 14) return { label: "Moderate", color: "orange", pathway: ["Brief psychological intervention recommended", "Cognitive Behavioural Therapy (CBT)", "Professional consultation advised"] };
  if (s <= 19) return { label: "Moderately Severe", color: "red", pathway: ["Professional referral strongly recommended", "CBT combined with medication evaluation", "Regular monitoring and follow-up care"] };
  return { label: "Severe", color: "rose", pathway: ["Urgent professional evaluation required", "Combined pharmacotherapy and psychotherapy", "Immediate support and safety planning"] };
}

function getAnxSeverity(s: number): Severity {
  if (s <= 4) return { label: "Minimal", color: "emerald", pathway: ["Self-monitoring and awareness practices", "Relaxation and breathing techniques", "Mindfulness-based stress reduction"] };
  if (s <= 9) return { label: "Mild", color: "yellow", pathway: ["Psychoeducation about anxiety", "Worry management strategies", "Progressive muscle relaxation"] };
  if (s <= 14) return { label: "Moderate", color: "orange", pathway: ["CBT for anxiety recommended", "Anxiety management programmes", "Professional consultation advised"] };
  return { label: "Severe", color: "red", pathway: ["Specialist referral recommended", "Intensive CBT or exposure therapy", "Medication consultation where appropriate"] };
}

function getPTSDSeverity(s: number): Severity {
  if (s <= 13) return { label: "Low Concern", color: "emerald", pathway: ["Psychoeducation about stress responses", "Grounding and coping strategies", "Self-care and support network building"] };
  if (s <= 23) return { label: "Moderate", color: "orange", pathway: ["Trauma-focused CBT recommended", "EMDR (Eye Movement Desensitisation) consideration", "Professional trauma assessment advised"] };
  return { label: "High", color: "red", pathway: ["Specialist trauma treatment required", "Urgent professional referral", "PTSD-specific therapeutic intervention"] };
}

function getAuditRisk(s: number): Severity {
  if (s <= 7) return { label: "Low Risk", color: "emerald", pathway: ["Maintain current healthy habits", "Awareness of safe drinking guidelines", "Periodic self-monitoring"] };
  if (s <= 15) return { label: "Hazardous Use", color: "yellow", pathway: ["Brief intervention and education", "Set concrete consumption reduction goals", "Track intake with a drink diary"] };
  if (s <= 19) return { label: "Harmful Use", color: "orange", pathway: ["Structured brief intervention", "Alcohol counselling referral", "Consider a period of supervised abstinence"] };
  return { label: "Probable Dependence", color: "red", pathway: ["Specialist treatment referral essential", "Medical supervision for safe withdrawal", "Long-term recovery support and aftercare"] };
}

const SEV_BADGE: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  yellow: "bg-yellow-100 text-yellow-800 border-yellow-200",
  orange: "bg-orange-100 text-orange-800 border-orange-200",
  red: "bg-red-100 text-red-800 border-red-200",
  rose: "bg-rose-100 text-rose-800 border-rose-200",
};

const BAR_COLOR: Record<string, string> = {
  emerald: "bg-emerald-500", yellow: "bg-yellow-500",
  orange: "bg-orange-500", red: "bg-red-500", rose: "bg-rose-500",
};

async function compressImage(file: File): Promise<string> {
  return new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 220;
      const scale = Math.min(MAX / img.width, MAX / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.src = url;
  });
}

function loadLS<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

type Personal = { firstName: string; age: string; gender: string; maritalStatus: string };
const DEFAULT_PERSONAL: Personal = { firstName: '', age: '', gender: '', maritalStatus: '' };

const SECTIONS = ["About You", "PHQ-9 · Depression", "GAD-7 · Anxiety", "PCL-5 · Trauma", "AUDIT · Substance Use", "Wellness Profile"];

export function Assessment({ session, onComplete }: AssessmentProps) {
  const [hasCompleted] = useState(() => localStorage.getItem('rcenter_assessment_completed') === 'true');
  const [currentSection, setCurrentSection] = useState(() =>
    localStorage.getItem('rcenter_assessment_completed') === 'true' ? 5 : 0
  );
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => localStorage.getItem('rcenter_assessment_photo') || null);
  const [personal, setPersonal] = useState<Personal>(() => loadLS('rcenter_assessment_personal', DEFAULT_PERSONAL));
  const [phq9, setPhq9] = useState<number[]>(() => loadLS('rcenter_assessment_phq9', Array(9).fill(-1)));
  const [gad7, setGad7] = useState<number[]>(() => loadLS('rcenter_assessment_gad7', Array(7).fill(-1)));
  const [pcl5, setPcl5] = useState<number[]>(() => loadLS('rcenter_assessment_pcl5', Array(8).fill(-1)));
  const [audit, setAudit] = useState<number[]>(() => loadLS('rcenter_assessment_audit', Array(10).fill(-1)));
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { localStorage.setItem('rcenter_assessment_personal', JSON.stringify(personal)); }, [personal]);
  useEffect(() => { localStorage.setItem('rcenter_assessment_phq9', JSON.stringify(phq9)); }, [phq9]);
  useEffect(() => { localStorage.setItem('rcenter_assessment_gad7', JSON.stringify(gad7)); }, [gad7]);
  useEffect(() => { localStorage.setItem('rcenter_assessment_pcl5', JSON.stringify(pcl5)); }, [pcl5]);
  useEffect(() => { localStorage.setItem('rcenter_assessment_audit', JSON.stringify(audit)); }, [audit]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setProfilePhoto(compressed);
    localStorage.setItem('rcenter_assessment_photo', compressed);
  };

  const canProceed = () => {
    if (currentSection === 0) return !!personal.age && !!personal.gender && !!personal.maritalStatus;
    if (currentSection === 1) return allAnswered(phq9, 9);
    if (currentSection === 2) return allAnswered(gad7, 7);
    if (currentSection === 3) return allAnswered(pcl5, 8);
    if (currentSection === 4) return allAnswered(audit, 10);
    return true;
  };

  const handleComplete = async () => {
    setSubmitting(true);
    const phq9Score = sumAnswered(phq9);
    const gad7Score = sumAnswered(gad7);
    const pcl5Score = sumAnswered(pcl5);
    const auditScore = sumAnswered(audit);
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/assessment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            age: personal.age, gender: personal.gender, maritalStatus: personal.maritalStatus,
            phq9Score, gad7Score, pcl5Score, auditScore,
            phq9Severity: getDepSeverity(phq9Score).label,
            gad7Severity: getAnxSeverity(gad7Score).label,
            pcl5Severity: getPTSDSeverity(pcl5Score).label,
            auditRisk: getAuditRisk(auditScore).label,
            phq9Answers: phq9, gad7Answers: gad7, pcl5Answers: pcl5, auditAnswers: audit,
          }),
        }
      );
    } catch { /* server save fails gracefully */ }
    localStorage.setItem('rcenter_assessment_completed', 'true');
    localStorage.setItem('rcenter_assessment_results', JSON.stringify({ phq9Score, gad7Score, pcl5Score, auditScore }));
    setCurrentSection(5);
    setSubmitting(false);
  };

  const phq9Score = sumAnswered(phq9);
  const gad7Score = sumAnswered(gad7);
  const pcl5Score = sumAnswered(pcl5);
  const auditScore = sumAnswered(audit);
  const dep = getDepSeverity(phq9Score);
  const anx = getAnxSeverity(gad7Score);
  const ptsd = getPTSDSeverity(pcl5Score);
  const sub = getAuditRisk(auditScore);

  const isCritical = (currentSection === 1 && phq9[8] >= 2) || (currentSection === 5 && phq9[8] >= 2);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Mental Health Assessment</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Validated self-assessment tools — PHQ-9, GAD-7, PCL-5, and AUDIT — to generate your personalised wellness profile.
        </p>
      </div>

      {/* Step progress */}
      {currentSection < 5 && (
        <div className="mb-5">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
            {SECTIONS.slice(0, 5).map((s, i) => (
              <React.Fragment key={i}>
                <div className={`flex items-center gap-1.5 flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  i === currentSection ? 'bg-indigo-600 text-white' :
                  i < currentSection ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-400'
                }`}>
                  {i < currentSection ? <Check className="w-3 h-3" /> : <span>{i + 1}</span>}
                  <span className="hidden sm:inline">{s}</span>
                </div>
                {i < 4 && <div className={`h-px w-2 sm:w-4 flex-shrink-0 ${i < currentSection ? 'bg-indigo-300' : 'bg-gray-200'}`} />}
              </React.Fragment>
            ))}
          </div>
          <div className="mt-3 w-full bg-gray-200 rounded-full h-1.5">
            <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${(currentSection / 4) * 100}%` }} />
          </div>
        </div>
      )}

      {/* Crisis alert on Q9 of PHQ-9 */}
      {isCritical && (
        <div className="mb-4 bg-red-50 border border-red-300 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-900">We noticed you selected thoughts of self-harm.</p>
            <p className="text-sm text-red-700 mt-0.5">If you are in crisis, please contact emergency services or a mental health helpline immediately. You are not alone.</p>
          </div>
        </div>
      )}

      {/* Completed banner */}
      {hasCompleted && currentSection === 5 && (
        <div className="mb-4 bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-indigo-800">Your wellness profile is saved. You can retake the assessment at any time.</p>
          <button
            onClick={() => setCurrentSection(0)}
            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900 flex-shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retake
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-8">

        {/* ── Section 0: About You ── */}
        {currentSection === 0 && (
          <div>
            <SectionHeader icon={<User className="w-5 h-5 text-indigo-600" />} title="About You" subtitle="Your information is saved securely. Fields marked * are required." />

            <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
              {/* Photo upload */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div
                  className="w-24 h-24 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 cursor-pointer hover:border-indigo-400 transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-400">
                      <Upload className="w-6 h-6" />
                      <span className="text-[10px] font-medium">Upload</span>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {profilePhoto ? 'Change photo' : 'Add photo'}
                </button>
              </div>

              <div className="flex-1 w-full space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name (Optional)</label>
                  <input
                    type="text"
                    value={personal.firstName}
                    onChange={e => setPersonal({ ...personal, firstName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                    placeholder="How should we address you?"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
                    <input
                      type="number"
                      value={personal.age}
                      onChange={e => setPersonal({ ...personal, age: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="25"
                      min="13" max="120"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                    <select
                      value={personal.gender}
                      onChange={e => setPersonal({ ...personal, gender: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                    >
                      <option value="">Select</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Non-binary</option>
                      <option>Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status *</label>
                  <select
                    value={personal.maritalStatus}
                    onChange={e => setPersonal({ ...personal, maritalStatus: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                  >
                    <option value="">Select</option>
                    <option>Single</option>
                    <option>Married</option>
                    <option>Divorced</option>
                    <option>Widowed</option>
                    <option>In a relationship</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-xs text-blue-800 leading-relaxed">
                <strong>About these tools:</strong> The PHQ-9, GAD-7, PCL-5, and AUDIT are clinically validated screening instruments used by healthcare professionals worldwide. Your responses help generate a personalised wellness profile and recommended care pathways. These tools are for informational screening only — not a clinical diagnosis.
              </p>
            </div>
          </div>
        )}

        {/* ── Section 1: PHQ-9 ── */}
        {currentSection === 1 && (
          <LikertSection
            icon={<Activity className="w-5 h-5 text-indigo-600" />}
            title="PHQ-9 · Depression Screening"
            subtitle="Over the last 2 weeks, how often have you been bothered by any of the following problems?"
            questions={PHQ9_QUESTIONS}
            scale={PHQ_GAD_SCALE}
            answers={phq9}
            onChange={setPhq9}
            accentColor="indigo"
          />
        )}

        {/* ── Section 2: GAD-7 ── */}
        {currentSection === 2 && (
          <LikertSection
            icon={<Shield className="w-5 h-5 text-purple-600" />}
            title="GAD-7 · Anxiety Screening"
            subtitle="Over the last 2 weeks, how often have you been bothered by the following problems?"
            questions={GAD7_QUESTIONS}
            scale={PHQ_GAD_SCALE}
            answers={gad7}
            onChange={setGad7}
            accentColor="purple"
          />
        )}

        {/* ── Section 3: PCL-5 ── */}
        {currentSection === 3 && (
          <LikertSection
            icon={<AlertTriangle className="w-5 h-5 text-orange-600" />}
            title="PCL-5 · Trauma & Stress Screening"
            subtitle="In the past month, how much were you bothered by the following?"
            questions={PCL5_QUESTIONS}
            scale={PCL5_SCALE}
            answers={pcl5}
            onChange={setPcl5}
            accentColor="orange"
          />
        )}

        {/* ── Section 4: AUDIT ── */}
        {currentSection === 4 && (
          <div>
            <SectionHeader
              icon={<Heart className="w-5 h-5 text-teal-600" />}
              title="AUDIT · Substance Use Screening"
              subtitle="Questions about alcohol use over the past year. Answer as honestly as you can — your responses are confidential."
            />
            <div className="space-y-5">
              {AUDIT_QUESTIONS.map((item, qi) => (
                <div key={qi} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                  <p className="text-sm font-medium text-gray-800 mb-3 flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 bg-teal-600 text-white rounded-full text-[10px] font-bold flex-shrink-0 mt-0.5">{qi + 1}</span>
                    {item.q}
                  </p>
                  <div className="space-y-2">
                    {item.options.map((opt, oi) => (
                      <label key={oi} className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors border text-sm ${
                        audit[qi] === item.values[oi]
                          ? 'bg-teal-50 border-teal-300 text-teal-900'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}>
                        <input
                          type="radio"
                          name={`audit-${qi}`}
                          checked={audit[qi] === item.values[oi]}
                          onChange={() => {
                            const next = [...audit];
                            next[qi] = item.values[oi];
                            setAudit(next);
                          }}
                          className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500 flex-shrink-0"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Section 5: Results ── */}
        {currentSection === 5 && (
          <div>
            <SectionHeader
              icon={<Check className="w-5 h-5 text-emerald-600" />}
              title="Your Wellness Profile"
              subtitle={personal.firstName ? `Hello, ${personal.firstName}. Here are your personalised screening results.` : "Here are your personalised screening results."}
            />

            {profilePhoto && (
              <div className="flex items-center gap-3 mb-5 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <img src={profilePhoto} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{personal.firstName || "Your Profile"}</p>
                  <p className="text-xs text-gray-500">{personal.gender && personal.age ? `${personal.gender}, ${personal.age} years` : personal.age ? `${personal.age} years` : ''}</p>
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500 mb-5 bg-amber-50 border border-amber-100 rounded-lg p-3 leading-relaxed">
              These scores are <strong>screening indicators only</strong> — not clinical diagnoses. A mental health professional can provide a full evaluation. If you are in crisis, please seek help immediately.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <ResultCard title="PHQ-9 · Depression" score={phq9Score} maxScore={27} severity={dep} />
              <ResultCard title="GAD-7 · Anxiety" score={gad7Score} maxScore={21} severity={anx} />
              <ResultCard title="PCL-5 · Trauma / PTSD" score={pcl5Score} maxScore={32} severity={ptsd} />
              <ResultCard title="AUDIT · Substance Use" score={auditScore} maxScore={40} severity={sub} />
            </div>

            {/* Overall wellness tier */}
            <OverallProfile dep={dep} anx={anx} ptsd={ptsd} sub={sub} />

            {/* Care pathways */}
            <div className="mt-6 space-y-3">
              <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Recommended Care Pathways</h3>
              <PathwayCard label="Depression Support" severity={dep} color="indigo" />
              <PathwayCard label="Anxiety Management" severity={anx} color="purple" />
              <PathwayCard label="Trauma & PTSD Support" severity={ptsd} color="orange" />
              <PathwayCard label="Substance Use Support" severity={sub} color="teal" />
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={onComplete}
                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors text-sm"
              >
                Return to Dashboard
              </button>
              <button
                onClick={() => setCurrentSection(0)}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors text-sm flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retake Assessment
              </button>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        {currentSection < 5 && (
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button
              onClick={() => setCurrentSection(s => Math.max(0, s - 1))}
              disabled={currentSection === 0}
              className="flex items-center gap-2 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {currentSection < 4 ? (
              <button
                onClick={() => setCurrentSection(s => s + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={!canProceed() || submitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {submitting ? 'Saving…' : 'View My Profile'}
                {!submitting && <Check className="w-4 h-4" />}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────

function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-1">{icon}<h2 className="text-xl font-semibold text-gray-900">{title}</h2></div>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

function LikertSection({
  icon, title, subtitle, questions, scale, answers, onChange, accentColor,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  questions: string[];
  scale: { label: string; value: number }[];
  answers: number[];
  onChange: (v: number[]) => void;
  accentColor: string;
}) {
  const accent: Record<string, string> = {
    indigo: "bg-indigo-50 border-indigo-300 text-indigo-900",
    purple: "bg-purple-50 border-purple-300 text-purple-900",
    orange: "bg-orange-50 border-orange-300 text-orange-900",
  };
  const radio: Record<string, string> = {
    indigo: "text-indigo-600 focus:ring-indigo-500",
    purple: "text-purple-600 focus:ring-purple-500",
    orange: "text-orange-600 focus:ring-orange-500",
  };
  const dot: Record<string, string> = {
    indigo: "bg-indigo-600", purple: "bg-purple-600", orange: "bg-orange-600",
  };

  return (
    <div>
      <SectionHeader icon={icon} title={title} subtitle={subtitle} />

      {/* Scale legend */}
      <div className="hidden sm:flex items-center justify-between mb-2 px-4">
        {scale.map(s => (
          <span key={s.value} className="text-xs text-gray-400 font-medium">{s.label}</span>
        ))}
      </div>

      <div className="space-y-4">
        {questions.map((q, qi) => (
          <div key={qi} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
            <p className="text-sm font-medium text-gray-800 mb-3 flex items-start gap-2">
              <span className={`inline-flex items-center justify-center w-5 h-5 ${dot[accentColor]} text-white rounded-full text-[10px] font-bold flex-shrink-0 mt-0.5`}>{qi + 1}</span>
              {q}
              {answers[qi] >= 0 && <Check className="w-3.5 h-3.5 text-emerald-500 ml-auto flex-shrink-0 mt-0.5" />}
            </p>

            {/* Mobile: stacked options */}
            <div className="flex flex-col sm:hidden gap-2">
              {scale.map(opt => (
                <label key={opt.value} className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors border text-sm ${
                  answers[qi] === opt.value
                    ? accent[accentColor]
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name={`q${qi}`}
                    checked={answers[qi] === opt.value}
                    onChange={() => {
                      const next = [...answers];
                      next[qi] = opt.value;
                      onChange(next);
                    }}
                    className={`w-4 h-4 border-gray-300 flex-shrink-0 ${radio[accentColor]}`}
                  />
                  {opt.label}
                </label>
              ))}
            </div>

            {/* Desktop: horizontal options */}
            <div className="hidden sm:grid gap-2" style={{ gridTemplateColumns: `repeat(${scale.length}, 1fr)` }}>
              {scale.map(opt => (
                <label key={opt.value} className={`flex flex-col items-center gap-1.5 p-2 rounded-lg cursor-pointer transition-colors border text-center ${
                  answers[qi] === opt.value
                    ? accent[accentColor]
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name={`q${qi}`}
                    checked={answers[qi] === opt.value}
                    onChange={() => {
                      const next = [...answers];
                      next[qi] = opt.value;
                      onChange(next);
                    }}
                    className={`w-4 h-4 border-gray-300 ${radio[accentColor]}`}
                  />
                  <span className="text-xs leading-tight text-gray-600">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultCard({ title, score, maxScore, severity }: { title: string; score: number; maxScore: number; severity: Severity }) {
  const pct = Math.round((score / maxScore) * 100);
  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2 gap-2">
        <h4 className="text-sm font-semibold text-gray-800 leading-tight">{title}</h4>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${SEV_BADGE[severity.color]}`}>
          {severity.label}
        </span>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl font-bold text-gray-900">{score}</span>
        <span className="text-sm text-gray-400">/ {maxScore}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className={`${BAR_COLOR[severity.color]} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function OverallProfile({ dep, anx, ptsd, sub }: { dep: Severity; anx: Severity; ptsd: Severity; sub: Severity }) {
  const severities = [dep.color, anx.color, ptsd.color, sub.color];
  const rank: Record<string, number> = { emerald: 0, yellow: 1, orange: 2, red: 3, rose: 4 };
  const worst = severities.reduce((a, b) => rank[a] >= rank[b] ? a : b);
  const tierMap: Record<string, { label: string; desc: string; bg: string }> = {
    emerald: { label: "Thriving", desc: "Your screening results suggest strong overall mental wellness. Keep up the positive habits.", bg: "from-emerald-500 to-teal-500" },
    yellow: { label: "Coping", desc: "You're managing, but some areas may benefit from additional support or self-care strategies.", bg: "from-yellow-500 to-amber-500" },
    orange: { label: "Struggling", desc: "Your results indicate moderate challenges across one or more areas. Professional support is recommended.", bg: "from-orange-500 to-amber-600" },
    red: { label: "Needs Support", desc: "Your results suggest significant difficulty in one or more areas. Please consider reaching out to a professional soon.", bg: "from-red-500 to-rose-500" },
    rose: { label: "Crisis", desc: "Your results indicate severe distress. Please seek professional help or contact emergency services if needed.", bg: "from-rose-600 to-red-600" },
  };
  const tier = tierMap[worst];
  return (
    <div className={`bg-gradient-to-r ${tier.bg} rounded-xl p-5 text-white`}>
      <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1">Overall Wellness Tier</p>
      <h3 className="text-2xl font-bold mb-1">{tier.label}</h3>
      <p className="text-sm opacity-90 leading-relaxed">{tier.desc}</p>
    </div>
  );
}

function PathwayCard({ label, severity, color }: { label: string; severity: Severity; color: string }) {
  const [open, setOpen] = useState(false);
  const border: Record<string, string> = {
    indigo: "border-indigo-200 bg-indigo-50", purple: "border-purple-200 bg-purple-50",
    orange: "border-orange-200 bg-orange-50", teal: "border-teal-200 bg-teal-50",
  };
  const bullet: Record<string, string> = {
    indigo: "bg-indigo-600", purple: "bg-purple-600", orange: "bg-orange-600", teal: "bg-teal-600",
  };
  return (
    <div className={`border rounded-xl overflow-hidden ${border[color]}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-900">{label}</span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${SEV_BADGE[severity.color]}`}>{severity.label}</span>
        </div>
        <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2">
          {severity.pathway.map((step, i) => (
            <div key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
              <span className={`w-1.5 h-1.5 ${bullet[color]} rounded-full flex-shrink-0 mt-1.5`} />
              {step}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
