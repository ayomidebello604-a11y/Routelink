import { LogOut, UserRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

export function PageHeader() {
  const { user, logout } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Brand />
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user ? (
            <div className="relative">
              <button type="button" className="flex items-center gap-2 rounded-full border border-white/10 bg-panel py-1.5 pl-1.5 pr-3 text-sm" onClick={() => setShowProfile((open) => !open)}>
                <span className="grid size-8 place-items-center rounded-full bg-orange/15 text-orange"><UserRound size={17} /></span>
                <span className="hidden max-w-32 truncate sm:block">{user.fullname}</span>
              </button>
              {showProfile && (
                <div className="absolute right-0 top-12 w-64 rounded-2xl border border-white/10 bg-panel p-4 shadow-2xl">
                  <p className="font-semibold">{user.fullname}</p>
                  <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
                  <button type="button" className="mt-4 flex w-full items-center gap-2 border-t border-white/10 pt-3 text-sm text-red-300" onClick={logout}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : <Link to="/" className="button-secondary text-sm">Sign in</Link>}
        </div>
      </div>
    </header>
  );
}
