import Link from "next/link";
import { notFound } from "next/navigation";
import { getSongById } from "@/lib/songs";
import { SongSingClient } from "@/components/SongSingClient";

export default async function SongDetailPage({
  params,
}: {
  params: Promise<{ songId: string }>;
}) {
  const { songId } = await params;
  const song = getSongById(songId);
  if (!song) notFound();

  return (
    <div className="grid gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/songs"
            className="text-sm text-black/70 hover:underline dark:text-white/70"
          >
            ← Back to songs
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {song.title}
          </h1>
          <div className="mt-1 text-sm text-black/65 dark:text-white/65">
            {song.artist}
          </div>
        </div>
      </div>

      <SongSingClient song={song} />
    </div>
  );
}


