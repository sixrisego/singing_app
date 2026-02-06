"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { USE_EXTERNAL_BACKEND, EXTERNAL_API_BASE_URL, EXTERNAL_FIELD_NAMES } from "@/lib/config";
import { useUser } from "./UserContext";

function formatMs(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function pickSupportedMimeType() {
  // In very old browsers MediaRecorder may not exist.
  // If it does exist, we try a few common audio container types.
  if (typeof MediaRecorder === "undefined") return "";

  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return "";
}

export function Recorder(props: { songId: string }) {
  const { songId } = props;
  const { userId } = useUser();

  const [permissionState, setPermissionState] = useState<
    "unknown" | "granted" | "denied"
  >("unknown");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTsRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const mimeType = useMemo(() => pickSupportedMimeType(), []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (streamRef.current) {
        for (const t of streamRef.current.getTracks()) t.stop();
      }
      streamRef.current = null;
      recorderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ensureMic() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermissionState("granted");
      streamRef.current = stream;
      return stream;
    } catch (e) {
      setPermissionState("denied");
      setError(
        e instanceof Error ? e.message : "Mic permission denied/failed."
      );
      throw e;
    }
  }

  async function start() {
    setStatus("");
    setError("");
    setAudioBlob(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);

    const stream = streamRef.current ?? (await ensureMic());

    const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorderRef.current = rec;
    chunksRef.current = [];

    rec.ondataavailable = (evt) => {
      if (evt.data && evt.data.size > 0) chunksRef.current.push(evt.data);
    };

    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: rec.mimeType || "audio/webm",
      });
      setAudioBlob(blob);
      setAudioUrl(URL.createObjectURL(blob));
      chunksRef.current = [];
    };

    rec.onerror = () => {
      setError("Recorder error occurred.");
    };

    startTsRef.current = Date.now();
    setElapsedMs(0);
    setIsRecording(true);
    rec.start();

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setElapsedMs(Date.now() - startTsRef.current);
    }, 250);
  }

  function stop() {
    setStatus("");
    setError("");
    const rec = recorderRef.current;
    if (!rec) return;
    if (rec.state !== "inactive") rec.stop();
    setIsRecording(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  async function upload() {
    if (!audioBlob) return;
    setError("");
    setStatus("Uploading…");
    try {
      const ext =
        audioBlob.type.includes("ogg") ? "ogg" : audioBlob.type.includes("webm")
          ? "webm"
          : "dat";
      const file = new File([audioBlob], `recording-${songId}.${ext}`, {
        type: audioBlob.type || "audio/webm",
      });

      const fd = new FormData();
      fd.set("songId", songId);
      fd.set("userId", userId);
      fd.set("audio", file);

      let res: Response;
      if (USE_EXTERNAL_BACKEND && typeof EXTERNAL_API_BASE_URL === "string" && EXTERNAL_API_BASE_URL.length > 0) {
        const base = EXTERNAL_API_BASE_URL.replace(/\/$/, "");
        const externalForm = new FormData();
        externalForm.set(EXTERNAL_FIELD_NAMES.songId, songId);
        externalForm.set(EXTERNAL_FIELD_NAMES.userId, userId);
        externalForm.set(EXTERNAL_FIELD_NAMES.file, file);

        res = await fetch(`${base}/recordings`, {
          method: "POST",
          body: externalForm,
        });
      } else {
        res = await fetch("/api/recordings", { method: "POST", body: fd });
      }
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Upload failed (${res.status})`);
      }
      setStatus("Saved to account.");
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
  }

  return (
    <div className="rounded-2xl border border-black/10 p-6 dark:border-white/15">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-black/70 dark:text-white/70">
          Status:{" "}
          <span className="font-medium text-foreground">
            {isRecording ? "Recording" : audioBlob ? "Ready" : "Idle"}
          </span>
        </div>
        <div className="text-sm tabular-nums text-black/70 dark:text-white/70">
          {isRecording ? `Time: ${formatMs(elapsedMs)}` : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {!isRecording ? (
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-60"
            onClick={() => void start()}
          >
            Start recording
          </button>
        ) : (
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white hover:opacity-90"
            onClick={stop}
          >
            Stop
          </button>
        )}

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-black/15 px-5 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
          onClick={() => void ensureMic()}
          disabled={permissionState === "granted"}
        >
          Enable mic
        </button>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-black/15 px-5 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
          onClick={() => void upload()}
          disabled={!audioBlob || isRecording}
        >
          Save to account
        </button>
      </div>

      {audioUrl ? (
        <div className="mt-5 grid gap-3">
          <div className="text-sm font-medium">Preview</div>
          <audio className="w-full" controls src={audioUrl} />
          <a
            className="w-fit text-sm text-black/70 underline underline-offset-4 hover:text-black dark:text-white/70 dark:hover:text-white"
            href={audioUrl}
            download={`recording-${songId}.webm`}
          >
            Download recording
          </a>
        </div>
      ) : null}

      {status ? (
        <div className="mt-4 text-sm text-black/70 dark:text-white/70">
          {status}
        </div>
      ) : null}
      {error ? (
        <div className="mt-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="mt-4 text-xs text-black/55 dark:text-white/55">
        Note: Audio format depends on browser support ({mimeType || "default"}).
      </div>
    </div>
  );
}

