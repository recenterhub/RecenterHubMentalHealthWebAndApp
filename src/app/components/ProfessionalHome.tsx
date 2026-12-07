import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Calculator, Camera, FileBadge, MessageSquare, Star, Stethoscope, Users } from "lucide-react";
import { supabase } from "../utils/supabase/client";

const circles = [
  ["psychology", "Clinical Psychology", "Psychological practice, supervision and research."],
  ["psychiatry", "Psychiatry", "Psychiatric practice and multidisciplinary collaboration."],
  ["counselling", "Counselling & Psychotherapy", "Therapeutic approaches and peer development."],
  ["social-work", "Mental Health Social Work", "Community-based care and social support."],
  ["nursing", "Psychiatric Nursing", "Mental health nursing and continuity of care."],
  ["addictions", "Addiction & Recovery", "Substance-use care and recovery-oriented practice."],
] as const;
const opportunities = [
  { title: "WHO QualityRights e-training", provider: "World Health Organization", url: "https://www.who.int/teams/mental-health-and-substance-use/policy-law-rights/qualityrights-e-training" },
  { title: "Psychological First Aid learning resources", provider: "World Health Organization", url: "https://www.who.int/publications/i/item/9789241548205" },
  { title: "Mental health and substance use courses", provider: "OpenWHO", url: "https://openwho.org/" },
];
const statuses = ["Planned", "In progress", "Completed"] as const;
type Training = { id: string; title: string; provider: string; status: typeof statuses[number] };
type Message = { id: string; user_id: string; body: string; created_at: string };
type Tab = "Circles" | "Live chat" | "Training" | "Certifications";
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-60";
const strong = `${btn} !border-teal-800 !bg-teal-800 !text-white hover:!bg-teal-900`;
const field = "min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-teal-800";

type Credentials = { expertise?: string; yearsOfExperience?: number | string; phone?: string; city?: string };
type ProfileExtras = { phone?: string; city?: string; photo?: string };

function ProfessionalProfile({ userId, name, email, credentials }: { userId: string; name?: string; email?: string; credentials?: Credentials }) {
  const key = `recenterhub:professional-profile:${userId}`;
  const [extras, setExtras] = useState<ProfileExtras>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}; } catch { return {}; }
  });
  const [status, setStatus] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const save = (next: ProfileExtras, message: string) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setExtras(next);
      setStatus(message);
    } catch { setStatus("Could not save to this browser. Check your storage settings or try a smaller image."); }
  };
  const phone = extras.phone ?? credentials?.phone ?? "";
  const city = extras.city ?? credentials?.city ?? "";
  const years = credentials?.yearsOfExperience;
  const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return <section className={card} aria-labelledby="professional-profile-title">
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-start">
        {extras.photo && !imageFailed ? <img src={extras.photo} onError={() => setImageFailed(true)} alt="Your profile" className="size-24 rounded-2xl object-cover" /> : <div aria-hidden="true" className="grid size-24 place-items-center rounded-2xl bg-teal-100 text-3xl font-bold text-teal-950">{initials || <Users />}</div>}
        <label className={`${btn} relative cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-800`}><Camera size={16} />{uploading ? "Reading photo…" : extras.photo ? "Change photo" : "Add photo"}
          <input className="sr-only" type="file" aria-label="Upload profile picture" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (!file) return;
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024 || !file.size) { setStatus("Choose a non-empty JPG, PNG, or WebP image up to 2 MB."); return; }
            setUploading(true);
            const reader = new FileReader();
            reader.onerror = () => { setStatus("Could not read this image."); setUploading(false); };
            reader.onload = () => {
              const image = new Image();
              image.onerror = () => { setStatus("This file could not be opened as an image."); setUploading(false); };
              image.onload = () => {
                try {
                  const scale = Math.min(1, 384 / Math.max(image.width, image.height));
                  const canvas = document.createElement("canvas");
                  canvas.width = Math.max(1, Math.round(image.width * scale));
                  canvas.height = Math.max(1, Math.round(image.height * scale));
                  const context = canvas.getContext("2d");
                  if (!context) throw new Error();
                  context.drawImage(image, 0, 0, canvas.width, canvas.height);
                  setImageFailed(false);
                  save({ ...extras, photo: canvas.toDataURL("image/webp", 0.85) }, "Profile photo saved.");
                } catch { setStatus("Could not process this image."); }
                finally { setUploading(false); }
              };
              image.src = String(reader.result);
            };
            reader.readAsDataURL(file);
          }} />
        </label>
        {extras.photo && <button className={btn} disabled={uploading} onClick={() => save({ ...extras, photo: undefined }, "Profile photo removed.")}>Remove photo</button>}
      </div>
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-sm font-semibold text-teal-800">MY PROFESSIONAL PROFILE</p>
        <h2 id="professional-profile-title" className="mt-1 break-words text-2xl font-bold">{name || "Professional profile"}</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Specialty", credentials?.expertise || "Not provided"],
            ["Years of experience", years === undefined || years === null || years === "" ? "Not provided" : String(years)],
            ["Location", city ? `${city}, Nigeria` : "Nigeria"],
            ["Contact number", phone || "Not added"],
            ["Email", email || "Not available"],
          ].map(([label, value]) => <div key={label} className="min-w-0"><dt className="font-semibold text-slate-600">{label}</dt><dd className="mt-1 break-words">{value}</dd></div>)}
          <div><dt className="font-semibold text-slate-600">Star rating</dt><dd className="mt-1 flex items-center gap-2"><Star size={16} aria-hidden="true" /> Not rated yet</dd></div>
        </dl>
        <details className="mt-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-teal-800 focus-visible:outline-2">Edit phone and location</summary>
          <form className="grid items-end gap-2 sm:grid-cols-2" onSubmit={e => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            save({ ...extras, phone: String(data.get("phone") ?? "").trim(), city: String(data.get("city") ?? "").trim().replace(/(?:,\s*|^)Nigeria$/i, "") }, "Contact details saved.");
          }}>
            <label className="text-sm font-semibold">Contact number<input className={field} type="tel" name="phone" defaultValue={phone} maxLength={25} /></label>
            <label className="text-sm font-semibold">City or state in Nigeria<input className={field} name="city" defaultValue={city} maxLength={80} /></label>
            <button className={strong} disabled={uploading}>Save details</button>
          </form>
        </details>
        <p className="mt-2 text-sm text-slate-600">Photo, phone, and location edits are saved in this browser and aren’t published to the directory.</p>
        {status && <p className="mt-2 text-sm font-semibold text-teal-900" role="status">{status}</p>}
      </div>
    </div>
  </section>;
}

export default function ProfessionalHome({ userId, name, email, credentials, verified, onClinical, onCalculators }: { userId: string; name?: string; email?: string; credentials?: Credentials; verified: boolean; onClinical: () => void; onCalculators: () => void }) {
  const [tab, setTab] = useState<Tab>("Circles");
  const [joined, setJoined] = useState<string[]>([]);
  const [room, setRoom] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [training, setTraining] = useState<Training[]>([]);
  const [files, setFiles] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState(false);
  const [notice, setNotice] = useState("");
  const [chatStatus, setChatStatus] = useState("");
  const bucket = supabase.storage.from("professional-certificates");
  const changeTab = (next: Tab) => { setNotice(""); setTab(next); };

  const reload = async () => {
    const [membership, records, certificates] = await Promise.all([
      supabase.from("professional_memberships").select("room"),
      supabase.from("professional_training").select("id,title,provider,status").order("title"),
      bucket.list(userId, { sortBy: { column: "created_at", order: "desc" } }),
    ]);
    if (membership.error || records.error || certificates.error) {
      setAvailable(false);
      setNotice("Professional data is unavailable. If this persists, ask an administrator to apply the Supabase migration.");
      return;
    }
    setJoined(membership.data.map(row => row.room));
    setTraining(records.data as Training[]);
    setFiles(certificates.data.map(file => file.name));
    setAvailable(true);
  };
  useEffect(() => { void reload(); }, [userId]);

  useEffect(() => {
    setMessages([]);
    setChatStatus("");
    if (!room || !verified || !joined.includes(room) || tab !== "Live chat") return;
    let alive = true;
    const merge = (incoming: Message[]) => setMessages(previous => [...new Map([...previous, ...incoming].map(m => [m.id, m])).values()].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-100));
    const refresh = async () => {
      const { data, error } = await supabase.from("professional_messages").select("id,user_id,body,created_at").eq("room", room).order("created_at", { ascending: false }).limit(100);
      if (!alive) return;
      if (error) setChatStatus("Could not load messages.");
      else merge(data as Message[]);
    };
    const channel = supabase.channel(`professional:${room}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "professional_messages", filter: `room=eq.${room}` }, payload => {
      if (alive) merge([payload.new as Message]);
    }).subscribe(state => {
      if (!alive) return;
      if (state === "SUBSCRIBED") { setChatStatus("Live"); void refresh(); }
      if (state === "CHANNEL_ERROR" || state === "TIMED_OUT") setChatStatus("Live connection interrupted; retrying.");
    });
    void refresh();
    return () => { alive = false; void supabase.removeChannel(channel); };
  }, [room, verified, joined, tab]);

  const act = async (operation: () => PromiseLike<{ error: unknown }>, success: string, refresh = true) => {
    setBusy(true); setNotice("");
    try {
      const { error } = await operation();
      if (error) throw error;
      setNotice(success);
      if (refresh) await reload();
      return true;
    } catch {
      setNotice("That action couldn’t be completed. Please try again.");
      return false;
    } finally { setBusy(false); }
  };
  const saveTraining = (title: string, provider: string) => act(() => supabase.from("professional_training").insert({ title, provider, status: "Planned" }), "Training added.");
  const openRoom = (id: string) => { setRoom(id); setDraft(""); changeTab("Live chat"); };

  return <div className="mx-auto max-w-7xl space-y-5 text-slate-900">
    <header className="overflow-hidden rounded-3xl bg-teal-950 p-6 text-white sm:p-9">
      <p className="mb-3 text-sm font-semibold text-teal-100">RECENTERHUB / PROFESSIONAL NETWORK / NIGERIA</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Professional dashboard</h1>
      <p className="mt-3 max-w-xl text-sm text-teal-100 sm:text-base">Connect with peers across mental health disciplines, keep track of professional development, and access your clinical tools.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className={btn} onClick={onClinical}><Stethoscope size={17} /> Clinician Portal <ArrowUpRight size={16} /></button>
        <button className={btn} onClick={onCalculators}><Calculator size={17} /> Health calculators</button>
      </div>
    </header>
    <ProfessionalProfile userId={userId} name={name} email={email} credentials={credentials} />
    <nav aria-label="Professional network sections" className="flex flex-wrap gap-2">
      {([["Circles", Users], ["Live chat", MessageSquare], ["Training", BookOpen], ["Certifications", FileBadge]] as const).map(([label, Icon]) => <button className={tab === label ? strong : btn} aria-pressed={tab === label} onClick={() => changeTab(label)} key={label}><Icon size={17} />{label}</button>)}
    </nav>
    {!available && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><span>Memberships, training records and uploads need an active professional backend connection.</span><button className={btn} onClick={() => void reload()}>Retry connection</button></div>}
    {notice && <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">{notice}</p>}
    {tab === "Circles" && <section aria-labelledby="professional-circles">
      <h2 id="professional-circles" className="text-xl font-bold">Specialty circles</h2>
      <p className="mb-4 mt-1 text-sm text-slate-600">Join the fields you practise in or want to learn more about. Live discussions require professional verification.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{circles.map(([id, title, description], i) => <article className={card} key={id}>
        <div className="mb-4 flex items-center justify-between"><span className="rounded-xl bg-teal-50 p-3 text-teal-800"><Users size={21} /></span><span className="text-sm font-semibold text-slate-600">{joined.includes(id) ? "Joined" : `CIRCLE 0${i + 1}`}</span></div>
        <h3 className="font-bold">{title}</h3><p className="mb-4 mt-1 text-sm text-slate-600">{description}</p>
        <div className="flex flex-wrap gap-2">
          {joined.includes(id) && <button className={strong} onClick={() => openRoom(id)}>Open chat</button>}
          <button className={btn} disabled={!available || busy} onClick={() => void act(() => joined.includes(id) ? supabase.from("professional_memberships").delete().eq("room", id) : supabase.from("professional_memberships").insert({ room: id }), joined.includes(id) ? "Circle left." : "Circle joined.")}>{joined.includes(id) ? "Leave circle" : "Join circle"}</button>
        </div>
      </article>)}</div>
    </section>}
    {tab === "Live chat" && <section className={card}>
      <h2 className="text-xl font-bold">Live peer chat</h2><p className="mb-4 mt-1 text-sm text-slate-600">Discuss professional practice. Never share patient details, clinical records, or emergency requests here.</p>
      {!verified ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">Live chat is restricted to verified professionals. After an administrator verifies your account, sign in again.</p> : !joined.length ? <button className={btn} onClick={() => changeTab("Circles")}>Find a circle to join</button> : <>
        <label className="block text-sm font-semibold">Circle<select className={`${field} mt-1`} value={room} onChange={e => { setRoom(e.target.value); setDraft(""); }}><option value="">Choose a joined circle</option>{circles.filter(([id]) => joined.includes(id)).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        {room && joined.includes(room) && <>
          {chatStatus && <p className="mt-3 text-sm font-semibold text-teal-800" role="status">{chatStatus}</p>}
          <div role="log" aria-label="Circle messages" className="my-3 max-h-80 min-h-28 space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3">{messages.length ? messages.map(m => <div key={m.id} className="break-words rounded-lg bg-white p-3 text-sm"><strong>{m.user_id === userId ? "You" : `Peer ${m.user_id.slice(0, 6)}`}</strong> · <time dateTime={m.created_at}>{new Date(m.created_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })} WAT</time><p className="mt-1 whitespace-pre-wrap">{m.body}</p></div>) : <p className="text-sm">No messages to show.</p>}</div>
          <form className="flex flex-wrap gap-2" onSubmit={async e => { e.preventDefault(); if (draft.trim() && await act(() => supabase.from("professional_messages").insert({ room, body: draft.trim() }), "Message sent.", false)) setDraft(""); }}><input className={`${field} flex-1`} aria-label="Message" placeholder="Write to your circle" value={draft} onChange={e => setDraft(e.target.value)} maxLength={1000} required /><button className={strong} disabled={busy || !draft.trim()}>Send</button></form>
        </>}
      </>}
    </section>}
    {tab === "Training" && <section className="space-y-4">
      <h2 className="text-xl font-bold">Training & development</h2>
      <div className="grid gap-3 lg:grid-cols-3">{opportunities.map(o => <article className={card} key={o.title}><BookOpen className="mb-3 text-teal-800" size={21} /><h3 className="font-bold">{o.title}</h3><p className="my-2 text-sm text-slate-600">{o.provider}</p><div className="flex flex-wrap gap-2"><a href={o.url} target="_blank" rel="noreferrer" className={btn}>View resource <ArrowUpRight size={16} /></a><button className={btn} disabled={!available || busy || training.some(t => t.title === o.title)} onClick={() => void saveTraining(o.title, o.provider)}>Add to plan</button></div></article>)}</div>
      <div className={card}><h3 className="mb-3 font-bold">My training record</h3>
        <form className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async e => { e.preventDefault(); const form = e.currentTarget; const data = new FormData(form); const title = String(data.get("title")).trim(); const provider = String(data.get("provider")).trim(); if (title && provider && await saveTraining(title, provider)) form.reset(); }}><input className={field} name="title" aria-label="Training title" placeholder="Training title" required maxLength={160} /><input className={field} name="provider" aria-label="Training provider" placeholder="Provider" required maxLength={160} /><button className={strong} disabled={!available || busy}>Add training</button></form>
        {training.map(t => <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3" key={t.id}><div className="min-w-0 flex-1 break-words text-sm"><strong>{t.title}</strong><p>{t.provider}</p></div><select className={`${field} !w-auto`} aria-label={`Status for ${t.title}`} value={t.status} disabled={busy} onChange={e => { const status = e.target.value; void act(() => supabase.from("professional_training").update({ status }).eq("id", t.id), "Training status updated."); }}>{statuses.map(s => <option key={s}>{s}</option>)}</select><button className={btn} disabled={busy} onClick={() => void act(() => supabase.from("professional_training").delete().eq("id", t.id), "Training removed.")}>Remove</button></div>)}
      </div>
    </section>}
    {tab === "Certifications" && <section className={card}><h2 className="text-xl font-bold">My certifications</h2><p className="my-2 text-sm text-slate-600">Upload PDFs up to 5 MB. Files are private to your account. Uploading a certificate does not verify your professional status.</p>
      <form className="flex flex-wrap gap-2" onSubmit={async e => { e.preventDefault(); const form = e.currentTarget; const file = new FormData(form).get("certificate"); if (!(file instanceof File) || file.type !== "application/pdf" || !file.size || file.size > 5 * 1024 * 1024) { setNotice("Choose a PDF file no larger than 5 MB."); return; } const name = file.name.replace(/[^a-z0-9_.-]/gi, "_").slice(-120); if (await act(() => bucket.upload(`${userId}/${crypto.randomUUID()}_${name}`, file), "Certificate uploaded.")) form.reset(); }}>
        <input className={`${field} sm:max-w-sm`} type="file" name="certificate" accept=".pdf,application/pdf" aria-label="Certificate PDF" required /><button className={strong} disabled={!available || busy}>Upload certificate</button>
      </form>
      {files.map(file => <div key={file} className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3"><span className="min-w-0 flex-1 break-all text-sm font-semibold">{file.slice(37)}</span><button className={btn} disabled={busy} onClick={() => void act(async () => { const { data, error } = await bucket.download(`${userId}/${file}`); if (data) { const url = URL.createObjectURL(data); const link = document.createElement("a"); link.href = url; link.download = file.slice(37); link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); } return { error }; }, "Download requested.", false)}>Download</button><button className={btn} disabled={busy} onClick={() => { if (window.confirm("Remove this certificate?")) void act(() => bucket.remove([`${userId}/${file}`]), "Certificate removed."); }}>Remove</button></div>)}
    </section>}
  </div>;
}
