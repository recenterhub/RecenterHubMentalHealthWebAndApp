/**
 * AWS S3 Storage Service
 * Handles profile photos, clinical documents, session recordings, and FHIR exports.
 * Replaces the localStorage base64 approach with scalable cloud storage.
 */
import { isS3Configured, S3_BUCKET, S3_REGION } from "../amplifyConfig";

export interface UploadResult {
  success: boolean;
  key?: string;
  url?: string;
  error?: string;
}

export interface S3File {
  key: string;
  lastModified: Date;
  size: number;
  url?: string;
}

// S3 key prefixes per data type
const PREFIXES = {
  profilePhotos: "profile-photos/",
  clinicalNotes: "clinical-notes/",
  assessmentExports: "assessment-exports/",
  fhirBundles: "fhir-bundles/",
  sessionRecordings: "session-recordings/",
};

async function getStorage() {
  const { uploadData, downloadData, remove, list, getUrl } = await import("aws-amplify/storage");
  return { uploadData, downloadData, remove, list, getUrl };
}

export async function uploadProfilePhoto(userId: string, file: File): Promise<UploadResult> {
  if (!isS3Configured()) {
    return { success: false, error: "S3 not configured. Add VITE_AWS_S3_BUCKET to your environment variables." };
  }
  try {
    const { uploadData, getUrl } = await getStorage();
    const ext = file.name.split(".").pop() || "jpg";
    const key = `${PREFIXES.profilePhotos}${userId}/photo.${ext}`;
    await uploadData({
      key,
      data: file,
      options: {
        contentType: file.type,
        metadata: { userId, uploadedAt: new Date().toISOString() },
      },
    }).result;
    const { url } = await getUrl({ key, options: { expiresIn: 3600 * 24 } });
    return { success: true, key, url: url.toString() };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function uploadClinicalNote(clinicianId: string, patientId: string, noteId: string, content: string): Promise<UploadResult> {
  if (!isS3Configured()) return { success: false, error: "S3 not configured." };
  try {
    const { uploadData } = await getStorage();
    const key = `${PREFIXES.clinicalNotes}${clinicianId}/${patientId}/${noteId}.json`;
    const blob = new Blob([JSON.stringify({ content, clinicianId, patientId, noteId, createdAt: new Date().toISOString() })], { type: "application/json" });
    await uploadData({
      key,
      data: blob,
      options: { contentType: "application/json", accessLevel: "private" as any },
    }).result;
    return { success: true, key };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function uploadFHIRBundle(userId: string, bundle: object): Promise<UploadResult> {
  if (!isS3Configured()) return { success: false, error: "S3 not configured." };
  try {
    const { uploadData, getUrl } = await getStorage();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `${PREFIXES.fhirBundles}${userId}/bundle-${timestamp}.json`;
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/fhir+json" });
    await uploadData({ key, data: blob, options: { contentType: "application/fhir+json" } }).result;
    const { url } = await getUrl({ key, options: { expiresIn: 3600 } });
    return { success: true, key, url: url.toString() };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function uploadAssessmentExport(userId: string, assessmentData: object): Promise<UploadResult> {
  if (!isS3Configured()) return { success: false, error: "S3 not configured." };
  try {
    const { uploadData } = await getStorage();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `${PREFIXES.assessmentExports}${userId}/assessment-${timestamp}.json`;
    const blob = new Blob([JSON.stringify(assessmentData, null, 2)], { type: "application/json" });
    await uploadData({ key, data: blob, options: { contentType: "application/json" } }).result;
    return { success: true, key };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function listUserFiles(userId: string, prefix: keyof typeof PREFIXES): Promise<S3File[]> {
  if (!isS3Configured()) return [];
  try {
    const { list, getUrl } = await getStorage();
    const result = await list({ prefix: `${PREFIXES[prefix]}${userId}/` });
    return await Promise.all(
      (result.items || []).map(async (item) => {
        const { url } = await getUrl({ key: item.key, options: { expiresIn: 3600 } });
        return {
          key: item.key,
          lastModified: item.lastModified || new Date(),
          size: item.size || 0,
          url: url.toString(),
        };
      })
    );
  } catch {
    return [];
  }
}

export async function deleteFile(key: string): Promise<boolean> {
  if (!isS3Configured()) return false;
  try {
    const { remove } = await getStorage();
    await remove({ key });
    return true;
  } catch {
    return false;
  }
}

export function getS3PublicUrl(key: string): string {
  return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`;
}
