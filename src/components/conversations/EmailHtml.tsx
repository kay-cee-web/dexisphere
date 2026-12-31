"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { emailDocument } from "@/lib/conversations/emailText";

/**
 * An HTML email as it was sent, in a sandboxed frame: no scripts run (the
 * sandbox has no allow-scripts and the document's CSP forbids them), forms
 * can't submit, and links open in a new tab without a way back. The frame
 * grows to the email's height, again as its images load.
 */
export function EmailHtml({ html, title }: { html: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(240);
  const doc = useMemo(() => emailDocument(html), [html]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let observer: ResizeObserver | null = null;

    const fit = () => {
      const d = el.contentDocument;
      if (!d?.body) return;
      d.querySelectorAll("a[href]").forEach((a) => {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      });
      const measure = () => setHeight(Math.max(120, Math.ceil(d.documentElement.scrollHeight)));
      measure();
      observer?.disconnect();
      observer = new ResizeObserver(measure);
      observer.observe(d.body);
    };

    el.addEventListener("load", fit);
    fit();
    return () => {
      el.removeEventListener("load", fit);
      observer?.disconnect();
    };
  }, [doc]);

  return (
    <iframe
      ref={frame}
      title={title}
      srcDoc={doc}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      referrerPolicy="no-referrer"
      className="block w-full rounded-lg bg-paper ring-1 ring-inset ring-line"
      style={{ height }}
    />
  );
}
