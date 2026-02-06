import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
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

function indexPath() {
  return path.join(recordingsDir(), "index.json");
}

async function readIndex(): Promise<RecordingMeta[]> {
  try {
    const raw = await readFile(indexPath(), "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as RecordingMeta[];
  } catch {
    return [];
  }
}

async function writeIndex(items: RecordingMeta[]) {
  await writeFile(indexPath(), JSON.stringify(items, null, 2), "utf8");
}

function pickExt(contentType: string) {
  if (contentType.includes("ogg")) return "ogg";
  if (contentType.includes("webm")) return "webm";
  if (contentType.includes("wav")) return "wav";
  if (contentType.includes("mpeg") || contentType.includes("mp3")) return "mp3";
  return "dat";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "demo-user";

  const all = await readIndex();
  const items = all
    .filter((r) => r.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((r) => ({
      ...r,
      url: `/api/recordings/${r.id}`,
    }));

  return NextResponse.json({ userId, recordings: items });
}

export async function POST(request: Request) {
  await mkdir(recordingsDir(), { recursive: true });

  const form = await request.formData();
  const songId = String(form.get("songId") || "");
  const userId = String(form.get("userId") || "demo-user");
  const audio = form.get("audio");

  if (!songId) {
    return new NextResponse("Missing songId", { status: 400 });
  }
  if (!(audio instanceof File)) {
    return new NextResponse("Missing audio file", { status: 400 });
  }

  const id = crypto.randomUUID();
  const contentType = audio.type || "application/octet-stream";
  const ext = pickExt(contentType);
  const filename = `${id}.${ext}`;
  const filePath = path.join(recordingsDir(), filename);

  const buf = Buffer.from(await audio.arrayBuffer());
  await writeFile(filePath, buf);

  const meta: RecordingMeta = {
    id,
    userId,
    songId,
    createdAt: new Date().toISOString(),
    filename,
    contentType,
    size: buf.byteLength,
  };

  const index = await readIndex();
  index.push(meta);
  await writeIndex(index);

  return NextResponse.json({
    recording: { ...meta, url: `/api/recordings/${id}` },
  });
}

