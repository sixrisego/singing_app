import Link from "next/link";

export default function Home() {
  return (
    <div className="grid gap-8">
      <section className="rounded-2xl border border-black/10 bg-gradient-to-b from-black/[0.03] to-transparent p-8 dark:border-white/15 dark:from-white/[0.06]">
        <h1 className="text-3xl font-semibold tracking-tight">
          Sing along, record, and save.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/70 dark:text-white/70">
          Pick a song, play the backing track, read lyrics, record your voice
          from the mic, and upload the recording to your account.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/songs"
            className="inline-flex items-center justify-center rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            Browse songs
          </Link>
          <Link
            href="/recordings"
            className="inline-flex items-center justify-center rounded-full border border-black/15 px-5 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            My recordings
          </Link>
        </div>
      </section>

      <section className="grid gap-3 text-sm text-black/70 dark:text-white/70">
        <div className="rounded-xl border border-black/10 p-5 dark:border-white/15">
          <div className="font-medium text-foreground">What’s included</div>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Songs list + song detail page (lyrics + backing audio URL)</li>
            <li>Mic recording (start/stop) + playback preview</li>
            <li>Upload recording via API and show it in “My recordings”</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
