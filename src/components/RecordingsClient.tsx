"use client";

import { useEffect, useState } from "react";
import { USE_EXTERNAL_BACKEND, EXTERNAL_API_BASE_URL } from "@/lib/config";
import { useUser } from "./UserContext";

type RecordingItem = {
  id: string;
  userId: string;
  songId: string;
  createdAt: string;
  filename: string;
  contentType: string;
  size: number;
  url: string;
};

export function RecordingsClient() {
  const { userId } = useUser();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState<RecordingItem[]>([]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      if (USE_EXTERNAL_BACKEND && typeof EXTERNAL_API_BASE_URL === "string" && EXTERNAL_API_BASE_URL.length > 0) {
        const base = EXTERNAL_API_BASE_URL.replace(/\/$/, "");
        // Example: adjust to your own backend contract.
        const res = await fetch(
          `${base}/recordings?userId=${encodeURIComponent(userId)}`,
          { cache: "no-store" },
        );
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { recordings: RecordingItem[] };
        setItems(data.recordings || []);
      } else {
        const res = await fetch(
          `/api/recordings?userId=${encodeURIComponent(userId)}`,
          {
            cache: "no-store",
          },
        );
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { recordings: RecordingItem[] };
        setItems(data.recordings || []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load recordings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-black/70 dark:text-white/70">
          User: <span className="font-medium text-foreground">{userId}</span>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
          onClick={() => void load()}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-black/70 dark:text-white/70">Loading…</div>
      ) : null}
      {error ? (
        <div className="text-sm text-red-700 dark:text-red-300">{error}</div>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <div className="rounded-xl border border-black/10 p-5 text-sm text-black/70 dark:border-white/15 dark:text-white/70">
          No recordings yet. Go to Songs → pick a song → record → “Save to
          account”.
        </div>
      ) : null}

      <div className="grid gap-3">
        {items.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-black/10 p-5 dark:border-white/15"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-medium">Recording</div>
                <div className="mt-1 text-xs text-black/60 dark:text-white/60">
                  Song: {r.songId} • {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              <a
                className="text-sm text-black/70 underline underline-offset-4 hover:text-black dark:text-white/70 dark:hover:text-white"
                href={r.url}
                download={r.filename}
              >
                Download
              </a>
            </div>
            <audio className="mt-3 w-full" controls src={r.url} />
          </div>
        ))}
      </div>
    </div>
  );
}

