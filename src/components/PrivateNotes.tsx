"use client";

import { useState } from "react";

export function PrivateNotes({ passportId, initial }: { passportId: string; initial: string }) {
  const [notes, setNotes] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function save() {
    setState("saving");
    const res = await fetch(`/api/passports/${encodeURIComponent(passportId)}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    }).catch(() => null);
    setState(res?.ok ? "saved" : "error");
  }

  return (
    <div className="space-y-2">
      <textarea
        className="input min-h-[80px]"
        value={notes}
        aria-label="Private notes"
        onChange={(e) => {
          setNotes(e.target.value);
          setState("idle");
        }}
      />
      <div className="flex items-center gap-3">
        <button type="button" className="btn btn-secondary py-1.5! text-xs" onClick={save} disabled={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save notes"}
        </button>
        <span className="text-xs text-ink-3" role="status">
          {state === "saved" ? "Saved locally ✓" : state === "error" ? "Could not save" : "Stored in this workspace only — never sent to the Registry."}
        </span>
      </div>
    </div>
  );
}
