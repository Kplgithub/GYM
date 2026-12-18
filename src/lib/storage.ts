import "server-only";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import sharp from "sharp";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

/**
 * Validates, resizes and converts an uploaded image to WebP (fast pages),
 * then stores it on S3 (if S3_BUCKET is set) or on local disk.
 * Returns the public URL.
 */
export async function saveImage(file: File, folder: "trainers" | "gyms", maxWidth = 1400): Promise<string> {
  if (!file || file.size === 0) throw new Error("No file");
  if (file.size > MAX_BYTES) throw new Error("Image must be under 8 MB");
  if (file.type && !ALLOWED.includes(file.type)) throw new Error("Only JPG, PNG, WebP or HEIC images are allowed");

  const input = Buffer.from(await file.arrayBuffer());
  const output = await sharp(input)
    .rotate()
    .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  const name = `${folder}/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.webp`;

  if (process.env.S3_BUCKET) {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const s3 = new S3Client({
      region: process.env.S3_REGION || "ap-south-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: !!process.env.S3_ENDPOINT,
    });
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: name,
        Body: output,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    const base = process.env.S3_PUBLIC_URL || `https://${process.env.S3_BUCKET}.s3.${process.env.S3_REGION || "ap-south-1"}.amazonaws.com`;
    return `${base.replace(/\/$/, "")}/${name}`;
  }

  const dest = path.join(UPLOAD_DIR, name);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, output);
  return `/uploads/${name}`;
}
