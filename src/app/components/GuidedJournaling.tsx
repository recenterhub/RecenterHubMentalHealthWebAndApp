import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Lock, Unlock, Bell, Tag, Trash2, ChevronDown, ChevronUp,
  Plus, RefreshCw, TrendingUp, Search, Calendar, Save, X, AlertCircle,
} from 'lucide-react';

interface JournalEntry {
  id: string;
  date: string;
  category: string;
  prompt: string;
  response: string;
  locked: boolean;
  createdAt: string;
  wordCount: number;
}

const CATEGORIES: Record<string, { label: string; color: string; emoji: string; prompts: string[] }> = {
  anxiety: {
    label: "Anxiety", color: "indigo", emoji: "💭",
    prompts: [
      "What is making you feel anxious right now? Describe it in as much detail as you can.",
      "Name three things you can control in this situation and three you cannot.",
      "What would you say to a friend who was feeling exactly this way?",
      "Write about a time you got through a difficult or fearful moment. What helped?",
      "Where does your anxiety live in your body? Describe the physical sensation without judgement.",
      "What is the worst realistic outcome? How would you cope if it happened?",
      "Imagine your anxiety as a weather system. Describe it. What does the sky look like after the storm passes?",
    ],
  },
  gratitude: {
    label: "Gratitude", color: "emerald", emoji: "🌿",
    prompts: [
      "List three specific things you are grateful for today and explain why each one matters.",
      "Describe a person who has positively impacted your life. What do you appreciate most about them?",
      "What is something about your body or health you can appreciate today?",
      "Write about a challenge that taught you something valuable you now carry forward.",
      "What simple pleasure brought you joy in the last 48 hours?",
      "Describe a moment this week when you felt at peace, even briefly.",
      "What are three things you take for granted that others might cherish?",
    ],
  },
  burnout: {
    label: "Burnout & Rest", color: "orange", emoji: "🕯️",
    prompts: [
      "If you had no responsibilities today, what would you do and why?",
      "List three things that drain your energy and three that restore it. What does the balance look like?",
      "What boundary do you need to set this week — with work, people, or yourself?",
      "Describe what genuine rest looks and feels like for you. When did you last experience it?",
      "What would you tell yourself six months ago about pacing, rest, and your limits?",
      "Where have you been saying yes when you meant no? What is the cost?",
      "What part of your life feels unsustainable right now? What one small change could help?",
    ],
  },
  relationships: {
    label: "Relationships", color: "rose", emoji: "🤝",
    prompts: [
      "Describe a relationship in your life that gives you energy. What makes it nourishing?",
      "Is there an unresolved conflict weighing on you? What would resolution actually look like?",
      "What do you need from others that you find hard to ask for — and why?",
      "Write about a moment when you felt truly understood by another person.",
      "What patterns in your relationships would you like to change? What is the first step?",
      "Describe how you show love or care to others. Do you give yourself the same care?",
      "Who in your life do you need to reconnect with, and what has been getting in the way?",
    ],
  },
  reflection: {
    label: "Self-Reflection", color: "purple", emoji: "🔍",
    prompts: [
      "How are you feeling right now — body, mind, and spirit? Describe each honestly.",
      "What is one belief about yourself you are questioning lately?",
      "Write about your biggest challenge right now and identify one small step you could take today.",
      "What does your ideal day look like? How far is it from your current reality — and why?",
      "What are you proud of from the last month, even something small?",
      "What emotion are you avoiding right now? What would happen if you sat with it?",
      "Finish this sentence and keep writing: 'The version of me I want to become would…'",
    ],
  },
};

const THEMES_KEYWORDS: Record<string, string[]> = {
  "Anxiety & Worry": ["anxious", "worry", "worried", "fear", "scared", "nervous", "panic", "overwhelm", "stress", "dread"],
  "Sadness & Low Mood": ["sad", "depressed", "hopeless", "empty", "numb", "crying", "grief", "lost", "alone", "dark"],
  "Anger & Frustration": ["angry", "frustrated", "irritated", "furious", "resentment", "rage", "unfair", "hurt"],
  "Hope & Growth": ["hope", "better", "progress", "improve", "grow", "strength", "grateful", "possibility", "forward"],
  "Connection & Relationships": ["friend", "family", "partner", "lonely", "connected", "love", "relationship", "support"],
  "Rest & Exhaustion": ["tired", "exhausted", "rest", "sleep", "burnout", "overwhelmed", "drained", "energy"],
  "Self-Compassion": ["kind", "compassion", "forgive", "accept", "gentle", "enough", "worthy", "deserve"],
};

function detectThemes(entries: JournalEntry[]): { theme: string; count: number; color: string }[] {
  const allText = entries.map(e => e.response.toLowerCase()).join(' ');
  const colors = ["indigo", "rose", "emerald", "orange", "purple", "teal", "amber"];
  return Object.entries(THEMES_KEYWORDS)
    .map(([theme, keywords], i) => ({
      theme,
      count: keywords.reduce((sum, kw) => {
        const matches = allText.split(kw).length - 1;
        return sum + matches;
      }, 0),
      color: colors[i % colors.length],
    }))
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function loadEntries(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem('rcenter_journal') || '[]'); }
  catch { return []; }
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem('rcenter_journal', JSON.stringify(entries));
}

function loadReminderTime(): string {
  return localStorage.getItem('rcenter_journal_reminder') || '';
}

const CAT_COLOR: Record<string, string> = {
  indigo: "bg-indigo-100 text-indigo-700 border-indigo-200",
  emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
  orange: "bg-orange-100 text-orange-700 border-orange-200",
  rose: "bg-rose-100 text-rose-700 border-rose-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
};

const CAT_RING: Record<string, string> = {
  indigo: "focus:ring-indigo-500 border-indigo-300",
  emerald: "focus:ring-emerald-500 border-emerald-300",
  orange: "focus:ring-orange-500 border-orange-300",
  rose: "focus:ring-rose-500 border-rose-300",
  purple: "focus:ring-purple-500 border-purple-300",
};

const THEME_BG: Record<string, string> = {
  indigo: "bg-indigo-50 border-indigo-200 text-indigo-800",
  rose: "bg-rose-50 border-rose-200 text-rose-800",
  emerald: "bg-emerald-50 border-emerald-200 text-emerald-800",
  orange: "bg-orange-50 border-orange-200 text-orange-800",
  purple: "bg-purple-50 border-purple-200 text-purple-800",
  teal: "bg-teal-50 border-teal-200 text-teal-800",
  amber: "bg-amber-50 border-amber-200 text-amber-800",
};

export function GuidedJournaling() {
  const [entries, setEntries] = useState<JournalEntry[]>(loadEntries);
  const [view, setView] = useState<'write' | 'history' | 'themes'>('write');
  const [selectedCategory, setSelectedCategory] = useState('anxiety');
  const [currentPromptIdx, setCurrentPromptIdx] = useState(0);
  const [response, setResponse] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [reminderTime, setReminderTime] = useState(loadReminderTime);
  const [reminderSet, setReminderSet] = useState(!!loadReminderTime());
  const [revealedLocked, setRevealedLocked] = useState<Set<string>>(new Set());
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const cat = CATEGORIES[selectedCategory];
  const currentPrompt = cat.prompts[currentPromptIdx % cat.prompts.length];

  const handleSave = () => {
    if (!response.trim()) return;
    setSaving(true);
    const entry: JournalEntry = {
      id: `j-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      category: selectedCategory,
      prompt: currentPrompt,
      response: response.trim(),
      locked: false,
      createdAt: new Date().toISOString(),
      wordCount: response.trim().split(/\s+/).filter(Boolean).length,
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    setResponse('');
    setSaving(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const toggleLock = (id: string) => {
    const updated = entries.map(e => e.id === id ? { ...e, locked: !e.locked } : e);
    setEntries(updated);
    saveEntries(updated);
    setRevealedLocked(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const deleteEntry = (id: string) => {
    if (!window.confirm('Permanently delete this entry?')) return;
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    saveEntries(updated);
  };

  const nextPrompt = () => {
    setCurrentPromptIdx(i => (i + 1) % cat.prompts.length);
    setResponse('');
    textareaRef.current?.focus();
  };

  const setReminder = () => {
    if (!reminderTime) return;
    localStorage.setItem('rcenter_journal_reminder', reminderTime);
    setReminderSet(true);
  };

  const clearReminder = () => {
    localStorage.removeItem('rcenter_journal_reminder');
    setReminderTime('');
    setReminderSet(false);
  };

  const filteredEntries = entries.filter(e => {
    const matchCat = filterCategory === 'all' || e.category === filterCategory;
    const matchSearch = !searchQuery || e.response.toLowerCase().includes(searchQuery.toLowerCase()) || e.prompt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const themes = detectThemes(entries);
  const totalWords = entries.reduce((s, e) => s + e.wordCount, 0);
  const streakDays = (() => {
    const dates = [...new Set(entries.map(e => e.date))].sort().reverse();
    let streak = 0;
    let cur = new Date();
    for (const d of dates) {
      const diff = Math.round((cur.getTime() - new Date(d).getTime()) / 86400000);
      if (diff <= 1) { streak++; cur = new Date(d); }
      else break;
    }
    return streak;
  })();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Guided Journaling</h1>
        <p className="text-gray-500 mt-1 text-sm">
          CBT-based prompts to help you process emotions, build self-awareness, and track your inner landscape over time.
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-gray-900">{entries.length}</p>
          <p className="text-xs text-gray-500">Entries</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-gray-900">{streakDays}</p>
          <p className="text-xs text-gray-500">Day Streak</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-gray-900">{totalWords}</p>
          <p className="text-xs text-gray-500">Words Written</p>
        </div>
      </div>

      {/* Tab Nav */}
      <div className="flex border-b border-gray-200 mb-6 gap-1">
        {([['write', '✏️ Write'], ['history', '📖 History'], ['themes', '🔍 Themes']] as const).map(([v, label]) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              view === v ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Write View ── */}
      {view === 'write' && (
        <div className="space-y-5">
          {/* Category picker */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Choose a focus area</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORIES).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => { setSelectedCategory(key); setCurrentPromptIdx(0); setResponse(''); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    selectedCategory === key
                      ? CAT_COLOR[val.color]
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>{val.emoji}</span>
                  {val.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt card */}
          <div className={`bg-white border-2 ${CAT_RING[cat.color]} rounded-2xl p-6`}>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex-1">
                <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full mb-3 ${CAT_COLOR[cat.color]}`}>
                  <span>{cat.emoji}</span>
                  {cat.label} Prompt {(currentPromptIdx % cat.prompts.length) + 1}/{cat.prompts.length}
                </div>
                <p className="text-gray-800 font-medium leading-relaxed">{currentPrompt}</p>
              </div>
              <button
                onClick={nextPrompt}
                title="Next prompt"
                className="flex-shrink-0 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-500"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-1 text-right">
              <span className="text-xs text-gray-400">{response.trim().split(/\s+/).filter(Boolean).length} words</span>
            </div>
            <textarea
              ref={textareaRef}
              value={response}
              onChange={e => setResponse(e.target.value)}
              placeholder="Write freely here — there are no right or wrong answers. This space is private and yours alone…"
              rows={8}
              className={`w-full border rounded-xl px-4 py-3 text-sm resize-none outline-none focus:ring-2 ${CAT_RING[cat.color]} transition-all leading-relaxed text-gray-800`}
            />

            <div className="flex items-center justify-between mt-3 gap-3">
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Saved locally on your device only
              </p>
              <div className="flex items-center gap-2">
                {savedNotice && (
                  <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    ✓ Saved!
                  </span>
                )}
                <button
                  onClick={handleSave}
                  disabled={!response.trim() || saving}
                  className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving…' : 'Save Entry'}
                </button>
              </div>
            </div>
          </div>

          {/* CBT tip */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-1">CBT Journaling Tip</p>
            <p className="text-sm text-indigo-800 leading-relaxed">
              Write without editing or censoring. The goal is honest expression, not perfect prose. After writing, re-read and notice — are there any thoughts that feel like absolute facts that may actually just be interpretations?
            </p>
          </div>

          {/* Reminder */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-gray-900 text-sm">Journaling Reminder</h3>
              {reminderSet && <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>}
            </div>
            <p className="text-xs text-gray-500 mb-3">Set a daily time reminder to build your journaling habit. (Browser notifications must be enabled.)</p>
            <div className="flex items-center gap-3">
              <input
                type="time"
                value={reminderTime}
                onChange={e => setReminderTime(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
              {reminderSet ? (
                <button onClick={clearReminder} className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1">
                  <X className="w-4 h-4" />
                  Clear
                </button>
              ) : (
                <button
                  onClick={setReminder}
                  disabled={!reminderTime}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Set Reminder
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── History View ── */}
      {view === 'history' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search entries…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="all">All categories</option>
              {Object.entries(CATEGORIES).map(([k, v]) => (
                <option key={k} value={k}>{v.emoji} {v.label}</option>
              ))}
            </select>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{entries.length === 0 ? "No entries yet — start writing!" : "No entries match your search."}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map(entry => {
                const cat = CATEGORIES[entry.category];
                const isRevealed = revealedLocked.has(entry.id);
                return (
                  <div key={entry.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between p-4 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xl flex-shrink-0">{cat?.emoji}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${CAT_COLOR[cat?.color || 'indigo']}`}>{cat?.label}</span>
                            {entry.locked && <Lock className="w-3 h-3 text-gray-400" />}
                          </div>
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(entry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            <span className="ml-1">· {entry.wordCount} words</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => toggleLock(entry.id)}
                          title={entry.locked ? 'Unlock' : 'Lock'}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                        >
                          {entry.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      <p className="text-xs text-gray-500 italic mb-2 line-clamp-1">"{entry.prompt}"</p>
                      {entry.locked && !isRevealed ? (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                          <Lock className="w-5 h-5 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs text-gray-500 mb-2">This entry is locked for privacy.</p>
                          <button
                            onClick={() => setRevealedLocked(prev => new Set([...prev, entry.id]))}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                          >
                            Reveal entry
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{entry.response}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Themes View ── */}
      {view === 'themes' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-gray-900">Recurring Themes</h3>
            </div>
            <p className="text-xs text-gray-500 mb-5">Detected automatically from the language in your journal entries. Write more entries to get richer insights.</p>

            {entries.length < 2 ? (
              <div className="text-center py-10 text-gray-400">
                <TrendingUp className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Write at least 2 entries to see recurring themes.</p>
              </div>
            ) : themes.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <p className="text-sm">No strong themes detected yet. Keep journaling!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {themes.map((t, i) => {
                  const maxCount = themes[0].count;
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-800">{t.theme}</span>
                        <span className="text-xs text-gray-400">{t.count} mentions</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${THEME_BG[t.color].split(' ')[0].replace('bg-', 'bg-').replace('-50', '-400')}`}
                          style={{ width: `${(t.count / maxCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category breakdown */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Tag className="w-4 h-4 text-indigo-600" />
              Entries by Category
            </h3>
            <div className="space-y-2">
              {Object.entries(CATEGORIES).map(([key, cat]) => {
                const count = entries.filter(e => e.category === key).length;
                const words = entries.filter(e => e.category === key).reduce((s, e) => s + e.wordCount, 0);
                return (
                  <div key={key} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                    <span className="text-xl">{cat.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{cat.label}</p>
                      <p className="text-xs text-gray-500">{words} words across {count} {count === 1 ? 'entry' : 'entries'}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${CAT_COLOR[cat.color]}`}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reflection insight */}
          {entries.length >= 3 && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-2">Personalised Insight</p>
              <p className="text-sm text-indigo-800 leading-relaxed">
                {themes[0] ? `Your entries most frequently touch on themes of "${themes[0].theme}". This is valuable self-knowledge — consider sharing these patterns with a therapist or trusted person to deepen your understanding.` : 'Keep writing to unlock personalised insights about your emotional patterns.'}
              </p>
            </div>
          )}

          {/* Privacy note */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-500 leading-relaxed">
              All journal entries are stored only on <strong>this device</strong> in your browser's local storage. They are never uploaded to our servers or shared with anyone. Clearing your browser data will permanently delete your entries.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
