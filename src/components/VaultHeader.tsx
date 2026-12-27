"use client";

import { ShieldCheck, LogOut } from "lucide-react";

interface VaultHeaderProps {
  email: string;
  onLogout: () => void;
}

export function VaultHeader({ email, onLogout }: VaultHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-slate-950/85 backdrop-blur border-b border-slate-800/80">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-teal-400" />
          <span className="font-semibold text-lg tracking-tight">CalmVault</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400 hidden sm:inline">{email}</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-rose-400 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
