import { visitorStoreKey } from "@/data/websiteChat";

/** The site the widget runs on, read inside the iframe: the parent page's origin, never a value the page passes in. */
export function hostOrigin(): string {
  if (typeof window === "undefined") return "";
  const ancestors = window.location.ancestorOrigins;
  if (ancestors && ancestors.length > 0) return ancestors[0];
  try {
    if (document.referrer) return new URL(document.referrer).origin;
  } catch {
    /* no usable referrer */
  }
  return window.location.origin;
}

export const visitorZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
};

export type SavedChat = { chatId: string; token: string };

/** An unfinished chat, so a reload or the next page picks it up. Storage can be blocked in an iframe, so every call is guarded. */
export function readSaved(key: string): SavedChat | null {
  try {
    const raw = window.localStorage.getItem(visitorStoreKey(key));
    const parsed = raw ? (JSON.parse(raw) as SavedChat) : null;
    return parsed?.chatId && parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

export function writeSaved(key: string, value: SavedChat | null) {
  try {
    if (value) window.localStorage.setItem(visitorStoreKey(key), JSON.stringify(value));
    else window.localStorage.removeItem(visitorStoreKey(key));
  } catch {
    /* storage blocked: the chat simply won't survive a reload */
  }
}

/** Tells the loader on the owner's page to resize the iframe. */
export function tellParent(open: boolean, position: "left" | "right") {
  if (typeof window !== "undefined" && window.parent !== window) {
    window.parent.postMessage({ source: "dexisphere-widget", open, position }, "*");
  }
}
