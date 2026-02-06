"use client";

import { useUser } from "./UserContext";

export function UserSwitcher() {
  const { userId, setUserId } = useUser();

  const isLoading = userId === "user-loading";

  return (
    <div className="flex items-center gap-2 text-xs text-black/70 dark:text-white/70">
      <span className="hidden sm:inline">User:</span>
      <input
        className="h-7 w-32 rounded border border-black/20 bg-transparent px-2 text-xs outline-none placeholder:text-black/40 dark:border-white/25 dark:placeholder:text-white/40"
        placeholder="user id"
        value={isLoading ? "" : userId}
        onChange={(e) => setUserId(e.target.value)}
      />
    </div>
  );
}

