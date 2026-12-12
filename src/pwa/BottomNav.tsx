import { useLanguage } from "../i18n/LanguageContext";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";

export type AppSection = "home" | "menu" | "pantry" | "shopping" | "profile";

const ITEMS: { value: AppSection; emoji: string }[] = [
  { value: "home", emoji: "🏠" },
  { value: "menu", emoji: "📋" },
  { value: "pantry", emoji: "✨" },
  { value: "shopping", emoji: "🛒" },
  { value: "profile", emoji: "👤" },
];

export interface BottomNavProps {
  active: AppSection;
  onChange: (section: AppSection) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  const { t } = useLanguage();

  return (
    <nav className="bottom-nav no-print">
      {ITEMS.map((item) => {
        const isActive = active === item.value;
        return (
          <button
            key={item.value}
            type="button"
            data-active={isActive}
            onClick={() => onChange(item.value)}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              padding: "10px 4px",
              background: "none",
              border: "none",
              color: isActive ? "#fff" : "var(--ink-soft)",
              fontWeight: isActive ? 700 : 500,
              fontSize: "0.7rem",
              cursor: "pointer",
              position: "relative",
            }}
          >
            {isActive && (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 2,
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)",
                  boxShadow: "var(--accent-glow)",
                  zIndex: -1,
                }}
              />
            )}
            <span style={{ fontSize: "1.25rem" }}>{item.emoji}</span>
            {t.nav[item.value]}
          </button>
        );
      })}
      <div className="sidebar-lang-switcher" style={{ display: "none" }}>
        <LanguageSwitcher compact />
      </div>
    </nav>
  );
}
