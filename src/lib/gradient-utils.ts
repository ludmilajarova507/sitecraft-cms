export type GradientType = "linear" | "radial";
export type RadialShape = "circle" | "ellipse";

export interface GradientStop {
  color: string;
  pos: number; // 0..100
}

export interface GradientState {
  enabled: boolean;
  type: GradientType;
  angle: number; // 0..360 for linear
  shape: RadialShape; // circle | ellipse for radial
  radialX: number; // 0..100
  radialY: number; // 0..100
  stops: GradientStop[];
}

export const DEFAULT_GRADIENT_STATE: GradientState = {
  enabled: false,
  type: "linear",
  angle: 135,
  shape: "circle",
  radialX: 50,
  radialY: 50,
  stops: [
    { color: "#0f172a", pos: 0 },
    { color: "#1e3a8a", pos: 100 },
  ],
};

function clampInt(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeHex(raw: string): string {
  const s = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase();
  }
  return s;
}

function splitTopLevelCommas(str: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of str) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

function parseStops(rawStops: string[]): GradientStop[] {
  if (rawStops.length === 0) return [...DEFAULT_GRADIENT_STATE.stops];

  const parsed: GradientStop[] = rawStops.map((part, idx) => {
    const posMatch = /(-?\d+(?:\.\d+)?)%\s*$/.exec(part);
    const pos = posMatch
      ? clampInt(Number(posMatch[1]), 0, 100)
      : clampInt(
          rawStops.length === 1 ? 0 : (idx / (rawStops.length - 1)) * 100,
          0,
          100
        );
    const colorRaw = posMatch ? part.slice(0, posMatch.index).trim() : part.trim();
    return {
      color: normalizeHex(colorRaw) || "#0f172a",
      pos,
    };
  });

  if (parsed.length === 1) {
    parsed.push({ color: "#1e3a8a", pos: 100 });
  }
  return parsed.slice(0, 5);
}

export function parseGradientCss(css: string): GradientState {
  const trimmed = (css ?? "").trim();
  if (!trimmed) {
    return {
      ...DEFAULT_GRADIENT_STATE,
      enabled: false,
      stops: DEFAULT_GRADIENT_STATE.stops.map((s) => ({ ...s })),
    };
  }

  const linearMatch = /^linear-gradient\(([\s\S]+)\)$/i.exec(trimmed);
  if (linearMatch) {
    const parts = splitTopLevelCommas(linearMatch[1]);
    let angle = 135;
    let stopParts = parts;

    if (parts.length > 0) {
      const first = parts[0].trim().toLowerCase();
      const degMatch = /^(-?\d+(?:\.\d+)?)deg$/.exec(first);
      if (degMatch) {
        angle = ((Math.round(Number(degMatch[1])) % 360) + 360) % 360;
        stopParts = parts.slice(1);
      } else if (first === "to right") {
        angle = 90;
        stopParts = parts.slice(1);
      } else if (first === "to left") {
        angle = 270;
        stopParts = parts.slice(1);
      } else if (first === "to bottom") {
        angle = 180;
        stopParts = parts.slice(1);
      } else if (first === "to top") {
        angle = 0;
        stopParts = parts.slice(1);
      }
    }

    return {
      enabled: true,
      type: "linear",
      angle,
      shape: "circle",
      radialX: 50,
      radialY: 50,
      stops: parseStops(stopParts),
    };
  }

  const radialMatch = /^radial-gradient\(([\s\S]+)\)$/i.exec(trimmed);
  if (radialMatch) {
    const parts = splitTopLevelCommas(radialMatch[1]);
    let shape: RadialShape = "circle";
    let radialX = 50;
    let radialY = 50;
    let stopParts = parts;

    if (parts.length > 0) {
      const first = parts[0].trim().toLowerCase();
      if (
        first.startsWith("circle") ||
        first.startsWith("ellipse") ||
        first.startsWith("at ")
      ) {
        if (first.includes("ellipse")) shape = "ellipse";
        else shape = "circle";

        const atMatch = /at\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/.exec(first);
        if (atMatch) {
          radialX = clampInt(Number(atMatch[1]), 0, 100);
          radialY = clampInt(Number(atMatch[2]), 0, 100);
        }
        stopParts = parts.slice(1);
      }
    }

    return {
      enabled: true,
      type: "radial",
      angle: 135,
      shape,
      radialX,
      radialY,
      stops: parseStops(stopParts),
    };
  }

  return {
    ...DEFAULT_GRADIENT_STATE,
    enabled: true,
    stops: DEFAULT_GRADIENT_STATE.stops.map((s) => ({ ...s })),
  };
}

export function serializeGradientCss(state: GradientState): string {
  if (!state.enabled || state.stops.length === 0) return "";

  const sortedStops = [...state.stops].sort((a, b) => a.pos - b.pos);
  const stopStr = sortedStops
    .map((s) => `${s.color} ${clampInt(s.pos, 0, 100)}%`)
    .join(", ");

  if (state.type === "radial") {
    return `radial-gradient(${state.shape} at ${clampInt(state.radialX, 0, 100)}% ${clampInt(state.radialY, 0, 100)}%, ${stopStr})`;
  }

  const normalizedAngle = ((Math.round(state.angle) % 360) + 360) % 360;
  return `linear-gradient(${normalizedAngle}deg, ${stopStr})`;
}

export function formatGradientHudSummary(css: string): string {
  if (!css || !css.trim()) return "none";
  const st = parseGradientCss(css);
  if (!st.enabled) return "none";
  const stopsText = [...st.stops]
    .sort((a, b) => a.pos - b.pos)
    .map((s) => `${s.pos}%`)
    .join("/");
  if (st.type === "radial") {
    return `radial ${st.shape} ${st.radialX}% ${st.radialY}% · ${stopsText}`;
  }
  return `linear ${st.angle}deg · ${stopsText}`;
}
