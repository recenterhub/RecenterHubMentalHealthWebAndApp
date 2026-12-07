import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import {
  Smile, Meh, Frown, TrendingUp, TrendingDown, Minus,
  Bell, BellOff, Save, AlertTriangle, BarChart2, BookOpen,
  CheckCircle, Clock, ChevronDown, ChevronUp,
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import {
  analyzeSentiment, computeTrend, computeRollingAverage, moodScoreToLabel, RiskLevel,
} from '../utils/sentimentAnalysis';
import {
  requestNotificationPermission, scheduleReminders, canNotify,
  DEFAULT_REMINDER_CONFIG, ReminderConfig,
} from '../utils/notifications';
import { CrisisModal } from './CrisisModal';

interface MoodTrackerProps {
  session: any;
  onNavigate?: (view: string) => void;
}

interface MoodEntry {
  id: string;
  moodScore: number;       // 1-5
  notes: string;
  riskLevel: RiskLevel;
  sentimentScore: number;
  date: string;            // ISO date string
  createdAt: string;
}

const MOOD_OPTIONS = [
  { score: 1, emoji: '😞', label: 'Very Low', color: 'bg-rose-100 border-rose-400 text-rose-700' },
  { score: 2, emoji: '😔', label: 'Low',      color: 'bg-orange-100 border-orange-400 text-orange-700' },
  { score: 3, emoji: '😐', label: 'Okay',     color: 'bg-yellow-100 border-yellow-400 text-yellow-700' },
  { score: 4, emoji: '😊', label: 'Good',     color: 'bg-emerald-100 border-emerald-400 text-emerald-700' },
  { score: 5, emoji: '😄', label: 'Excellent', color: 'bg-blue-100 border-blue-400 text-blue-700' },
];

const MOOD_COLORS: Record<number, string> = {
  1: '#f43f5e', 2: '#f97316', 3: '#eab308', 4: '#10b981', 5: '#3b82f6',
};

function formatChartDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    safe:     'bg-emerald-100 text-emerald-700',
    low:      'bg-yellow-100 text-yellow-700',
    medium:   'bg-orange-100 text-orange-700',
    high:     'bg-red-100 text-red-700',
    critical: 'bg-red-600 text-white',
  };
  if (level === 'safe') return null;
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles[level]}`}>
      {level.charAt(0).toUpperCase() + level.slice(1)} risk
    </span>
  );
}

export function MoodTracker({ session, onNavigate }: MoodTrackerProps) {
  const [moodScore, setMoodScore] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedToday, setSavedToday] = useState(false);
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showCrisis, setShowCrisis] = useState(false);
  const [currentSentiment, setCurrentSentiment] = useState(analyzeSentiment(''));
  const [showNotifSettings, setShowNotifSettings] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );
  const [reminderConfig, setReminderConfig] = useState<ReminderConfig>(() => {
    try {
      const saved = localStorage.getItem('reminderConfig');
      return saved ? JSON.parse(saved) : DEFAULT_REMINDER_CONFIG;
    } catch { return DEFAULT_REMINDER_CONFIG; }
  });

  // Load mood history
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/mood-history`,
      { headers: { Authorization: `Bearer ${session.access_token}` }, signal: controller.signal }
    )
      .then(r => r.ok ? r.json() : { entries: [] })
      .then(data => {
        const list: MoodEntry[] = data.entries || [];
        setEntries(list);
        const today = new Date().toISOString().slice(0, 10);
        if (list.some(e => e.date === today)) setSavedToday(true);
      })
      .catch(err => { if (err.name !== 'AbortError') console.error(err); })
      .finally(() => setLoadingHistory(false));
    return () => controller.abort();
  }, [session.access_token]);

  // Analyse journal text as user types
  const handleNotesChange = useCallback((text: string) => {
    setNotes(text);
    const result = analyzeSentiment(text);
    setCurrentSentiment(result);
    if (result.riskLevel === 'critical' || result.riskLevel === 'high') {
      setShowCrisis(true);
    }
  }, []);

  const saveEntry = async (score: number, noteText: string) => {
    if (saving) return;
    setSaving(true);
    const sentiment = analyzeSentiment(noteText);
    if (sentiment.riskLevel === 'critical' || sentiment.riskLevel === 'high') {
      setShowCrisis(true);
    }
    const entry = {
      moodScore: score,
      notes: noteText,
      riskLevel: sentiment.riskLevel,
      sentimentScore: sentiment.score,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    const tempId = `temp-${Date.now()}`;
    const tempEntry: MoodEntry = { ...entry, id: tempId };
    setEntries(prev => [tempEntry, ...prev]);
    setSavedToday(true);
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/mood-entry`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify(entry),
        }
      );
    } catch (err) {
      console.error('Error saving mood entry:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleMoodSelect = async (score: number) => {
    setMoodScore(score);
    await saveEntry(score, '');
  };

  const handleSave = async () => {
    if (!moodScore) return;
    await saveEntry(moodScore, notes);
    setMoodScore(null);
    setNotes('');
    setCurrentSentiment(analyzeSentiment(''));
  };

  const handleNotesKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && notes.trim()) {
      e.preventDefault();
      saveEntry(moodScore || 3, notes);
      setNotes('');
      setCurrentSentiment(analyzeSentiment(''));
    }
  };

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') scheduleReminders(reminderConfig);
  };

  const saveReminderConfig = (cfg: ReminderConfig) => {
    setReminderConfig(cfg);
    localStorage.setItem('reminderConfig', JSON.stringify(cfg));
    if (canNotify()) scheduleReminders(cfg);
  };

  // Analytics
  const trend = computeTrend(entries);
  const rollingAvg = computeRollingAverage(entries);
  const chartData = [...entries].reverse().slice(-30).map(e => ({
    date: formatChartDate(e.date),
    mood: e.moodScore,
    sentiment: parseFloat(((e.sentimentScore + 1) * 2.5).toFixed(2)),
  }));

  const dayPatterns = (() => {
    const days: Record<string, number[]> = {};
    entries.forEach(e => {
      const day = new Date(e.date).toLocaleDateString('en', { weekday: 'short' });
      if (!days[day]) days[day] = [];
      days[day].push(e.moodScore);
    });
    return Object.entries(days).map(([day, scores]) => ({
      day,
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
    })).sort((a, b) => b.avg - a.avg);
  })();

  const insights = (() => {
    const tips: string[] = [];
    if (trend === 'declining' && entries.length >= 3) {
      tips.push("Your mood has been trending downward recently. Consider reaching out to a professional.");
    }
    if (dayPatterns.length > 0) {
      tips.push(`Your best days tend to be ${dayPatterns[0]?.day}s. Your most challenging are ${dayPatterns[dayPatterns.length - 1]?.day}s.`);
    }
    if (rollingAvg < 3 && entries.length >= 3) {
      tips.push("Your 7-day average mood is below neutral. Small daily habits — sleep, movement, connection — can help.");
    }
    if (rollingAvg >= 4) {
      tips.push("You've been doing well this week. Keep up the positive habits you've built.");
    }
    if (entries.filter(e => e.riskLevel !== 'safe').length > 2) {
      tips.push("We've noticed some high-stress entries recently. Our professionals are here to help.");
    }
    return tips;
  })();

  const TrendIcon = trend === 'improving' ? TrendingUp : trend === 'declining' ? TrendingDown : Minus;
  const trendColor = trend === 'improving' ? 'text-emerald-600' : trend === 'declining' ? 'text-rose-600' : 'text-gray-500';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {showCrisis && (
        <CrisisModal
          onClose={() => setShowCrisis(false)}
          onTalkToProfessional={onNavigate ? () => { setShowCrisis(false); onNavigate('contacts-professionals'); } : undefined}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mood Tracker</h1>
          <p className="text-gray-600 mt-1">Track, journal, and understand your emotional patterns</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 text-sm font-medium ${trendColor}`}>
            <TrendIcon className="w-4 h-4" />
            {trend.charAt(0).toUpperCase() + trend.slice(1)}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">7-day avg</p>
            <p className="text-lg font-bold text-gray-900">{rollingAvg.toFixed(1)}/5</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Log entry */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Today's Entry
              </h2>
              {savedToday && (
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Logged
                </span>
              )}
            </div>

            {/* Mood picker */}
            <p className="text-sm text-gray-600 mb-1">How are you feeling?</p>
            <p className="text-xs text-gray-400 mb-3">Tap an emoji to log it instantly</p>
            <div className="grid grid-cols-5 gap-1.5 mb-4">
              {MOOD_OPTIONS.map(opt => (
                <button
                  key={opt.score}
                  onClick={() => handleMoodSelect(opt.score)}
                  disabled={saving}
                  className={`flex flex-col items-center gap-1 py-2 rounded-lg border-2 transition-all ${
                    moodScore === opt.score
                      ? opt.color + ' border-current scale-105 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-xs font-medium leading-tight">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Journal */}
            <div className="mb-2">
              <label className="block text-sm text-gray-600 mb-1.5">
                Journal (optional)
              </label>
              <textarea
                value={notes}
                onChange={e => handleNotesChange(e.target.value)}
                onKeyDown={handleNotesKeyDown}
                placeholder="How's your day going? Press Enter to save your note…"
                rows={4}
                className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2.5 resize-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Live sentiment feedback */}
            {notes.length > 10 && (
              <div className={`flex items-center justify-between text-xs px-3 py-2 rounded-lg mb-3 ${
                currentSentiment.riskLevel === 'safe' ? 'bg-emerald-50 text-emerald-700' :
                currentSentiment.riskLevel === 'low'  ? 'bg-yellow-50 text-yellow-700' :
                'bg-red-50 text-red-700'
              }`}>
                <span>Sentiment detected</span>
                <div className="flex items-center gap-2">
                  <RiskBadge level={currentSentiment.riskLevel} />
                  {currentSentiment.riskLevel !== 'safe' && (
                    <button
                      onClick={() => setShowCrisis(true)}
                      className="underline font-medium"
                    >
                      Get help
                    </button>
                  )}
                </div>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={!moodScore || saving}
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : notes.trim() ? 'Save with Note' : 'Save Entry'}
            </button>
          </div>

          {/* Notification settings */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => setShowNotifSettings(v => !v)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                {canNotify() ? <Bell className="w-4 h-4 text-emerald-600" /> : <BellOff className="w-4 h-4 text-gray-400" />}
                <span className="font-semibold text-gray-900 text-sm">Reminders</span>
                {canNotify() && <span className="text-xs text-emerald-600 font-medium">Active</span>}
              </div>
              {showNotifSettings ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>

            {showNotifSettings && (
              <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
                {notifPermission !== 'granted' ? (
                  <div className="pt-4">
                    <p className="text-sm text-gray-600 mb-3">
                      Enable notifications to receive gentle reminders for journaling, medication, and daily check-ins.
                    </p>
                    <button
                      onClick={handleEnableNotifications}
                      className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Enable Notifications
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 space-y-4">
                    {[
                      { key: 'dailyCheckin' as const, timeKey: 'checkinTime' as const, label: 'Daily Check-in', icon: '🌅' },
                      { key: 'journaling' as const, timeKey: 'journalingTime' as const, label: 'Evening Journal', icon: '📝' },
                      { key: 'medication' as const, timeKey: 'medicationTime' as const, label: 'Medication Reminder', icon: '💊' },
                    ].map(({ key, timeKey, label, icon }) => (
                      <div key={key} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span>{icon}</span>
                          <label className="text-sm text-gray-700">{label}</label>
                        </div>
                        <div className="flex items-center gap-2">
                          {reminderConfig[key] && (
                            <input
                              type="time"
                              value={reminderConfig[timeKey]}
                              onChange={e => saveReminderConfig({ ...reminderConfig, [timeKey]: e.target.value })}
                              className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          )}
                          <button
                            onClick={() => saveReminderConfig({ ...reminderConfig, [key]: !reminderConfig[key] })}
                            className={`relative w-10 h-5 rounded-full transition-colors ${reminderConfig[key] ? 'bg-emerald-500' : 'bg-gray-300'}`}
                          >
                            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${reminderConfig[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Chart + Insights */}
        <div className="lg:col-span-2 space-y-4">
          {/* Mood chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-emerald-600" />
              <h2 className="font-semibold text-gray-900">Mood Over Time</h2>
              <span className="text-xs text-gray-500 ml-auto">Last 30 days</span>
            </div>
            {loadingHistory ? (
              <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading history…</div>
            ) : entries.length < 2 ? (
              <div className="h-48 flex flex-col items-center justify-center text-gray-400 gap-2">
                <Smile className="w-10 h-10 opacity-30" />
                <p className="text-sm">Log at least 2 entries to see your trend</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      name === 'mood' ? `${val} — ${moodScoreToLabel(val)}` : val.toFixed(2),
                      name === 'mood' ? 'Mood' : 'Sentiment',
                    ]}
                  />
                  <ReferenceLine y={3} stroke="#d1d5db" strokeDasharray="4 4" />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#10b981' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sentiment"
                    stroke="#8b5cf6"
                    strokeWidth={1.5}
                    strokeDasharray="4 2"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-emerald-500 inline-block" />Mood score</span>
              <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-purple-400 inline-block border-t-2 border-dashed border-purple-400" />Sentiment</span>
            </div>
          </div>

          {/* Predictive insights */}
          {insights.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <h2 className="font-semibold text-gray-900">Predictive Insights</h2>
              </div>
              <ul className="space-y-2">
                {insights.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs flex-shrink-0 font-bold">
                      {i + 1}
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recent entries */}
          {entries.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-gray-500" />
                <h2 className="font-semibold text-gray-900">Recent Entries</h2>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {entries.slice(0, 10).map(entry => {
                  const opt = MOOD_OPTIONS.find(o => o.score === entry.moodScore);
                  return (
                    <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <span className="text-2xl flex-shrink-0">{opt?.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-gray-900">{opt?.label}</span>
                          <RiskBadge level={entry.riskLevel} />
                          <span className="text-xs text-gray-400 ml-auto flex-shrink-0">
                            {new Date(entry.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-xs text-gray-600 truncate">{entry.notes}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Crisis banner */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-900">In distress right now?</p>
              <p className="text-sm text-rose-700 mt-0.5">
                If you are experiencing a mental health crisis, our team is here.{' '}
                <button
                  onClick={() => setShowCrisis(true)}
                  className="underline font-semibold hover:text-rose-900"
                >
                  View crisis resources
                </button>{' '}
                or{' '}
                {onNavigate && (
                  <button
                    onClick={() => onNavigate('contacts-professionals')}
                    className="underline font-semibold hover:text-rose-900"
                  >
                    talk to a professional now.
                  </button>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
