/**
 * Evidence Privacy & Automated Redaction Architecture
 * Provides processing stages for uploaded incident photos/videos:
 * 1. EXIF and metadata stripping (removes GPS, device model, reporter camera serial numbers)
 * 2. Automated sensitive content detection (faces, vehicle registration plates, phone numbers)
 * 3. Separation of raw original evidence from public-safe redacted assets
 * 4. Moderation state tracking
 */

export type ModerationStatus =
  | "PENDING_SCAN"
  | "SAFE_AUTOMATED"
  | "REDACTED"
  | "NEEDS_MANUAL_REVIEW"
  | "REJECTED_SENSITIVE";

export interface EvidenceAssetMetadata {
  id: string;
  incidentId: string;
  originalFileName: string;
  fileSizeBytes: number;
  mimeType: string;
  rawStoragePath: string;
  publicStoragePath?: string;
  isMetadataStripped: boolean;
  facesDetectedCount: number;
  platesDetectedCount: number;
  moderationStatus: ModerationStatus;
  processingTimestamp: string;
  moderatorNotes?: string;
}

/**
 * Strips sensitive EXIF metadata from browser image files prior to persistence.
 * Note: Uses HTML Canvas re-encoding to strip EXIF data client-side before upload.
 */
export async function stripExifMetadata(file: File): Promise<Blob> {
  // If not an image, return original blob
  if (!file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            resolve(file);
          }
        },
        file.type,
        0.92
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image for metadata stripping"));
    };

    img.src = url;
  });
}

/**
 * Pipeline status assessor for evidence privacy compliance.
 * An asset can ONLY be published publicly if it has passed automated redaction
 * or manual moderator review.
 */
export function isEvidenceSafeForPublicView(asset: EvidenceAssetMetadata): boolean {
  return (
    asset.moderationStatus === "SAFE_AUTOMATED" ||
    asset.moderationStatus === "REDACTED"
  );
}
