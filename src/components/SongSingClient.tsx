"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Song, TimedLine } from "@/lib/songs";
import { Recorder } from "./Recorder";

function findActiveLine(timed: TimedLine[], currentMs: number) {
  if (!timed.length) return -1;
  let idx = -1;
  for (let i = 0; i < timed.length; i++) {
    if (timed[i].timeMs <= currentMs) idx = i;
    else break;
  }
  return idx;
}

export function SongSingClient({ song }: { song: Song }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentMs, setCurrentMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const timed = useMemo(() => song.timedLyrics ?? [], [song.timedLyrics]);
  const activeIndex = useMemo(
    () => findActiveLine(timed, currentMs),
    [timed, currentMs],
  );

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => setCurrentMs(el.currentTime * 1000);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onPause);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onPause);
    };
  }, []);

  return (
    <div className="grid gap-6">
      <section className="rounded-2xl border border-black/10 p-6 dark:border-white/15">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-medium">Backing track</div>
          {song.backingTrackUrl ? (
            <div className="text-xs text-black/60 dark:text-white/60">
              {isPlaying ? "Playing…" : "Paused"}
            </div>
          ) : null}
        </div>
        {song.backingTrackUrl ? (
          <audio
            ref={audioRef}
            className="mt-3 w-full"
            controls
            src={song.backingTrackUrl}
          />
        ) : (
          <p className="mt-2 text-sm text-black/70 dark:text-white/70">
            No backing track URL set for this song yet.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-black/10 p-6 dark:border-white/15">
        <div className="text-sm font-medium">Lyrics</div>
        {timed.length ? (
          <div className="mt-3 space-y-1 text-sm leading-7">
            {timed.map((line, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={`${line.timeMs}-${index}`}
                  className={
                    "rounded px-2 py-1 " +
                    (isActive
                      ? "bg-foreground/10 text-foreground"
                      : "text-black/80 dark:text-white/80")
                  }
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        ) : (
          <pre className="mt-3 whitespace-pre-wrap text-sm leading-7 text-black/80 dark:text-white/80">
            {song.lyrics}
          </pre>
        )}
      </section>

      <section className="grid gap-3">
        <div className="text-sm font-medium">Record your voice</div>
        <Recorder songId={song.id} />
      </section>
    </div>
  );
}

