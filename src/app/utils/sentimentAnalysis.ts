export type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical';

export interface SentimentResult {
  score: number; // -1 (most negative) to 1 (most positive)
  riskLevel: RiskLevel;
  flaggedKeywords: string[];
}

const CRITICAL_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'want to die', 'take my life',
  'self harm', 'self-harm', 'cutting myself', 'hurt myself', 'no reason to live',
  'better off dead', 'wish i was dead', "don't want to be alive", 'dont want to be alive',
  'ending it all', 'goodbye forever', 'final goodbye', 'overdose', 'hanging myself',
  'jump off', 'slit my wrists',
];

const HIGH_RISK_KEYWORDS = [
  'hopeless', 'worthless', 'no point', "can't go on", 'cannot go on',
  'give up on life', 'nobody cares', 'all alone', 'nothing matters', 'empty inside',
  'losing my mind', 'falling apart', 'complete failure', 'no way out',
  'unbearable pain', 'life is pointless',
];

const MEDIUM_RISK_KEYWORDS = [
  'depressed', 'severe anxiety', 'panic attack', 'breakdown', 'suicidal thoughts',
  'self destructive', 'harming', 'reckless', 'stop existing', 'disappear forever',
];

const NEGATIVE_KEYWORDS = [
  'sad', 'anxious', 'scared', 'overwhelmed', 'exhausted', 'crying',
  'angry', 'frustrated', 'lonely', 'isolated', 'stressed', 'worried',
  'miserable', 'unhappy', 'tired', 'hopeless feeling', 'down',
];

const POSITIVE_KEYWORDS = [
  'happy', 'great', 'wonderful', 'grateful', 'hopeful', 'better', 'improving',
  'good', 'calm', 'peaceful', 'excited', 'motivated', 'progress', 'proud',
  'loved', 'supported', 'optimistic', 'thankful', 'joyful', 'content',
];

export function analyzeSentiment(text: string): SentimentResult {
  if (!text.trim()) return { score: 0, riskLevel: 'safe', flaggedKeywords: [] };

  const lower = text.toLowerCase();

  for (const kw of CRITICAL_KEYWORDS) {
    if (lower.includes(kw)) {
      return { score: -1, riskLevel: 'critical', flaggedKeywords: [kw] };
    }
  }

  const highMatches = HIGH_RISK_KEYWORDS.filter(kw => lower.includes(kw));
  if (highMatches.length >= 2 || (highMatches.length >= 1 && lower.length > 50)) {
    return { score: -0.85, riskLevel: 'high', flaggedKeywords: highMatches };
  }

  const mediumMatches = MEDIUM_RISK_KEYWORDS.filter(kw => lower.includes(kw));
  if (mediumMatches.length > 0) {
    return { score: -0.6, riskLevel: 'medium', flaggedKeywords: mediumMatches };
  }

  const negMatches = NEGATIVE_KEYWORDS.filter(kw => lower.includes(kw));
  const posMatches = POSITIVE_KEYWORDS.filter(kw => lower.includes(kw));
  const total = negMatches.length + posMatches.length;
  const score = total > 0 ? (posMatches.length - negMatches.length) / total : 0;

  const riskLevel: RiskLevel =
    highMatches.length > 0 ? 'medium' :
    negMatches.length > posMatches.length + 1 ? 'low' :
    'safe';

  return { score, riskLevel, flaggedKeywords: negMatches.slice(0, 3) };
}

export function moodScoreToLabel(score: number): string {
  if (score >= 5) return 'Excellent';
  if (score >= 4) return 'Good';
  if (score >= 3) return 'Okay';
  if (score >= 2) return 'Low';
  return 'Very Low';
}

export function computeTrend(entries: { moodScore: number }[]): 'improving' | 'declining' | 'stable' {
  if (entries.length < 3) return 'stable';
  const recent = entries.slice(-5).map(e => e.moodScore);
  const first = recent.slice(0, Math.floor(recent.length / 2));
  const last = recent.slice(Math.floor(recent.length / 2));
  const firstAvg = first.reduce((a, b) => a + b, 0) / first.length;
  const lastAvg = last.reduce((a, b) => a + b, 0) / last.length;
  if (lastAvg - firstAvg > 0.4) return 'improving';
  if (firstAvg - lastAvg > 0.4) return 'declining';
  return 'stable';
}

export function computeRollingAverage(entries: { moodScore: number; date: string }[], days = 7) {
  return entries.slice(-days).reduce((sum, e) => sum + e.moodScore, 0) /
    Math.min(entries.length, days) || 0;
}
