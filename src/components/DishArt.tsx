import type { DishCategory } from "../data/types";

/**
 * Stand-in "hero art" for a dish until real photography is wired in.
 *
 * No food photos exist in this project (160 home-cooked recipes, no licensed
 * photo library, and the AI image-generation connector is unavailable this
 * session) — rather than fake photorealism with mismatched stock images or
 * fall back to an emoji button, every dish gets a systematic gradient +
 * line-art icon keyed by its category (never random, see ART_BY_CATEGORY).
 *
 * Swap-in path: pass `imageUrl` once real photos exist and this renders an
 * <img> instead — no caller needs to change.
 */

export type ArtPalette = "green" | "yellow" | "peach" | "purple" | "dark";

const ART_BY_CATEGORY: Record<DishCategory, { palette: ArtPalette; icon: IconName }> = {
  "каша": { palette: "yellow", icon: "bowl" },
  "суп": { palette: "peach", icon: "bowl" },
  "второе": { palette: "dark", icon: "plate" },
  "гарнир": { palette: "green", icon: "plate" },
  "салат": { palette: "green", icon: "salad" },
  "выпечка": { palette: "yellow", icon: "bread" },
  "напиток": { palette: "peach", icon: "cup" },
  "закуска": { palette: "purple", icon: "snack" },
  "десерт": { palette: "purple", icon: "dessert" },
};

const GRADIENTS: Record<ArtPalette, string> = {
  green: "linear-gradient(135deg, #c9f6b7 0%, #8fd989 100%)",
  yellow: "linear-gradient(135deg, #ffe17d 0%, #ffbf5c 100%)",
  peach: "linear-gradient(135deg, #ffd0a3 0%, #ff9d6e 100%)",
  purple: "linear-gradient(135deg, #d9c8ff 0%, #a88cf0 100%)",
  dark: "linear-gradient(135deg, #8757f5 0%, #3c2a78 100%)",
};

const ICON_STROKE: Record<ArtPalette, string> = {
  green: "#1c3312",
  yellow: "#3a2e05",
  peach: "#40250b",
  purple: "#241b40",
  dark: "#ffffff",
};

type IconName = "bowl" | "plate" | "salad" | "bread" | "cup" | "snack" | "dessert";

function CategoryIcon({ name, stroke }: { name: IconName; stroke: string }) {
  const common = {
    fill: "none",
    stroke,
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "bowl":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <path d="M8 22h32a16 14 0 0 1-32 0Z" />
          <path d="M18 22c0-5 2.5-9 6-9s6 4 6 9" />
        </svg>
      );
    case "plate":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <circle cx="24" cy="24" r="16" />
          <circle cx="24" cy="24" r="9" />
        </svg>
      );
    case "salad":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <path d="M6 24a18 12 0 0 0 36 0Z" />
          <path d="M24 24V9M17 13l3 6M31 13l-3 6" />
        </svg>
      );
    case "bread":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <path d="M8 26c0-9 7-16 16-16s16 7 16 16v6a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2Z" />
          <path d="M18 20v8M24 18v10M30 20v8" />
        </svg>
      );
    case "cup":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <path d="M12 10h18v16a9 9 0 0 1-9 9h0a9 9 0 0 1-9-9Z" />
          <path d="M30 14h4a5 5 0 0 1 0 10h-3" />
        </svg>
      );
    case "snack":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <rect x="10" y="14" width="28" height="20" rx="4" />
          <path d="M16 22h16M16 28h10" />
        </svg>
      );
    case "dessert":
      return (
        <svg viewBox="0 0 48 48" width="42%" {...common}>
          <path d="M14 22h20l-2.5 14a3 3 0 0 1-3 2.5h-9a3 3 0 0 1-3-2.5Z" />
          <path d="M24 22V9M19 14q0-5 5-5M29 14q0-5-5-5" />
        </svg>
      );
  }
}

export interface DishArtProps {
  category: DishCategory;
  imageUrl?: string;
  alt?: string;
  rounded?: "lg" | "md";
  className?: string;
  style?: React.CSSProperties;
}

export function DishArt({ category, imageUrl, alt, rounded = "lg", className, style }: DishArtProps) {
  const { palette, icon } = ART_BY_CATEGORY[category];
  const radius = rounded === "lg" ? "var(--radius-lg)" : "var(--radius-md)";

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt ?? ""}
        loading="lazy"
        className={className}
        style={{ borderRadius: radius, objectFit: "cover", width: "100%", height: "100%", ...style }}
      />
    );
  }

  return (
    <div
      className={className}
      role="img"
      aria-label={alt ?? ""}
      style={{
        borderRadius: radius,
        background: GRADIENTS[palette],
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "60%",
          height: "60%",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.18)",
          filter: "blur(18px)",
          top: "-10%",
          right: "-10%",
        }}
      />
      <CategoryIcon name={icon} stroke={ICON_STROKE[palette]} />
    </div>
  );
}
