"use client";

import { useState } from "react";

export default function CopyCaseLink({ slug }: { slug: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    const url = new URL("/decisions/" + slug + "/", window.location.origin);
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("Public example link copied.");
    } catch { setStatus(url.href); }
  }
  return <div><button className="secondary-button" onClick={copy}>Copy public example link</button>
    <small className="case-caption" role="status">{status}</small></div>;
}
