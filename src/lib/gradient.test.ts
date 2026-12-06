import { describe, expect, it } from 'vitest';
import tokens from '../tokens.json';
import golden from './__fixtures__/legacy-golden.json';
import { cssFor, cssGradient, fileBase, stateFromPreset, svgFor, type GradientState, type Preset } from './gradient';

const presets = tokens.presets as Preset[];

describe('parity with the original single-file tool', () => {
  // legacy-golden.json was generated from the original tool's functions, unchanged.
  for (const c of golden) {
    const s = c.state as GradientState;
    it(`${c.preset} · ${c.variant}`, () => {
      expect(svgFor(s)).toBe(c.svg);
      expect(cssFor(s)).toBe(c.css);
      expect(cssGradient(s)).toBe(c.gradient);
    });
  }
});

describe('presets', () => {
  it('turn into the same state the original tool used', () => {
    for (const p of presets) {
      const legacy = golden.find((c) => c.preset === p.id && c.variant === 'default');
      expect(stateFromPreset(p)).toEqual(legacy?.state);
    }
  });

  it('only use colours from the brand palette', () => {
    const palette = new Set(tokens.palette.map((c) => c.hex));
    for (const p of presets) for (const [hex] of p.stops) expect(palette.has(hex), `${p.id} uses ${hex}`).toBe(true);
  });

  it('have unique ids', () => {
    expect(new Set(presets.map((p) => p.id)).size).toBe(presets.length);
  });
});

describe('svgFor', () => {
  const s = stateFromPreset(presets[0]);

  it('sorts stops by position', () => {
    const shuffled = { ...s, stops: [...s.stops].reverse() };
    expect(svgFor(shuffled)).toBe(svgFor(s));
  });

  it('keeps gradient ids unique with a uid', () => {
    expect(svgFor(s, '-a')).toContain('id="sp-morning-sky-a"');
    expect(svgFor(s, '-b')).toContain('id="sp-morning-sky-b"');
  });

  it('caps the corner radius at half the shortest side', () => {
    expect(svgFor({ ...s, w: 100, h: 60, radius: 500 })).toContain('rx="30"');
  });
});

describe('fileBase', () => {
  it('names files by preset, shape and size', () => {
    expect(fileBase(stateFromPreset(presets[3]))).toBe('stillpoint-dot-light-dot-512x512');
  });
});
