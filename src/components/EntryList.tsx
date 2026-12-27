"use client";

import { Plus, Search, Lock } from "lucide-react";
import { VaultItem } from "@/types/vault";

interface EntryListProps {
  entries: VaultItem[];
  search: string;
  onSearchChange: (value: string) => void;
  onSelectEntry: (entry: VaultItem) => void;
  onAddClick: () => void;
}

export function EntryList({
  entries,
  search,
  onSearchChange,
  onSelectEntry,
  onAddClick,
}: EntryListProps) {
  const filtered = entries.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.username.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <section>
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search entries..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-teal-500/60"
          />
        </div>

        <button
          onClick={onAddClick}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" />
          Add Entry
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
          <Lock className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">
            {entries.length === 0
              ? 'No entries yet. Click "Add Entry" to save your first password.'
              : "No matching entries found."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onSelectEntry(entry)}
              className="w-full text-left p-4 rounded-xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <h3 className="font-medium text-slate-100">{entry.title}</h3>
                <p className="text-xs text-slate-400">{entry.username}</p>
              </div>
              <div className="font-mono text-sm tracking-widest text-slate-500">
                {"*".repeat(Math.min(entry.password.length || 8, 12))}
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
