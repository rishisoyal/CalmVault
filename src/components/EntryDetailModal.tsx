"use client";

import { useState } from "react";
import { X, Eye, EyeOff, Copy, Check, Pencil, Trash2 } from "lucide-react";
import { VaultItem } from "@/types/vault";

interface EntryDetailModalProps {
  entry: VaultItem;
  onClose: () => void;
  onModify: (entry: VaultItem) => void;
  onDelete: (id: string) => void;
}

export function EntryDetailModal({ entry, onClose, onModify, onDelete }: EntryDetailModalProps) {
  const [revealPassword, setRevealPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<"username" | "password" | null>(null);

  const copyValue = (text: string, field: "username" | "password") => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">{entry.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Saved Credentials</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="overflow-hidden">
              <span className="text-xs text-slate-500 block">Username / Email</span>
              <span className="text-sm text-slate-200 truncate block">{entry.username}</span>
            </div>
            <button
              onClick={() => copyValue(entry.username, "username")}
              className="p-2 text-slate-400 hover:text-teal-400 transition"
            >
              {copiedField === "username" ? (
                <Check className="w-4 h-4 text-teal-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="overflow-hidden">
              <span className="text-xs text-slate-500 block">Password</span>
              <span className="text-sm font-mono text-slate-200 truncate block">
                {revealPassword
                  ? entry.password
                  : "*".repeat(Math.min(entry.password.length || 8, 16))}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setRevealPassword((prev) => !prev)}
                className="p-2 text-slate-400 hover:text-teal-400 transition"
              >
                {revealPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => copyValue(entry.password, "password")}
                className="p-2 text-slate-400 hover:text-teal-400 transition"
              >
                {copiedField === "password" ? (
                  <Check className="w-4 h-4 text-teal-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => onModify(entry)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium transition"
          >
            <Pencil className="w-4 h-4" />
            Modify
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-sm font-medium transition"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
