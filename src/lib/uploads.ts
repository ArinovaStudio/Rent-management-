import { createHash, randomBytes } from "crypto";
import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";
import { DOC_TYPES, TYPES_BY_KIND, MIME_BY_EXT, checkFile, type FileKind } from "./file-rules";

export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export const SENSITIVE_ROOT = path.join(process.cwd(), "private-uploads");

export { MIME_BY_EXT, checkFile };
export type { FileKind };

export async function saveFile(file: File, folder: string, kind: FileKind) {
  const ext = TYPES_BY_KIND[kind][file.type];
  const rel = `${folder}/${randomBytes(12).toString("hex")}${ext}`;
  const abs = path.join(UPLOAD_ROOT, rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, Buffer.from(await file.arrayBuffer()));
  return rel;
}

export async function removeFile(rel: string) {
  await unlink(path.join(UPLOAD_ROOT, rel)).catch(() => {});
}

// ---- Sensitive (KYC) files ----

// file.type is whatever the browser claims, so for KYC files we also check the real bytes.
function sniffExt(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf.subarray(0, 4).toString("latin1") === "%PDF") return ".pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return ".webp";
  return null;
}

export type StoredSensitiveFile = { path: string; mimeType: string; sizeBytes: number; sha256: string };

// Validates the file's real content, then stores it under SENSITIVE_ROOT/<folder>/.
// Returns an error message or the stored file's details.
export async function saveSensitiveFile(
  file: File,
  folder: string
): Promise<{ error: string } | StoredSensitiveFile> {
  const bad = checkFile(file, "doc");
  if (bad) return { error: bad };
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniffExt(buf);
  if (!ext || DOC_TYPES[file.type] !== ext) {
    return { error: `${file.name}: the file content doesn't match a PDF, JPG, PNG or WebP.` };
  }
  const rel = `${folder}/${randomBytes(16).toString("hex")}${ext}`;
  const abs = path.join(SENSITIVE_ROOT, rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, buf, { mode: 0o600 });
  return { path: rel, mimeType: MIME_BY_EXT[ext], sizeBytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex") };
}

export async function removeSensitiveFile(rel: string) {
  await unlink(path.join(SENSITIVE_ROOT, rel)).catch(() => {});
}

// Reads a sensitive file back. All reads go through here
export async function readSensitiveFile(rel: string): Promise<Buffer | null> {
  const abs = path.resolve(SENSITIVE_ROOT, rel);
  if (!abs.startsWith(SENSITIVE_ROOT + path.sep)) return null;
  return readFile(abs).catch(() => null);
}
