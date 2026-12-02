export type FileKind = "image" | "doc" | "video";

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
export const DOC_TYPES: Record<string, string> = { ...IMAGE_TYPES, "application/pdf": ".pdf" };
export const VIDEO_TYPES: Record<string, string> = { "video/mp4": ".mp4", "video/webm": ".webm" };
export const TYPES_BY_KIND = { image: IMAGE_TYPES, doc: DOC_TYPES, video: VIDEO_TYPES };

export const KIND_LABEL = { image: "JPG, PNG or WebP", doc: "PDF, JPG, PNG or WebP", video: "MP4 or WebM" };
export const KIND_NOUN = { image: "Photos", doc: "Documents", video: "Videos" };
export const MAX_MB = { image: 5, doc: 10, video: 50 };

export const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export function fmtSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// Returns an error message or null if the file is fine
export function checkFile(file: File, kind: FileKind): string | null {
  if (!TYPES_BY_KIND[kind][file.type]) {
    return `${file.name}: this file type is not allowed. Please choose a ${KIND_LABEL[kind]} file.`;
  }
  if (file.size > MAX_MB[kind] * 1024 * 1024) {
    return `${file.name} is ${fmtSize(file.size)}. ${KIND_NOUN[kind]} can be up to ${MAX_MB[kind]} MB. Please choose a smaller file.`;
  }
  return null;
}
