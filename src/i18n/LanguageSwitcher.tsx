import { useEffect, useRef, useState } from "react";
import { LANGUAGES } from "./types";
import { useLanguage } from "./LanguageContext";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.value === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="no-print"
      style={{ position: "relative", display: "inline-block", textAlign: compact ? "left" : "center" }}
    >
      <button
        type="button"
        className="pill btn-sm selected"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {current.emoji} {current.label} {open ? "▴" : "▾"}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language / Тіл / Язык"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: compact ? 0 : "50%",
            transform: compact ? "none" : "translateX(-50%)",
            background: "var(--paper)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow)",
            padding: 6,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            zIndex: 50,
            minWidth: 160,
          }}
        >
          {LANGUAGES.map((l) => (
            <button
              key={l.value}
              type="button"
              role="option"
              aria-selected={lang === l.value}
              className={`pill btn-sm ${lang === l.value ? "selected" : ""}`}
              style={{ justifyContent: "flex-start", width: "100%" }}
              onClick={() => {
                setLang(l.value);
                setOpen(false);
              }}
            >
              {l.emoji} {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
