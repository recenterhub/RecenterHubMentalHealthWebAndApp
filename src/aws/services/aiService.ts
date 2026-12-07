/**
 * AWS AI/ML Services
 * Comprehend  — sentiment analysis for mood tracker & journal entries
 * Translate   — real-time translation (augments static LanguageContext strings)
 * Transcribe  — speech-to-text for clinician session notes
 */
import { isAPIConfigured, API_GATEWAY_URL, AWS_REGION } from "../amplifyConfig";

// Sentiment types returned by Comprehend
export type SentimentLabel = "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "MIXED";

export interface SentimentResult {
  sentiment: SentimentLabel;
  scores: {
    positive: number;
    negative: number;
    neutral: number;
    mixed: number;
  };
  confidence: number;
  source: "aws" | "local";
}

export interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  source: "aws" | "local";
}

export interface TranscriptionResult {
  transcript: string;
  confidence: number;
  jobId: string;
}

// Language code mapping: RecenterHub codes → AWS language codes
const LANG_MAP: Record<string, string> = {
  en: "en",
  fr: "fr",
  ar: "ar",
  pt: "pt",
  sw: "sw",
};

// Proxy endpoint pattern (Lambda function in front of AWS AI services)
function proxyUrl(path: string): string {
  return `${API_GATEWAY_URL}/ai/${path}`;
}

/**
 * Analyse sentiment of a text string using AWS Comprehend.
 * Falls back to a lightweight local heuristic when AWS is not configured.
 */
export async function analyseSentiment(text: string, language = "en"): Promise<SentimentResult> {
  if (!isAPIConfigured() || !text.trim()) {
    return localSentimentFallback(text);
  }

  try {
    const response = await fetch(proxyUrl("comprehend/sentiment"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, languageCode: LANG_MAP[language] || "en" }),
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);
    const data = await response.json();

    return {
      sentiment: data.Sentiment as SentimentLabel,
      scores: {
        positive: data.SentimentScore?.Positive ?? 0,
        negative: data.SentimentScore?.Negative ?? 0,
        neutral: data.SentimentScore?.Neutral ?? 0,
        mixed: data.SentimentScore?.Mixed ?? 0,
      },
      confidence: Math.max(
        data.SentimentScore?.Positive ?? 0,
        data.SentimentScore?.Negative ?? 0,
        data.SentimentScore?.Neutral ?? 0
      ),
      source: "aws",
    };
  } catch {
    return localSentimentFallback(text);
  }
}

/**
 * Translate text using AWS Translate.
 * Falls back to returning the original text unchanged.
 */
export async function translateText(text: string, targetLang: string, sourceLang = "auto"): Promise<TranslationResult> {
  if (!isAPIConfigured() || !text.trim()) {
    return { translatedText: text, sourceLanguage: sourceLang, targetLanguage: targetLang, source: "local" };
  }

  try {
    const response = await fetch(proxyUrl("translate"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        sourceLanguageCode: sourceLang === "auto" ? "auto" : (LANG_MAP[sourceLang] || sourceLang),
        targetLanguageCode: LANG_MAP[targetLang] || targetLang,
      }),
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);
    const data = await response.json();

    return {
      translatedText: data.TranslatedText || text,
      sourceLanguage: data.SourceLanguageCode || sourceLang,
      targetLanguage: targetLang,
      source: "aws",
    };
  } catch {
    return { translatedText: text, sourceLanguage: sourceLang, targetLanguage: targetLang, source: "local" };
  }
}

/**
 * Start a transcription job for clinician audio notes (async job pattern).
 * Audio file must already be in S3.
 */
export async function startTranscription(s3Uri: string, jobName: string, languageCode = "en-US"): Promise<{ success: boolean; jobId?: string; error?: string }> {
  if (!isAPIConfigured()) {
    return { success: false, error: "API Gateway not configured. Add VITE_AWS_API_GATEWAY_URL." };
  }

  try {
    const response = await fetch(proxyUrl("transcribe/start"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ s3Uri, jobName, languageCode }),
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);
    const data = await response.json();
    return { success: true, jobId: data.TranscriptionJob?.TranscriptionJobName };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Poll transcription job status.
 */
export async function getTranscriptionResult(jobId: string): Promise<TranscriptionResult | null> {
  if (!isAPIConfigured()) return null;

  try {
    const response = await fetch(proxyUrl(`transcribe/result/${jobId}`));
    if (!response.ok) return null;
    const data = await response.json();
    if (data.status !== "COMPLETED") return null;
    return {
      transcript: data.transcript || "",
      confidence: data.confidence || 0,
      jobId,
    };
  } catch {
    return null;
  }
}

/**
 * Local sentiment heuristic — used as fallback when AWS is not connected.
 * This is the existing logic from MoodTracker, centralised here.
 */
function localSentimentFallback(text: string): SentimentResult {
  const t = text.toLowerCase();
  const positive = ["happy", "joy", "great", "good", "excellent", "wonderful", "love", "amazing", "grateful", "peaceful", "calm", "hope", "better", "smile", "laugh", "excited", "proud", "safe", "relief", "thank"];
  const negative = ["sad", "depressed", "anxious", "worry", "fear", "terrible", "awful", "hate", "pain", "hurt", "cry", "angry", "hopeless", "tired", "exhausted", "alone", "empty", "numb", "dark", "stuck"];

  let pos = 0;
  let neg = 0;
  positive.forEach(w => { if (t.includes(w)) pos++; });
  negative.forEach(w => { if (t.includes(w)) neg++; });

  const total = pos + neg || 1;
  let sentiment: SentimentLabel = "NEUTRAL";
  if (pos > neg * 1.5) sentiment = "POSITIVE";
  else if (neg > pos * 1.5) sentiment = "NEGATIVE";
  else if (pos > 0 && neg > 0) sentiment = "MIXED";

  return {
    sentiment,
    scores: {
      positive: pos / total,
      negative: neg / total,
      neutral: sentiment === "NEUTRAL" ? 1 : 0,
      mixed: sentiment === "MIXED" ? 0.5 : 0,
    },
    confidence: Math.max(pos, neg) / total,
    source: "local",
  };
}
