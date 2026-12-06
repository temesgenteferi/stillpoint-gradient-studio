import tokens from './tokens.json';
import { sortedStops, stateFromPreset, type GradientState, type GradientType, type Preset, type Shape } from './lib/gradient';

export const presets = tokens.presets as Preset[];
export const palette = tokens.palette;
export const avatarBackgrounds = tokens.avatarBackgrounds;
export const sizes = tokens.sizes;

export const MAX_STOPS = 6;
export const MIN_STOPS = 2;
export const MIN_SIZE = 16;
export const MAX_SIZE = 4096;

export type Action =
  | { type: 'preset'; preset: Preset }
  | { type: 'shape'; shape: Shape }
  | { type: 'gradientType'; gradientType: GradientType }
  | { type: 'set'; key: 'angle' | 'cx' | 'cy' | 'radius'; value: number }
  | { type: 'size'; w: number; h: number }
  | { type: 'avatarBg'; hex: string }
  | { type: 'stopColor'; index: number; hex: string }
  | { type: 'stopPos'; index: number; pos: number }
  | { type: 'addStop' }
  | { type: 'removeStop'; index: number };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export const initialState: GradientState = stateFromPreset(presets[0]);

export function reducer(s: GradientState, a: Action): GradientState {
  switch (a.type) {
    case 'preset':
      return stateFromPreset(a.preset);
    case 'shape': {
      // Dots and avatars are round: square up a wide canvas, capped at 512.
      if (a.shape !== 'banner' && s.w !== s.h) {
        const d = Math.min(s.w, s.h, 512);
        return { ...s, shape: a.shape, w: d, h: d };
      }
      return { ...s, shape: a.shape };
    }
    case 'gradientType':
      return { ...s, type: a.gradientType };
    case 'set':
      return { ...s, [a.key]: a.value };
    case 'size':
      return {
        ...s,
        w: clamp(Math.round(a.w) || MIN_SIZE, MIN_SIZE, MAX_SIZE),
        h: clamp(Math.round(a.h) || MIN_SIZE, MIN_SIZE, MAX_SIZE),
      };
    case 'avatarBg':
      return { ...s, avatarBg: a.hex };
    case 'stopColor':
      return { ...s, stops: s.stops.map((st, i) => (i === a.index ? [a.hex, st[1]] : st)) };
    case 'stopPos':
      return { ...s, stops: s.stops.map((st, i) => (i === a.index ? [st[0], clamp(a.pos || 0, 0, 100)] : st)) };
    case 'addStop': {
      if (s.stops.length >= MAX_STOPS) return s;
      const last = sortedStops(s.stops)[s.stops.length - 1];
      return { ...s, stops: [...s.stops, [last[0], Math.min(100, last[1])]] };
    }
    case 'removeStop':
      if (s.stops.length <= MIN_STOPS) return s;
      return { ...s, stops: s.stops.filter((_, i) => i !== a.index) };
  }
}
