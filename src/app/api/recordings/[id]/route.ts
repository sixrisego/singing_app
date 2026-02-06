import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RecordingMeta = {
  id: string;
  userId: string;
  songId: string;
  createdAt: string;
  filename: string;
  contentType: string;
  size: number;
};

function recordingsDir() {
  return path.join(process.cwd(), "data", "recordings");
}

async function readIndex(): Promise<RecordingMeta[]> {
  try {
    const raw = await readFile(path.join(recordingsDir(), "index.json"), "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as RecordingMeta[];
  } catch {
    return [];
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const index = await readIndex();
  const meta = index.find((r) => r.id === id);
  if (!meta) return new NextResponse("Not found", { status: 404 });

  const filePath = path.join(recordingsDir(), meta.filename);
  const buf = await readFile(filePath);

  return new Response(buf, {
    headers: {
      "Content-Type": meta.contentType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${meta.filename}"`,
      "Content-Length": String(buf.byteLength),
      "Cache-Control": "no-store",
    },
  });
}

