"use client";

import { useState } from "react";
import { addFollowUp, type Reflection } from "@/lib/reflection";

export function DecisionEntry({ item, refresh }: { item: Reflection; refresh: () => Promise<void> }) {
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function append() {
    if (!draft.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      await addFollowUp(item.id, draft);
      setDraft("");
      await refresh();
    } catch { setError("Couldn’t update this note. Your draft is still here to copy."); }
    finally { setSaving(false); }
  }
  return <article>
    <time dateTime={item.savedAt}>{new Date(item.savedAt).toLocaleString()}</time>
    {item.decision && <><h3>{item.decision.question}</h3>
      {item.decision.citations.length > 0 && <small>{item.decision.citations.join(" · ")}</small>}</>}
    <p>{item.text}</p>
    {item.followUps?.map((update, index) => <div className="case-update" key={index}>
      <time dateTime={update.savedAt}>{new Date(update.savedAt).toLocaleString()}</time><p>{update.text}</p>
    </div>)}
    {item.decision && <details className="follow-up"><summary>Record what happened</summary>
      <label htmlFor={"follow-" + item.id}>What did you learn? What would you do differently?</label>
      <textarea id={"follow-" + item.id} value={draft} onChange={e => setDraft(e.target.value)} disabled={saving} rows={3} />
      <button className="secondary-button" disabled={!draft.trim() || saving} onClick={append}>Save follow-up locally</button>
      {error && <p role="status">{error}</p>}
    </details>}
  </article>;
}
