import path from "node:path";
import fs from "node:fs/promises";
import { UPLOAD_DIR } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = parts.join("/");
  if (!/^[a-z]+\/\d{4}-\d{2}\/[0-9a-f-]+\.webp$/.test(rel)) return new Response("Not found", { status: 404 });
  const file = path.join(UPLOAD_DIR, rel);
  try {
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
