/**
 * Languages Ebunode's notetaker can listen for (ISO 639-1), plus "auto". Telling it the
 * language keeps names and words right; left to guess, it can mistake English for another
 * language. The backend checks the same list (MeetingNotesService::LANGUAGES).
 */
export const NOTETAKER_LANGUAGES: { code: string; name: string }[] = [
  { code: "auto", name: "Detect automatically" },
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "pt", name: "Portuguese" },
  { code: "it", name: "Italian" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "tr", name: "Turkish" },
  { code: "ru", name: "Russian" },
  { code: "uk", name: "Ukrainian" },
  { code: "ar", name: "Arabic" },
  { code: "he", name: "Hebrew" },
  { code: "hi", name: "Hindi" },
  { code: "ur", name: "Urdu" },
  { code: "bn", name: "Bengali" },
  { code: "zh", name: "Chinese" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "vi", name: "Vietnamese" },
  { code: "th", name: "Thai" },
  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay" },
  { code: "tl", name: "Filipino" },
  { code: "sv", name: "Swedish" },
  { code: "no", name: "Norwegian" },
  { code: "da", name: "Danish" },
  { code: "fi", name: "Finnish" },
  { code: "el", name: "Greek" },
  { code: "cs", name: "Czech" },
  { code: "ro", name: "Romanian" },
  { code: "hu", name: "Hungarian" },
  { code: "fa", name: "Persian" },
  { code: "sw", name: "Swahili" },
  { code: "yo", name: "Yoruba" },
  { code: "ha", name: "Hausa" },
];

export const DEFAULT_NOTETAKER_LANGUAGE = "en";

const KEY = "notetaker:language";

/** The language picked last on this browser (the server remembers it too), else English. */
export function lastNotetakerLanguage(): string {
  try {
    const saved = typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
    return saved && NOTETAKER_LANGUAGES.some((l) => l.code === saved) ? saved : DEFAULT_NOTETAKER_LANGUAGE;
  } catch {
    return DEFAULT_NOTETAKER_LANGUAGE;
  }
}

export function rememberNotetakerLanguage(code: string): void {
  try {
    window.localStorage.setItem(KEY, code);
  } catch {
    // Private mode: the server still remembers it.
  }
}
