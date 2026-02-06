import { RecordingsClient } from "@/components/RecordingsClient";

export default function RecordingsPage() {
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My recordings</h1>
        <p className="mt-2 text-sm text-black/70 dark:text-white/70">
          Saved recordings for the selected user id (top-right).
        </p>
      </div>

      <RecordingsClient />
    </div>
  );
}


