"use client";

import { AuthScreen } from "@/components/AuthScreen";
import { EntryDetailModal } from "@/components/EntryDetailModal";
import { EntryFormModal } from "@/components/EntryFormModal";
import { EntryList } from "@/components/EntryList";
import { VaultHeader } from "@/components/VaultHeader";
import {
  clearKeyFromSession,
  decryptEntry,
  encryptEntry,
  restoreKeyFromSession,
} from "@/lib/crypto";
import { VaultCredentials, VaultItem } from "@/types/vault";
import { useCallback, useEffect, useState } from "react";

export default function HomePage() {
  const [initializing, setInitializing] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [encryptionKey, setEncryptionKey] = useState<CryptoKey | null>(null);

  const [entries, setEntries] = useState<VaultItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<VaultItem | null>(null);
  const [editingEntry, setEditingEntry] = useState<VaultItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const loadEntries = useCallback(async (key: CryptoKey) => {
    const res = await fetch("/api/vault");
    if (!res.ok) return;
    const { entries: rawEntries } = await res.json();

    const decrypted: VaultItem[] = [];
    for (const row of rawEntries) {
      try {
        const data = await decryptEntry(key, row.encryptedData, row.iv);
        decrypted.push({ id: row.id, ...data });
      } catch {
        // Skip unreadable entry if key mismatches
      }
    }
    setEntries(decrypted);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        const savedKey = await restoreKeyFromSession();

        if (active && sessionData.authenticated && savedKey) {
          setUserEmail(sessionData.email);
          setEncryptionKey(savedKey);
          await loadEntries(savedKey);
        }
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadEntries]);

  const handleAuthSuccess = async (email: string, key: CryptoKey) => {
    setUserEmail(email);
    setEncryptionKey(key);
    await loadEntries(key);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    clearKeyFromSession();
    setUserEmail(null);
    setEncryptionKey(null);
    setEntries([]);
    setSelectedEntry(null);
    setEditingEntry(null);
    setIsFormOpen(false);
  };

  const handleSaveEntry = async (
    data: VaultCredentials,
    editingId: string | null,
  ) => {
    if (!encryptionKey) return;
    const payload = await encryptEntry(encryptionKey, data);

    if (editingId) {
      const res = await fetch(`/api/vault/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setEntries((prev) =>
          prev.map((item) =>
            item.id === editingId ? { id: editingId, ...data } : item,
          ),
        );
      }
    } else {
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const { entry } = await res.json();
        setEntries((prev) => [{ id: entry.id, ...data }, ...prev]);
      }
    }
  };

  const handleDeleteEntry = async (id: string) => {
    const res = await fetch(`/api/vault/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEntries((prev) => prev.filter((item) => item.id !== id));
      setSelectedEntry(null);
    }
  };

  if (initializing) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Restoring session...
      </main>
    );
  }

  if (!userEmail || !encryptionKey) {
    return <AuthScreen onSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <VaultHeader email={userEmail} onLogout={handleLogout} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <EntryList
          entries={entries}
          search={search}
          onSearchChange={setSearch}
          onSelectEntry={setSelectedEntry}
          onAddClick={() => {
            setEditingEntry(null);
            setIsFormOpen(true);
          }}
        />
      </main>

      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onModify={(entry) => {
            setSelectedEntry(null);
            setEditingEntry(entry);
            setIsFormOpen(true);
          }}
          onDelete={handleDeleteEntry}
        />
      )}

      {isFormOpen && (
        <EntryFormModal
          initialEntry={editingEntry}
          onClose={() => {
            setIsFormOpen(false);
            setEditingEntry(null);
          }}
          onSave={handleSaveEntry}
        />
      )}
    </div>
  );
}
