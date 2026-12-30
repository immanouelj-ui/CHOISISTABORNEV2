"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { RETURN_STATUSES, RETURN_STATUS_LABELS } from "@/lib/returns";

const inputClass = "w-full rounded-xl border border-line bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-charge";

export default function ReturnStatusControl({ id, status, note }: { id: string; status: string; note: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [adminNote, setAdminNote] = useState(note);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    try {
      const response = await fetch(`/api/admin/retours/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: value, adminNote }),
      });
      setFeedback(response.ok ? "Enregistré." : "Échec, réessaie.");
      if (response.ok) router.refresh();
    } catch {
      setFeedback("Échec, réessaie.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <select aria-label="Statut du retour" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass}>
        {RETURN_STATUSES.map((s) => <option key={s} value={s}>{RETURN_STATUS_LABELS[s]}</option>)}
      </select>
      <textarea aria-label="Note interne" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} maxLength={2000} rows={3} placeholder="Note interne (jamais montrée au client)" className={inputClass} />
      <div className="flex items-center gap-3">
        <button disabled={saving} className="min-h-11 rounded-xl border border-line px-4 text-sm text-paper transition hover:bg-paper/5 disabled:opacity-40">{saving ? "…" : "Enregistrer"}</button>
        <span role="status" className="text-sm text-paper/60">{feedback}</span>
      </div>
    </form>
  );
}
