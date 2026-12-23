"use client";

import "../extras.css";
import "./notebook.css";
import { useEffect, useRef, useState } from "react";
import { deleteAllReflections, listReflections, saveReflection, type Reflection } from "@/lib/reflection";

import { DecisionEntry } from "./decision-entry";

export default function ReflectPage() {
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [items, setItems] = useState<Reflection[]>([]);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewed, setReviewed] = useState<Reflection[]>([]);
  const [exportError, setExportError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const followUps = reviewed.reduce((total, note) => total + (note.followUps?.length ?? 0), 0);

  async function refresh() {
    try { setItems(await listReflections()); }
    catch { setNotice("Couldn’t read the notebook. Check your browser storage settings and reload."); }
  }
  useEffect(() => { void refresh(); }, []);

  async function save() {
    if (!consent || !text.trim() || busy) return;
    setBusy(true);
    setNotice("");
    try {
      await saveReflection(text);
      setText("");
      setStatus("Saved only in this browser.");
      await refresh();
    } catch {
      setStatus("Couldn’t save. Your draft is still here to copy.");
    } finally { setBusy(false); }
  }

  function exportNotes(notes: Reflection[]) {
    try {
      const payload = JSON.stringify({ exportedAt: new Date().toISOString(), reflections: notes }, null, 2);
      const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "indic-mind-reflections.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setExportError("Check your downloads and verify the copy before deleting.");
    } catch {
      setExportError("Export failed. Keep your notes here until you have a copy.");
    }
  }

  function confirmErase() {
    setNotice("");
    setExportError("");
    setReviewed(items);
  }

  useEffect(() => {
    if (reviewed.length) {
      dialog.current?.showModal();
      cancel.current?.focus();
    }
  }, [reviewed]);

  async function erase() {
    if (busy || !reviewed.length) return;
    setBusy(true);
    setStatus("");
    try {
      const cleared = await deleteAllReflections(reviewed);
      if (cleared) setItems([]);
      setNotice(cleared ? "Deleted the saved notes from this browser." :
        "Your notebook changed. Nothing was deleted. Review the latest notes before trying again.");
      await refresh();
    } catch {
      setNotice("Couldn’t delete the notes. Check browser storage and try again.");
    } finally {
      setBusy(false);
      dialog.current?.close();
      heading.current?.focus();
    }
  }

  return <main className="reflect-page">
    <section className="reflect-hero shell">
      <p className="eyebrow">Private notebook</p>
      <h1>Make room for<br /><em>your own voice.</em></h1>
      <p>Notes stay in this browser. They won’t follow you to another device. Clearing site data or closing a private browsing session can remove them.</p>
    </section>
    <section className="reflect-workspace shell">
      <div className="reflect-compose">
        <p className="eyebrow">A prompt to begin</p>
        <h2>What are you seeing<br />more clearly now?</h2>
        <textarea value={text} disabled={busy} onChange={event => { setText(event.target.value); setStatus(""); }}
          placeholder="A few honest lines…" aria-label="Private reflection" />
        <label className="reflect-consent">
          <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />
          <span>I understand this saves locally in this browser only.</span>
        </label>
        <button className="primary-button" onClick={save} disabled={busy || !consent || !text.trim()}>Save locally <span aria-hidden="true">↗</span></button>
        <p className="reflect-status" role="status">{status}</p>
      </div>
      <div className="reflect-records">
        <div className="reflect-records-head">
          <div>
            <p className="eyebrow">Your local notes</p>
            <h2 tabIndex={-1} ref={heading}>{items.length ? `${items.length} reflection${items.length === 1 ? "" : "s"}` : "Nothing saved yet"}</h2>
          </div>
          <div className="reflect-actions">
            <button className="secondary-button" onClick={() => exportNotes(items)} disabled={busy || !items.length}>Export JSON</button>
            <button className="secondary-button" aria-haspopup="dialog" onClick={confirmErase} disabled={busy || !items.length}>Delete all</button>
          </div>
        </div>
        <p role="status" className="reflect-status">{notice || (!reviewed.length && exportError)}</p>
        {items.length ? <div className="reflect-list">
          {items.map(item => <DecisionEntry key={item.id} item={item} refresh={refresh} />)}
        </div> : <p className="reflect-empty">Your saved notes and follow-ups will appear here.</p>}
      </div>
    </section>
    <section className="reflect-boundary shell">
      <p className="eyebrow">On a shared device</p>
      <p>Anyone using this browser profile may be able to read your notes. Avoid storing secrets. An exported file also contains your text, so keep it somewhere private.</p>
    </section>
    <dialog className="notebook-confirm" aria-labelledby="erase-title" aria-describedby="erase-summary"
      ref={dialog} onCancel={event => { if (busy) event.preventDefault(); }}
      onClose={() => { setReviewed([]); setExportError(""); }}>
      <p className="eyebrow">Private notebook</p>
      <h2 id="erase-title">Delete all saved notes?</h2>
      <p id="erase-summary">This will permanently remove <strong>{reviewed.length} {reviewed.length === 1 ? "reflection" : "reflections"} and {followUps} {followUps === 1 ? "follow-up" : "follow-ups"}</strong> from this browser. You can’t undo this. Unsaved follow-up drafts will also be lost.</p>
      <button className="notebook-export" disabled={busy} onClick={() => exportNotes(reviewed)}>Export a copy first (JSON)</button>
      <p role="status" className="reflect-status">{exportError}</p>
      <div>
        <button ref={cancel} disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button disabled={busy} onClick={erase}>{busy ? "Deleting…" : "Delete permanently"}</button>
      </div>
    </dialog>
  </main>;
}
