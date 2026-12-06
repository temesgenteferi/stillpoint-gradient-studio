// Pure gradient maths shared by the preview, SVG, PNG and CSS exports.
// Output must stay byte-identical to the original tool: see gradient.test.ts.

export type Usage = 'light' | 'dark';
export type GradientType = 'linear' | 'radial';
export type Shape = 'banner' | 'dot' | 'avatar';
/** [hex colour, position 0–100] */
export type Stop = [string, number];

export interface Preset {
  id: string;
  name: string;
  note: string;
  usage: Usage;
  type: GradientType;
  angle?: number;
  cx?: number;
  cy?: number;
  stops: Stop[];
  shape: Shape;
  size: [number, number];
}

export interface GradientState {
  id: string;
  name: string;
  note: string;
  usage: Usage;
  type: GradientType;
  /** Degrees, CSS convention: 0 points up, clockwise. */
  angle: number;
  /** Radial light source, percent of the shape's box. */
  cx: number;
  cy: number;
  stops: Stop[];
  shape: Shape;
  w: number;
  h: number;
  /** Banner corner radius in px. */
  radius: number;
  avatarBg: string;
}

/** Avatar dot diameter as a share of the avatar's size. */
export const AVATAR_DOT_RATIO = 0.43;

export function stateFromPreset(p: Preset): GradientState {
  return {
    id: p.id,
    name: p.name,
    note: p.note,
    usage: p.usage,
    type: p.type,
    angle: p.angle ?? 180,
    cx: p.cx ?? 50,
    cy: p.cy ?? 50,
    stops: p.stops.map(([c, pos]) => [c, pos] as Stop),
    shape: p.shape,
    w: p.size[0],
    h: p.size[1],
    radius: 0,
    avatarBg: p.usage === 'dark' ? '#17191C' : '#F7F8F8',
  };
}

interface Box { x: number; y: number; w: number; h: number }

/** The area the gradient is painted across: the whole canvas, or the dot's square. */
export function box(s: Pick<GradientState, 'shape' | 'w' | 'h'>): Box {
  if (s.shape === 'banner') return { x: 0, y: 0, w: s.w, h: s.h };
  const d = Math.min(s.w, s.h) * (s.shape === 'avatar' ? AVATAR_DOT_RATIO : 1);
  return { x: (s.w - d) / 2, y: (s.h - d) / 2, w: d, h: d };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function sortedStops(stops: Stop[]): Stop[] {
  return stops.slice().sort((a, b) => a[1] - b[1]);
}

/** Complete SVG document. `uid` keeps gradient ids unique when several SVGs share a page. */
export function svgFor(s: GradientState, uid = ''): string {
  const b = box(s);
  const id = `sp-${s.id}${uid}`;
  const stops = sortedStops(s.stops)
    .map(([c, pos]) => `<stop offset="${r2(pos / 100)}" stop-color="${c}"/>`)
    .join('');

  let grad: string;
  if (s.type === 'linear') {
    const t = (s.angle * Math.PI) / 180;
    const dx = Math.sin(t);
    const dy = -Math.cos(t);
    // Same gradient line length CSS uses, so SVG/PNG match the CSS export.
    const L = Math.abs(b.w * dx) + Math.abs(b.h * dy);
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    grad = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(cx - (dx * L) / 2)}" y1="${r2(cy - (dy * L) / 2)}" x2="${r2(cx + (dx * L) / 2)}" y2="${r2(cy + (dy * L) / 2)}">${stops}</linearGradient>`;
  } else {
    const px = b.x + (b.w * s.cx) / 100;
    const py = b.y + (b.h * s.cy) / 100;
    // CSS "circle" default: radius reaches the farthest corner.
    const r = Math.max(
      Math.hypot(px - b.x, py - b.y),
      Math.hypot(b.x + b.w - px, py - b.y),
      Math.hypot(px - b.x, b.y + b.h - py),
      Math.hypot(b.x + b.w - px, b.y + b.h - py),
    );
    grad = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r2(px)}" cy="${r2(py)}" r="${r2(r)}">${stops}</radialGradient>`;
  }

  let body: string;
  if (s.shape === 'banner') {
    const rad = Math.min(s.radius, s.w / 2, s.h / 2);
    body = `<rect width="${s.w}" height="${s.h}"${rad ? ` rx="${rad}"` : ''} fill="url(#${id})"/>`;
  } else {
    const circle = `<circle cx="${r2(s.w / 2)}" cy="${r2(s.h / 2)}" r="${r2(b.w / 2)}" fill="url(#${id})"/>`;
    body =
      s.shape === 'avatar'
        ? `<circle cx="${r2(s.w / 2)}" cy="${r2(s.h / 2)}" r="${r2(Math.min(s.w, s.h) / 2)}" fill="${s.avatarBg}"/>${circle}`
        : circle;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.w}" height="${s.h}" viewBox="0 0 ${s.w} ${s.h}"><defs>${grad}</defs>${body}</svg>`;
}

/** The CSS gradient value, e.g. `linear-gradient(180deg, #B9D3EC 0%, …)`. */
export function cssGradient(g: Pick<GradientState, 'type' | 'angle' | 'cx' | 'cy' | 'stops'>): string {
  const list = sortedStops(g.stops).map(([c, pos]) => `${c} ${pos}%`).join(', ');
  return g.type === 'linear'
    ? `linear-gradient(${g.angle}deg, ${list})`
    : `radial-gradient(circle at ${g.cx}% ${g.cy}%, ${list})`;
}

/** Ready-to-paste CSS: a custom property plus a class for the chosen shape. */
export function cssFor(s: GradientState): string {
  const v = `--sp-${s.id}`;
  let out = `:root {\n  ${v}: ${cssGradient(s)};\n}\n\n`;
  const size = Math.min(s.w, s.h);
  if (s.shape === 'banner') {
    out += `.${s.id} {\n  background: var(${v});${s.radius ? `\n  border-radius: ${s.radius}px;` : ''}\n}`;
  } else if (s.shape === 'dot') {
    out += `.${s.id} {\n  width: ${size}px;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: var(${v});\n}`;
  } else {
    out += `.${s.id}-avatar {\n  width: ${size}px;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: ${s.avatarBg};\n  display: grid;\n  place-items: center;\n}\n.${s.id}-avatar::after {\n  content: "";\n  width: 43%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: var(${v});\n}`;
  }
  return out;
}

export function fileBase(s: GradientState): string {
  return `stillpoint-${s.id}-${s.shape}-${s.w}x${s.h}`;
}
