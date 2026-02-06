"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type UserContextValue = {
  userId: string;
  setUserId: (id: string) => void;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

const STORAGE_KEY = "singing-app:userId";

function createDefaultUserId() {
  const rand = Math.random().toString(36).slice(2, 8);
  return `user-${rand}`;
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserIdState] = useState<string>(() => {
    if (typeof window === "undefined") return "user-loading";
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim()) return stored;
    const next = createDefaultUserId();
    window.localStorage.setItem(STORAGE_KEY, next);
    return next;
  });

  const setUserId = useCallback((id: string) => {
    const trimmed = id.trim() || createDefaultUserId();
    setUserIdState(trimmed);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, trimmed);
    }
  }, []);

  const value: UserContextValue = { userId, setUserId };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within <UserProvider>");
  }
  return ctx;
}

