import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { UserProvider } from "@/components/UserContext";
import { UserSwitcher } from "@/components/UserSwitcher";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Singing App",
  description: "Sing along, record from mic, and save to your account.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-dvh bg-background text-foreground antialiased`}
      >
        <UserProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4">
            <header className="sticky top-0 z-10 border-b border-black/10 bg-background/80 py-4 backdrop-blur dark:border-white/15">
              <div className="flex items-center justify-between gap-4">
                <Link href="/" className="font-semibold tracking-tight">
                  Singing App
                </Link>
                <div className="flex items-center gap-4 text-sm">
                  <nav className="flex items-center gap-3">
                    <Link
                      className="rounded-md px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10"
                      href="/songs"
                    >
                      Songs
                    </Link>
                    <Link
                      className="rounded-md px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10"
                      href="/recordings"
                    >
                      Recordings
                    </Link>
                  </nav>
                  <UserSwitcher />
                </div>
              </div>
            </header>

            <main className="flex-1 py-8">{children}</main>

            <footer className="border-t border-black/10 py-6 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
              Demo app: songs/lyrics are placeholders.
            </footer>
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
