import { useState } from "react";
import type { Appliance } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";

interface Zone {
  id: Appliance;
  emoji: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SHELF_ZONES: Zone[] = [
  { id: "чайник", emoji: "🫖", x: 8, y: 40, w: 44, h: 34 },
  { id: "тостер", emoji: "🍞", x: 56, y: 40, w: 44, h: 34 },
  { id: "блендер", emoji: "🥤", x: 104, y: 40, w: 44, h: 34 },
  { id: "миксер", emoji: "🧁", x: 152, y: 40, w: 44, h: 34 },
  { id: "мясорубка", emoji: "🥩", x: 200, y: 40, w: 44, h: 34 },
  { id: "мультиварка", emoji: "🫕", x: 248, y: 40, w: 44, h: 34 },
  { id: "пароварка", emoji: "♨️", x: 296, y: 40, w: 44, h: 34 },
  { id: "аэрогриль", emoji: "🍟", x: 344, y: 40, w: 44, h: 34 },
];

const COUNTER_ZONES: Zone[] = [
  { id: "казан", emoji: "🍲", x: 258, y: 104, w: 44, h: 42 },
  { id: "сковорода", emoji: "🍳", x: 306, y: 104, w: 44, h: 42 },
  { id: "кастрюля", emoji: "🥘", x: 354, y: 104, w: 38, h: 42 },
];

// Night-kitchen dark palette — matches the app's purple design system.
const ACCENT = "#8757F5";
const ACCENT_DARK = "#6d3ff0";
const TILE_DEFAULT = "#201e29";
const TILE_HOVER = "#3a3450";
const TILE_BORDER = "#3a3450";
const TEXT_LIGHT = "#f1eefc";

export interface KitchenSceneProps {
  selected: Appliance[];
  onToggle: (appliance: Appliance) => void;
}

export function KitchenScene({ selected, onToggle }: KitchenSceneProps) {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState<string | null>(null);
  const isSelected = (id: Appliance) => selected.includes(id);

  const renderZone = (zone: Zone) => {
    const active = isSelected(zone.id);
    const isHovered = hovered === zone.id;
    const label = t.appliance[zone.id];
    return (
      <g
        key={zone.id}
        tabIndex={0}
        role="checkbox"
        aria-checked={active}
        aria-label={label}
        style={{ cursor: "pointer", outline: "none" }}
        onClick={() => onToggle(zone.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle(zone.id);
          }
        }}
        onMouseEnter={() => setHovered(zone.id)}
        onMouseLeave={() => setHovered(null)}
      >
        <rect
          x={zone.x}
          y={zone.y}
          width={zone.w}
          height={zone.h}
          rx={10}
          fill={active ? ACCENT : isHovered ? TILE_HOVER : TILE_DEFAULT}
          stroke={active ? ACCENT_DARK : TILE_BORDER}
          strokeWidth={active ? 2.5 : 1.5}
          style={{ transition: "all 0.12s ease" }}
        />
        <text
          x={zone.x + zone.w / 2}
          y={zone.y + zone.h / 2 + 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={zone.h > 38 ? 20 : 16}
        >
          {zone.emoji}
        </text>
        {active && (
          <g>
            <circle cx={zone.x + zone.w - 6} cy={zone.y + 2} r={8} fill="#22c55e" />
            <text x={zone.x + zone.w - 6} y={zone.y + 5} textAnchor="middle" fontSize={10} fill="#fff">
              ✓
            </text>
          </g>
        )}
        {isHovered && (
          <text
            x={zone.x + zone.w / 2}
            y={zone.y + zone.h + 11}
            textAnchor="middle"
            fontSize={9}
            fill={TEXT_LIGHT}
            fontWeight={700}
          >
            {label}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg viewBox="0 0 400 270" width="100%" role="group" aria-label="kitchen">
      {/* wall */}
      <rect x={0} y={0} width={400} height={38} fill="#241f33" />
      {/* floor */}
      <rect x={0} y={230} width={400} height={40} fill="#1c1826" />
      {/* window on wall, lit at night */}
      <rect x={340} y={4} width={48} height={28} rx={4} fill="#3d3560" stroke="#6d6190" strokeWidth={2} />
      <line x1={364} y1={4} x2={364} y2={32} stroke="#6d6190" strokeWidth={2} />
      <line x1={340} y1={18} x2={388} y2={18} stroke="#6d6190" strokeWidth={2} />

      {/* back shelf for small appliances */}
      <rect x={4} y={36} width={392} height={40} rx={6} fill="#2a2438" />

      {SHELF_ZONES.map(renderZone)}

      {/* countertop surface */}
      <rect x={4} y={148} width={392} height={14} fill="#4a3728" />
      {/* cabinet base */}
      <rect x={4} y={162} width={392} height={76} fill="#17151f" stroke={TILE_BORDER} strokeWidth={1.5} />

      {/* microwave, sitting on the counter */}
      <g
        tabIndex={0}
        role="checkbox"
        aria-checked={isSelected("микроволновка")}
        aria-label={t.appliance["микроволновка"]}
        style={{ cursor: "pointer" }}
        onClick={() => onToggle("микроволновка")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle("микроволновка");
          }
        }}
        onMouseEnter={() => setHovered("микроволновка")}
        onMouseLeave={() => setHovered(null)}
      >
        <rect
          x={10}
          y={104}
          width={72}
          height={44}
          rx={6}
          fill={isSelected("микроволновка") ? ACCENT : hovered === "микроволновка" ? TILE_HOVER : "#2a2438"}
          stroke={isSelected("микроволновка") ? ACCENT_DARK : TILE_BORDER}
          strokeWidth={isSelected("микроволновка") ? 2.5 : 1.5}
        />
        <circle cx={60} cy={126} r={12} fill="#120f1a" opacity={0.75} />
        <rect x={16} y={112} width={6} height={28} fill="#120f1a" opacity={0.6} />
        {isSelected("микроволновка") && (
          <g>
            <circle cx={76} cy={108} r={8} fill="#22c55e" />
            <text x={76} y={111} textAnchor="middle" fontSize={10} fill="#fff">
              ✓
            </text>
          </g>
        )}
        {hovered === "микроволновка" && (
          <text x={46} y={160} textAnchor="middle" fontSize={9} fontWeight={700} fill={TEXT_LIGHT}>
            {t.appliance["микроволновка"]}
          </text>
        )}
      </g>

      {/* oven, built into the cabinet */}
      <g
        tabIndex={0}
        role="checkbox"
        aria-checked={isSelected("духовка")}
        aria-label={t.appliance["духовка"]}
        style={{ cursor: "pointer" }}
        onClick={() => onToggle("духовка")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle("духовка");
          }
        }}
        onMouseEnter={() => setHovered("духовка")}
        onMouseLeave={() => setHovered(null)}
      >
        <rect
          x={10}
          y={170}
          width={72}
          height={62}
          rx={6}
          fill={isSelected("духовка") ? ACCENT : hovered === "духовка" ? TILE_HOVER : "#2a2438"}
          stroke={isSelected("духовка") ? ACCENT_DARK : "#120f1a"}
          strokeWidth={2}
        />
        <circle cx={46} cy={201} r={20} fill="none" stroke="#ffb86b" strokeWidth={3} opacity={0.8} />
        <rect x={66} y={178} width={8} height={10} rx={2} fill="#ffb86b" opacity={0.8} />
        {isSelected("духовка") && (
          <g>
            <circle cx={76} cy={176} r={8} fill="#22c55e" />
            <text x={76} y={179} textAnchor="middle" fontSize={10} fill="#fff">
              ✓
            </text>
          </g>
        )}
        {hovered === "духовка" && (
          <text x={46} y={246} textAnchor="middle" fontSize={9} fontWeight={700} fill={TEXT_LIGHT}>
            {t.appliance["духовка"]}
          </text>
        )}
      </g>

      {/* stove */}
      <g
        tabIndex={0}
        role="checkbox"
        aria-label={`${t.appliance["плита_газ"]} / ${t.appliance["плита_электро"]}`}
        style={{ cursor: "pointer" }}
        onMouseEnter={() => setHovered("плита")}
        onMouseLeave={() => setHovered(null)}
      >
        <rect x={150} y={104} width={100} height={44} rx={6} fill="#2a2438" />
        <circle cx={172} cy={118} r={8} fill="#120f1a" stroke="#4a4363" strokeWidth={1} />
        <circle cx={204} cy={118} r={8} fill="#120f1a" stroke="#4a4363" strokeWidth={1} />
        <circle cx={172} cy={138} r={8} fill="#120f1a" stroke="#4a4363" strokeWidth={1} />
        <circle cx={204} cy={138} r={8} fill="#120f1a" stroke="#4a4363" strokeWidth={1} />
        {hovered === "плита" && (
          <text x={200} y={100} textAnchor="middle" fontSize={9} fontWeight={700} fill={TEXT_LIGHT}>
            {t.appliance["плита_газ"]} / {t.appliance["плита_электро"]}
          </text>
        )}
      </g>
      {/* gas / electric toggles live on the stove front panel */}
      {(
        [
          { id: "плита_газ" as Appliance, emoji: "🔥", x: 156, y: 112 },
          { id: "плита_электро" as Appliance, emoji: "🌀", x: 226, y: 112 },
        ] as const
      ).map((btn) => {
        const active = isSelected(btn.id);
        const isHovered = hovered === btn.id;
        const label = t.appliance[btn.id];
        return (
          <g
            key={btn.id}
            tabIndex={0}
            role="checkbox"
            aria-checked={active}
            aria-label={label}
            style={{ cursor: "pointer" }}
            onClick={() => onToggle(btn.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggle(btn.id);
              }
            }}
            onMouseEnter={() => setHovered(btn.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <rect
              x={btn.x}
              y={btn.y}
              width={18}
              height={18}
              rx={5}
              fill={active ? ACCENT : isHovered ? TILE_HOVER : "#4a4363"}
              stroke={active ? ACCENT_DARK : "#120f1a"}
              strokeWidth={1.5}
            />
            <text x={btn.x + 9} y={btn.y + 13} textAnchor="middle" fontSize={10}>
              {btn.emoji}
            </text>
            {isHovered && (
              <text x={btn.x + 9} y={btn.y + 32} textAnchor="middle" fontSize={8} fontWeight={700} fill={TEXT_LIGHT}>
                {label}
              </text>
            )}
          </g>
        );
      })}

      {COUNTER_ZONES.map(renderZone)}
    </svg>
  );
}
