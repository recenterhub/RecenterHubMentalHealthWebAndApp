/**
 * AWS Data Services
 * DynamoDB (via API Gateway / Lambda proxy) for assessment data,
 * mood logs, journal entries, and consent records.
 * CloudFront CDN helpers for asset delivery.
 */
import { isAPIConfigured, API_GATEWAY_URL, CLOUDFRONT_DOMAIN } from "../amplifyConfig";

type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

async function apiRequest<T>(path: string, method: HTTPMethod = "GET", body?: object): Promise<T | null> {
  if (!isAPIConfigured()) return null;
  try {
    const res = await fetch(`${API_GATEWAY_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    console.warn(`AWS API error [${method} ${path}]:`, err);
    return null;
  }
}

// ─── Assessment ──────────────────────────────────────────────────────────────

export interface AssessmentRecord {
  userId: string;
  timestamp: string;
  phq9Score: number;
  gad7Score: number;
  pcl5Score: number;
  auditScore: number;
  phq9Answers: number[];
  gad7Answers: number[];
  pcl5Answers: number[];
  auditAnswers: number[];
  personalInfo: { firstName: string; age: string; gender: string; maritalStatus: string };
}

export async function saveAssessment(record: AssessmentRecord): Promise<boolean> {
  const result = await apiRequest<{ success: boolean }>("/assessments", "POST", record);
  return result?.success ?? false;
}

export async function getAssessmentHistory(userId: string): Promise<AssessmentRecord[]> {
  return (await apiRequest<AssessmentRecord[]>(`/assessments/${userId}`)) ?? [];
}

// ─── Mood Entries ─────────────────────────────────────────────────────────────

export interface CloudMoodEntry {
  userId: string;
  entryId: string;
  timestamp: string;
  score: number;
  notes: string;
  sentiment: string;
  sentimentScore: number;
}

export async function saveMoodEntry(entry: Omit<CloudMoodEntry, "entryId">): Promise<string | null> {
  const result = await apiRequest<{ entryId: string }>("/mood-entries", "POST", entry);
  return result?.entryId ?? null;
}

export async function getMoodHistory(userId: string, days = 30): Promise<CloudMoodEntry[]> {
  return (await apiRequest<CloudMoodEntry[]>(`/mood-entries/${userId}?days=${days}`)) ?? [];
}

// ─── Journal Entries ──────────────────────────────────────────────────────────

export interface CloudJournalEntry {
  userId: string;
  entryId: string;
  createdAt: string;
  category: string;
  prompt: string;
  response: string;
  wordCount: number;
  locked: boolean;
}

export async function saveJournalEntry(entry: Omit<CloudJournalEntry, "entryId">): Promise<string | null> {
  const result = await apiRequest<{ entryId: string }>("/journal-entries", "POST", entry);
  return result?.entryId ?? null;
}

export async function getJournalEntries(userId: string): Promise<CloudJournalEntry[]> {
  return (await apiRequest<CloudJournalEntry[]>(`/journal-entries/${userId}`)) ?? [];
}

// ─── Consent Records ──────────────────────────────────────────────────────────

export interface ConsentRecord {
  userId: string;
  consentType: string;
  version: string;
  action: "granted" | "withdrawn";
  timestamp: string;
  ipAddress?: string;
}

export async function saveConsent(record: ConsentRecord): Promise<boolean> {
  const result = await apiRequest<{ success: boolean }>("/consents", "POST", record);
  return result?.success ?? false;
}

export async function getConsentAudit(userId: string): Promise<ConsentRecord[]> {
  return (await apiRequest<ConsentRecord[]>(`/consents/${userId}`)) ?? [];
}

// ─── Professional Applications ────────────────────────────────────────────────

export interface ProfessionalApplication {
  applicantId: string;
  name: string;
  email: string;
  specialization: string;
  country: string;
  licenseNumber: string;
  issuingBody: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export async function getProfessionalApplications(): Promise<ProfessionalApplication[]> {
  return (await apiRequest<ProfessionalApplication[]>("/admin/applications")) ?? [];
}

export async function updateApplicationStatus(applicantId: string, status: "approved" | "rejected"): Promise<boolean> {
  const result = await apiRequest<{ success: boolean }>(`/admin/applications/${applicantId}`, "PATCH", { status });
  return result?.success ?? false;
}

// ─── CloudFront CDN ───────────────────────────────────────────────────────────

export function cdnUrl(s3Key: string): string {
  if (!CLOUDFRONT_DOMAIN) return s3Key;
  return `https://${CLOUDFRONT_DOMAIN}/${s3Key}`;
}
