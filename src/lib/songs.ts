export type TimedLine = {
  timeMs: number;
  text: string;
};

export type Song = {
  id: string;
  title: string;
  artist: string;
  /**
   * Optional: instrumental/backing track URL (mp3/wav/ogg).
   * You can point this to a file in /public (e.g. "/audio/demo.mp3")
   * or to an allowed remote URL.
   */
  backingTrackUrl?: string;
  /**
   * Plain lyrics fallback when you don't want timing.
   */
  lyrics: string;
  /**
   * Optional karaoke-style timing (each line has a start time).
   * If present, the UI will highlight the active line while the
   * backing track plays.
   */
  timedLyrics?: TimedLine[];
};

export const songs: Song[] = [
  {
    id: "demo-1",
    title: "Demo Song 1",
    artist: "Practice Track",
    // Tip: put a real file in /public/audio/ and set backingTrackUrl to "/audio/your-file.mp3"
    backingTrackUrl: undefined,
    lyrics:
      "La la la...\n" +
      "This is demo lyrics.\n" +
      "Replace with your song lyrics.\n",
    timedLyrics: [
      { timeMs: 0, text: "La la la..." },
      { timeMs: 4000, text: "This is demo lyrics." },
      { timeMs: 8000, text: "Replace with your song lyrics." },
    ],
  },
  {
    id: "demo-2",
    title: "Demo Song 2",
    artist: "Practice Track",
    backingTrackUrl: undefined,
    lyrics:
      "Verse 1: hum hum hum...\n" +
      "Chorus: sing sing sing...\n",
  },
  {
    id: "demo-3",
    title: "Gujarati Demo",
    artist: "Practice Track",
    backingTrackUrl: undefined,
    lyrics: "આ demo lyrics છે.\nતમારા ગીતના lyrics અહીં મૂકો.\n",
  },
];

export function getSongById(songId: string): Song | undefined {
  return songs.find((s) => s.id === songId);
}

