import Link from "next/link";
import { songs } from "@/lib/songs";

export default function SongsPage() {
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Songs</h1>
        <p className="mt-2 text-sm text-black/70 dark:text-white/70">
          Select a song to see lyrics, play a backing track, and record your
          singing.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {songs.map((song) => (
          <Link
            key={song.id}
            href={`/songs/${song.id}`}
            className="rounded-xl border border-black/10 p-5 hover:bg-black/[0.03] dark:border-white/15 dark:hover:bg-white/[0.06]"
          >
            <div className="font-medium">{song.title}</div>
            <div className="mt-1 text-sm text-black/65 dark:text-white/65">
              {song.artist}
            </div>
            <div className="mt-3 text-xs text-black/55 dark:text-white/55">
              {song.backingTrackUrl ? "Has backing track" : "No backing track"}
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-black/10 p-5 text-sm text-black/70 dark:border-white/15 dark:text-white/70">
        Tip: Add an mp3 file in `public/audio/` and set `backingTrackUrl` in
        `src/lib/songs.ts` to something like <code>/audio/my-track.mp3</code>.
      </div>
    </div>
  );
}

