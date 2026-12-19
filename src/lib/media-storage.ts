import "server-only";

import { mkdir, readdir, readFile, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import type { MediaAsset } from "@/types/project";

export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export function isSafeFilename(name: string): boolean {
  if (!name || name !== path.basename(name)) return false;
  if (name.startsWith(".") || name.includes("..") || name.includes("/") || name.includes("\\")) {
    return false;
  }
  return /^[a-zA-Z0-9._-]+$/.test(name);
}

export function sanitizeBaseName(originalName: string): string {
  const parsed = path.parse(originalName || "image");
  const stem = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return stem || "image";
}

export async function ensureUploadsDir(): Promise<void> {
  await mkdir(UPLOADS_DIR, { recursive: true });
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  await ensureUploadsDir();
  const entries = await readdir(UPLOADS_DIR, { withFileTypes: true });
  const assets: MediaAsset[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const filename = entry.name;
    if (!isSafeFilename(filename)) continue;

    const ext = path.extname(filename).toLowerCase();
    if (!CONTENT_TYPE_BY_EXT[ext]) continue;

    const fullPath = path.join(UPLOADS_DIR, filename);
    try {
      const info = await stat(fullPath);
      let width = 0;
      let height = 0;
      try {
        const metaBuf = await readFile(fullPath);
        const meta = await sharp(metaBuf).metadata();
        width = meta.width ?? 0;
        height = meta.height ?? 0;
      } catch {
        // Leave dimensions 0 if metadata cannot be read
      }
      assets.push({
        filename,
        url: `/api/media/file/${encodeURIComponent(filename)}`,
        originalName: filename,
        width,
        height,
        sizeBytes: info.size,
        createdAt: info.mtime.toISOString(),
      });
    } catch {
      // Skip unreadable entries
    }
  }

  return assets.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveUploadedImage(
  buffer: Buffer,
  originalName: string
): Promise<MediaAsset> {
  await ensureUploadsDir();

  const { data, info } = await sharp(buffer)
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const stem = sanitizeBaseName(originalName);
  const uniqueSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const filename = `${stem}-${uniqueSuffix}.webp`;
  const targetPath = path.join(UPLOADS_DIR, filename);

  await writeFile(targetPath, data);

  return {
    filename,
    url: `/api/media/file/${encodeURIComponent(filename)}`,
    originalName,
    width: info.width,
    height: info.height,
    sizeBytes: data.length,
    createdAt: new Date().toISOString(),
  };
}

export async function deleteMediaAsset(filename: string): Promise<boolean> {
  if (!isSafeFilename(filename)) return false;
  await ensureUploadsDir();
  const targetPath = path.join(UPLOADS_DIR, filename);
  try {
    await unlink(targetPath);
    return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return false;
    throw err;
  }
}

export async function readMediaAssetBuffer(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!isSafeFilename(filename)) return null;
  await ensureUploadsDir();
  const targetPath = path.join(UPLOADS_DIR, filename);
  const ext = path.extname(filename).toLowerCase();
  const contentType = CONTENT_TYPE_BY_EXT[ext] ?? "application/octet-stream";

  try {
    const buffer = await readFile(targetPath);
    return { buffer, contentType };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return null;
    throw err;
  }
}
