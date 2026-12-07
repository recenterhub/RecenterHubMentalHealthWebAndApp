import { useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, CalendarDays, ClipboardList, EyeOff, History, Users, Video } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const patients = [
  { id: "RH-101", name: "Amara Nwosu", status: "Crisis Watch", phq: [1, 2, 2, 1, 2, 1, 1, 1, 3], gad: 9, last: -4, next: 0, time: "09:30", reason: "PHQ-9 item 9: nearly every day", review: "Pre-session assessment", concern: "Low mood and disrupted sleep." },
  { id: "RH-102", name: "Tunde Bello", status: "Active", phq: [1, 2, 2, 2, 2, 2, 2, 2, 0], gad: 12, last: -7, next: 0, time: "11:00", reason: "", review: "New intake", concern: "Work-related anxiety and fatigue." },
  { id: "RH-103", name: "Zainab Yusuf", status: "Crisis Watch", phq: [1, 1, 2, 1, 1, 1, 1, 0, 0], gad: 11, last: -9, next: 0, time: "14:30", reason: "Emergency check-in submitted", review: "", concern: "Recent increase in distress." },
  { id: "RH-104", name: "Chidi Eze", status: "On Hold", phq: [1, 1, 1, 1, 0, 0, 1, 0, 0], gad: 6, last: -16, next: null, time: "", reason: "", review: "", concern: "Difficulty staying asleep.", missed: true },
  { id: "RH-105", name: "Ngozi Adeyemi", status: "Discharged", phq: [0, 1, 0, 0, 1, 0, 0, 0, 0], gad: 3, last: -21, next: null, time: "", reason: "", review: "", concern: "Follow-up after completing care." },
] as const;
type Patient = (typeof patients)[number];
type Note = { format: "SOAP" | "DAP"; fields: Record<string, string>; updated: string; signed?: string };
type Task = { id: string; patient: string; title: string; cadence: string; kind: string; done: boolean };
type Event = { id: string; patient: string; action: string; time: string };
const items = ["Little interest or pleasure", "Feeling down or hopeless", "Sleep difficulties", "Low energy", "Appetite changes", "Feeling bad about yourself", "Trouble concentrating", "Moving slowly or being restless", "Thoughts of death or self-harm"];
const frequencies = ["Not at all", "Several days", "More than half the days", "Nearly every day"];
const noteFields = { SOAP: ["Subjective", "Objective", "Assessment", "Plan"], DAP: ["Data", "Assessment", "Plan"] };
const blankNote: Note = { format: "SOAP", fields: {}, updated: "" };
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60";
const primary = `${button} !border-teal-800 !bg-teal-800 !text-white hover:!bg-teal-900`;
const field = "min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-teal-700";
const badge = "inline-block rounded-full px-2.5 py-1 text-xs font-semibold";
const tz = "Africa/Lagos";
const day = (offset = 0) => new Intl.DateTimeFormat("en-NG", { timeZone: tz, day: "numeric", month: "short", year: "numeric" }).format(Date.now() + offset * 86400000);
const stamp = (value: string) => new Intl.DateTimeFormat("en-NG", { timeZone: tz, dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const total = (p: Patient) => p.phq.reduce<number>((a, b) => a + b, 0);
const severity = (score: number, phq = false) => score < 5 ? "Minimal" : score < 10 ? "Mild" : score < 15 ? "Moderate" : phq && score < 20 ? "Moderately severe" : "Severe";
const colours: Record<string, string> = { Active: "bg-emerald-100 text-emerald-900", "Crisis Watch": "bg-rose-100 text-rose-900", "On Hold": "bg-amber-100 text-amber-900", Discharged: "bg-slate-100 text-slate-800" };

function Heading({ title, detail }: { title: string; detail?: string }) {
  return <div className="mb-4"><h2 className="text-lg font-bold">{title}</h2>{detail && <p className="mt-1 text-sm text-slate-600">{detail}</p>}</div>;
}

export default function ProfessionalWorkspace({ onExit }: { onExit: () => void }) {
  const [hidden, hide] = useState(false);
  const [view, setView] = useState<"overview" | "roster" | "activity">("overview");
  const [selected, select] = useState<Patient | null>(null);
  const [query, search] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [locked, setLocked] = useState(false);
  const [modal, setModal] = useState<"assessment" | "homework" | "video" | null>(null);
  const [instrument, setInstrument] = useState("PHQ-9");
  const dialog = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lockRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (locked) { lockRef.current?.focus(); return; }
    let timer: number;
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { setModal(null); setLocked(true); }, 5 * 60_000);
    };
    const triggers = ["pointerdown", "keydown", "wheel"];
    triggers.forEach(event => window.addEventListener(event, reset));
    reset();
    return () => { window.clearTimeout(timer); triggers.forEach(event => window.removeEventListener(event, reset)); };
  }, [locked]);

  useEffect(() => {
    if (modal && !locked && !dialog.current?.open) dialog.current?.showModal();
    else if ((!modal || locked) && dialog.current?.open) dialog.current.close();
  }, [modal, locked]);

  const name = (p: Patient) => hidden ? p.id : p.name;
  const log = (p: Patient, action: string) => setEvents(rows => [{ id: crypto.randomUUID(), patient: p.id, action, time: new Date().toISOString() }, ...rows]);
  const open = (p: Patient, video = false) => {
    select(p); log(p, video ? "Opened video preview and assessment" : "Viewed patient workspace");
    if (video) setModal("video");
    else requestAnimationFrame(() => titleRef.current?.focus());
  };
  const pending = patients.filter(p => p.review && !reviewed.includes(p.id));
  const alerts = patients.filter(p => p.phq[8] > 0 || p.reason.includes("Emergency"));
  const schedule = patients.filter(p => p.next === 0).sort((a, b) => a.time.localeCompare(b.time));
  const roster = patients.filter(p => (filter === "All statuses" || p.status === filter) && `${name(p)} ${p.id}`.toLowerCase().includes(query.trim().toLowerCase()));
  const n = selected ? notes[selected.id] ?? blankNote : blankNote;
  const updateNote = (p: Patient, next: Note) => setNotes(old => ({ ...old, [p.id]: { ...next, updated: new Date().toISOString() } }));

  if (locked) return <section className={`${card} mx-auto mt-12 max-w-lg text-center`} aria-labelledby="workspace-locked"><EyeOff className="mx-auto mb-4 text-teal-800" /><h2 id="workspace-locked" className="text-xl font-bold">Workspace locked</h2><p className="my-4 text-sm">The demo locked after five minutes of inactivity. Sign out and sign in again to reopen it. Demo changes will be cleared.</p><button ref={lockRef} className={primary} onClick={onExit}>Sign out</button></section>;

  return <div className="mx-auto max-w-7xl space-y-5 text-slate-900">
    <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-teal-950 p-6 text-white sm:p-8">
      <div><p className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-100"><Activity size={17} /> RECENTERHUB · NIGERIA</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Professional dashboard</h1><p className="mt-2 text-sm text-teal-100">{day()} · West Africa Time (UTC+1)</p></div>
      <button className={button} aria-pressed={hidden} onClick={() => { hide(!hidden); search(""); }}><EyeOff size={16} /> {hidden ? "Show patient names" : "Hide patient names"}</button>
    </header>
    <p className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-950"><strong>Demo workspace.</strong> All patient records are fictional. Do not enter real patient information. Changes reset when you leave the workspace.</p>
    <nav aria-label="Professional workspace views" className="flex flex-wrap gap-2">{([
      ["overview", "Clinical overview", Activity], ["roster", "Patient caseload", Users], ["activity", "Access history", History],
    ] as const).map(([id, label, Icon]) => <button key={id} className={view === id && !selected ? primary : button} aria-pressed={view === id && !selected} onClick={() => { select(null); setView(id); }}><Icon size={16} />{label}</button>)}</nav>

    {!selected && view === "overview" && <>
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-950">
        <div className="flex gap-3"><AlertTriangle className="mt-1 shrink-0" size={21} /><Heading title={`High-priority triage · ${alerts.length} alerts`} detail="Screening signals for clinician review, not diagnoses or live emergency notifications." /></div>
        <div className="grid gap-3 lg:grid-cols-2">{alerts.map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-white p-3"><div><p className="font-semibold">{name(p)}</p><p className="text-sm">{p.reason}</p></div><button className={button} onClick={() => open(p)}>Open case →</button></div>)}</div>
      </section>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[[ClipboardList, pending.length, "Pending reviews"], [CalendarDays, schedule.length, "Sessions today"], [Users, patients.length, "Assigned patients"]].map(([Icon, count, label]) => {
        const MetricIcon = Icon as typeof Users;
        return <div key={String(label)} className={`${card} flex items-center gap-4`}><div className="rounded-xl bg-teal-50 p-3 text-teal-800"><MetricIcon size={20} /></div><div><p className="text-2xl font-bold">{String(count)}</p><p className="text-sm text-slate-600">{String(label)}</p></div></div>;
      })}</div>
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className={card}><Heading title="Today’s schedule" detail="Teletherapy · patient local time (Africa/Lagos)" />
          <ul className="divide-y divide-slate-200">{schedule.map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 py-3"><time className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold">{p.time} WAT</time><strong className="flex-1 text-sm">{name(p)}</strong><button className={button} onClick={() => open(p)}>Assessment</button><button className={primary} onClick={() => open(p, true)}><Video size={16} />Join video preview</button></li>)}</ul>
        </section>
        <section className={card}><Heading title={`Pending reviews · ${pending.length}`} detail="Intakes and assessments awaiting sign-off" />
          {pending.length ? pending.map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-3"><div><p className="font-semibold">{name(p)}</p><p className="text-sm text-slate-600">{p.review}</p></div><button className={button} onClick={() => open(p)}>Review →</button></div>) : <p className="text-sm">All demo reviews are complete.</p>}
        </section>
      </div>
    </>}

    {!selected && view === "roster" && <section className={card}>
      <Heading title="Patient caseload" detail={`${roster.length} of ${patients.length} assigned patients`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
        <input className={field} aria-label="Search roster" placeholder={hidden ? "Search by patient ID" : "Search by name or patient ID"} value={query} onChange={e => search(e.target.value)} />
        <select className={field} aria-label="Filter by patient status" value={filter} onChange={e => setFilter(e.target.value)}>{["All statuses", ...Object.keys(colours)].map(s => <option key={s}>{s}</option>)}</select>
      </div>
      <div role="table" aria-label="Assigned patients" className="text-sm">
        <div role="row" className="hidden gap-3 border-b border-slate-200 pb-3 font-semibold lg:grid lg:grid-cols-[1.2fr_1fr_1.3fr_1fr_1fr]">{["Patient", "Status", "Latest scores", "Last session", "Next session"].map(h => <span role="columnheader" key={h}>{h}</span>)}</div>
        {roster.map(p => <div role="row" key={p.id} className="grid items-center gap-3 border-b border-slate-200 py-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.3fr_1fr_1fr]">
          <div role="cell"><button className={button} onClick={() => open(p)}>{name(p)} →</button></div><div role="cell"><span className={`${badge} ${colours[p.status]}`}>{p.status}</span></div>
          <div role="cell">PHQ-9: {total(p)} · {severity(total(p), true)}<br />GAD-7: {p.gad} · {severity(p.gad)}</div>
          <div role="cell"><span className="lg:hidden">Last: </span>{day(p.last)}{"missed" in p && <div className="font-semibold text-amber-900">No-show flagged</div>}</div>
          <div role="cell"><span className="lg:hidden">Next: </span>{p.next === null ? "Not scheduled" : `${day(p.next)}, ${p.time} WAT`}</div>
        </div>)}
      </div>{!roster.length && <p className="py-4 text-sm">No patients match your search and filter.</p>}
    </section>}

    {!selected && view === "activity" && <section className={card}><Heading title="Access history" detail="Session-only activity, not a compliance audit log. Patient names are never shown here." />
      {events.length ? <ul className="divide-y divide-slate-200">{events.map(e => <li key={e.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><strong>{e.patient} · {e.action}</strong><time dateTime={e.time}>{stamp(e.time)} WAT</time></li>)}</ul> : <p className="text-sm">No activity yet. Open a patient workspace to record a demo access event.</p>}
    </section>}

    {selected && <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3"><button className={button} onClick={() => select(null)}>← Back</button><h2 ref={titleRef} tabIndex={-1} className="text-2xl font-bold">{name(selected)}</h2><span className={`${badge} ${colours[selected.status]}`}>{selected.status}</span></div>
      {selected.review && <div className={`${card} flex flex-wrap items-center justify-between gap-2`}><p className="text-sm"><strong>{selected.review}</strong> · {reviewed.includes(selected.id) ? "Reviewed" : "Awaiting review"}</p><button className={button} disabled={reviewed.includes(selected.id)} onClick={() => { setReviewed(old => [...old, selected.id]); log(selected, "Signed off demo review"); }}>Sign off review</button></div>}
      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-5">
          <section className={card}><Heading title="Assessment trends" detail="Demo milestone: therapy started at baseline." />
            <div className="mb-2 flex flex-wrap gap-4 text-sm"><span className="font-semibold text-teal-800">PHQ-9 · {total(selected)} ({severity(total(selected), true)})</span><span className="font-semibold text-indigo-800">GAD-7 · {selected.gad} ({severity(selected.gad)})</span></div>
            <div className="h-56" role="img" aria-label={`PHQ-9 trend ${total(selected) + 3}, ${total(selected) + 1}, ${total(selected)}. GAD-7 trend ${selected.gad + 3}, ${selected.gad + 1}, ${selected.gad}.`}><ResponsiveContainer width="100%" height="100%"><LineChart data={[-28, -14, -1].map((d, i) => ({ date: i === 0 ? "Baseline" : day(d).split(" ").slice(0, 2).join(" "), "PHQ-9": total(selected) + [3, 1, 0][i], "GAD-7": selected.gad + [3, 1, 0][i] }))}><XAxis dataKey="date" tick={{ fontSize: 12 }} /><YAxis domain={[0, 27]} tick={{ fontSize: 12 }} width={32} /><Tooltip /><Line isAnimationActive={false} dataKey="PHQ-9" stroke="#115e59" strokeWidth={3} /><Line isAnimationActive={false} dataKey="GAD-7" stroke="#4338ca" strokeWidth={3} /></LineChart></ResponsiveContainer></div>
            <details><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Latest PHQ-9 item responses</summary><ol className="space-y-2 text-sm">{items.map((item, i) => <li key={item} className={`rounded-lg p-2 ${i === 8 && selected.phq[i] > 0 ? "bg-rose-50 text-rose-950" : "bg-slate-50"}`}>{i + 1}. {item} — <strong>{frequencies[selected.phq[i]]} ({selected.phq[i]})</strong></li>)}</ol></details>
          </section>
          <section className={card}><Heading title="Clinical notes" detail={n.signed ? `Demo signature · ${stamp(n.signed)} WAT` : n.updated ? `Draft autosaved in memory · ${stamp(n.updated)} WAT` : "New demo draft · autosaves in this workspace only"} />
            <label className="block text-sm font-semibold">Template<select className={`${field} mt-1`} value={n.format} disabled={!!n.signed} onChange={e => updateNote(selected, { ...n, format: e.target.value as Note["format"] })}><option>SOAP</option><option>DAP</option></select></label>
            <div className="my-4 grid gap-3 sm:grid-cols-2">{noteFields[n.format].map(f => <label key={f} className="block text-sm font-semibold">{f}<textarea className={`${field} mt-1 font-normal`} rows={2} readOnly={!!n.signed} value={n.fields[f] ?? ""} onChange={e => updateNote(selected, { ...n, fields: { ...n.fields, [f]: e.target.value } })} /></label>)}</div>
            {!n.signed && <button className={primary} disabled={!noteFields[n.format].every(f => n.fields[f]?.trim())} onClick={() => { updateNote(selected, { ...n, signed: new Date().toISOString() }); log(selected, "Locked and signed demo note"); }}>Lock &amp; Sign demo note</button>}
          </section>
        </div>
        <aside className="space-y-5 xl:sticky xl:top-20">
          <section className={`${card} !border-rose-200 !bg-rose-50`}><Heading title="Safety plan" detail="Read-only example" /><p className="text-sm">Move to a safe place, use grounding, and reach out to a trusted person. Confirm the plan with the patient before relying on it.</p><p className="mt-3 text-sm"><strong>Trusted contact:</strong> not configured in demo.</p><p className="mt-3 text-sm"><strong>Emergency services in Nigeria:</strong> <a className="inline-flex min-h-11 items-center font-semibold underline" href="tel:112">112</a></p></section>
          <section className={card}><Heading title="Intake & background" /><dl className="space-y-3 text-sm">{[["Presenting concern", selected.concern], ["Medical and psychiatric history", "Not provided in demo"], ["Current medications", "Not recorded"], ["Context", "Nigeria · discuss language and care preferences at intake"]].map(([label, val]) => <div key={label}><dt className="font-semibold">{label}</dt><dd>{val}</dd></div>)}</dl></section>
        </aside>
      </div>
      <section className={card}><Heading title="Assessment & treatment tools" detail="Demo assignments and recurrence preferences are saved here only; nothing is sent or scheduled externally." />
        <div className="flex flex-wrap gap-2"><button className={primary} onClick={() => { setInstrument("PHQ-9"); setModal("assessment"); }}>Assign assessment</button><button className={button} onClick={() => setModal("homework")}>Assign homework</button></div>
        <ul className="mt-3 divide-y divide-slate-200">{tasks.filter(t => t.patient === selected.id).map(t => <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><strong>{t.title}</strong><p>{t.kind} · {t.cadence} · {t.done ? "Complete" : "Open"}</p></div><button className={button} onClick={() => { setTasks(old => old.map(row => row.id === t.id ? { ...row, done: !row.done } : row)); log(selected, t.done ? "Reopened demo assignment" : "Completed demo assignment"); }}>{t.done ? "Reopen" : "Mark complete"}</button></li>)}</ul>
      </section>
    </div>}

    <dialog ref={dialog} aria-labelledby="workspace-dialog-title" onCancel={() => setModal(null)} onClose={() => setModal(null)} className="m-auto max-h-[90vh] w-[min(92vw,36rem)] overflow-auto rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-slate-950/60">
      {modal && selected && <><h2 id="workspace-dialog-title" className="text-xl font-bold">{modal === "video" ? "Video session preview" : modal === "assessment" ? "Assign assessment" : "Assign homework"}</h2><p className="my-2 text-sm">{name(selected)} · Demo only</p>
        {modal === "video" ? <div className="grid gap-3 sm:grid-cols-2"><div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl bg-teal-950 p-3 text-center text-sm text-white"><Video size={24} /> No live video room connected</div><div className="rounded-xl bg-slate-100 p-4 text-sm"><strong>Latest assessment</strong><p className="mt-2">PHQ-9: {total(selected)} · {severity(total(selected), true)}</p><p>GAD-7: {selected.gad} · {severity(selected.gad)}</p><button className={`${button} mt-2`} onClick={() => { setModal(null); requestAnimationFrame(() => titleRef.current?.focus()); }}>Open assessment</button></div></div> :
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); const title = modal === "assessment" && instrument !== "Custom check-in" ? instrument : String(data.get("title") ?? "").trim(); if (!title) return; setTasks(old => [...old, { id: crypto.randomUUID(), patient: selected.id, title, cadence: String(data.get("cadence")), kind: modal, done: false }]); log(selected, `Created demo ${modal} assignment`); setModal(null); }}>
          {modal === "assessment" && <label className="block text-sm font-semibold">Questionnaire<select className={field} value={instrument} onChange={e => setInstrument(e.target.value)}>{["PHQ-9", "GAD-7", "PCL-5", "AUDIT", "DASS-21", "Custom check-in"].map(x => <option key={x}>{x}</option>)}</select></label>}
          {(modal === "homework" || instrument === "Custom check-in") && <label className="block text-sm font-semibold">{modal === "homework" ? "Exercise or action plan" : "Check-in prompt"}<input className={field} name="title" required maxLength={160} placeholder={modal === "homework" ? "e.g. Complete a CBT thought record" : "e.g. How has your sleep been?"} /></label>}
          <label className="block text-sm font-semibold">Recurrence preference<select className={field} name="cadence"><option>One time</option><option>Every two weeks</option><option>Monthly</option></select></label>
          <button className={primary} type="submit">Save demo assignment</button>
        </form>}
        <button className={`${button} mt-4`} onClick={() => setModal(null)}>{modal === "video" ? "Close preview" : "Cancel"}</button>
      </>}
    </dialog>
  </div>;
}
