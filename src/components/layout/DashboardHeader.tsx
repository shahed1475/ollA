"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut, Sparkles, UserCog } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function DashboardHeader() {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const userLabel =
    session?.user?.name ?? session?.user?.email ?? "Account";

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [menuOpen]);

  return (
    <header className="border-b border-white/10 bg-deep-space/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-neon-cyan" />
          <span className="text-2xl font-bold font-serif tracking-wide bg-gradient-to-r from-neon-cyan via-ember-glow to-cyber-violet bg-clip-text text-transparent">
            PromptOS Video
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-400">
            Credits: <span className="text-white font-semibold">100</span>
          </div>
          <Link
            href="/projects"
            className="text-sm text-gray-300 hover:text-white transition-colors"
          >
            Projects
          </Link>
          <Link
            href="/settings"
            className="text-sm text-gray-300 hover:text-white transition-colors"
          >
            Settings
          </Link>
          {status === "authenticated" ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-200 hover:border-white/20 hover:text-white transition-colors"
              >
                <span className="max-w-[140px] truncate">{userLabel}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-3 w-52 rounded-2xl border border-white/10 bg-deep-space/95 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                  <div className="px-4 py-3 text-xs uppercase tracking-[0.25em] text-gray-500">
                    Account
                  </div>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-gray-200 hover:bg-white/5 hover:text-white transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserCog className="w-4 h-4 text-neon-cyan" />
                    Settings
                  </Link>
                  <Link
                    href="/projects"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-gray-200 hover:bg-white/5 hover:text-white transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Sparkles className="w-4 h-4 text-ember-glow" />
                    Projects
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm text-gray-200 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-gray-300" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
