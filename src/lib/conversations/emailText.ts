/** A plain-text email as text and links, with long tracking links shortened to where they go. */
export type TextPart = { text: string } | { url: string; label: string };

const URL_RE = /\bhttps?:\/\/[^\s<>()"']+[^\s<>()"'.,;:!?]/gi;

/** What a link reads as: short ones in full, long ones as their site and a short path. */
export function linkLabel(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (url.length <= 48) return url.replace(/^https?:\/\//, "");
    const path = u.pathname.split("/").filter(Boolean)[0];
    return path && path.length <= 18 ? `${host}/${path}/…` : `${host}/…`;
  } catch {
    return url.length > 48 ? `${url.slice(0, 45)}…` : url;
  }
}

export function textParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_RE)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at) });
    parts.push({ url: match[0], label: linkLabel(match[0]) });
    last = at + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** Plain text tidied for reading: no runs of blank lines or trailing spaces. */
export const tidyText = (text: string) => text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

/**
 * The document an HTML email is shown in. It runs no scripts (CSP and the
 * frame's sandbox), loads only images, styles and fonts, and opens links in
 * a new tab. Senders design for white, so it keeps a light canvas in both themes.
 */
export function emailDocument(html: string): string {
  const csp = "default-src 'none'; img-src https: http: data: cid:; style-src 'unsafe-inline' https:; font-src https: data:";
  const base =
    "html{color-scheme:light}html,body{margin:0;background:Canvas;color:CanvasText}" +
    "body{padding:20px 22px;font:14px/1.6 ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;overflow-wrap:anywhere}" +
    "img{max-width:100%;height:auto}table{max-width:100%}pre{white-space:pre-wrap}a{color:LinkText}";
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><base target="_blank"><style>${base}</style></head><body>${html}</body></html>`;
}
