import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { app } from "./config";

export const storage = getStorage(app);

export const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadProgressCallback {
  (progressPercent: number): void;
}

export function validateEvidenceFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.type}. Please upload JPG, PNG, WEBP images or MP4, WEBM videos.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please choose a smaller file.`,
    };
  }

  return { valid: true };
}

/**
 * Uploads an evidence file to Firebase Storage with progress tracking.
 */
export async function uploadEvidenceFile(
  file: File,
  incidentId: string = "draft",
  onProgress?: UploadProgressCallback
): Promise<string> {
  const validation = validateEvidenceFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || "File validation failed");
  }

  try {
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const storagePath = `evidence/${incidentId}/${Date.now()}_${sanitizedName}`;
    const fileRef = ref(storage, storagePath);

    const uploadTask = uploadBytesResumable(fileRef, file, {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
      },
    });

    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          if (onProgress) {
            onProgress(Math.round(progress));
          }
        },
        (error) => {
          console.error("Storage upload error:", error);
          reject(new Error(`Failed to upload file to storage: ${error.message}`));
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadUrl);
          } catch (urlError) {
            reject(urlError);
          }
        }
      );
    });
  } catch (err: unknown) {
    console.error("Error initiating upload:", err);
    throw err;
  }
}
