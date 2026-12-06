import type { Dispatch } from 'react';
import type { GradientState } from '../lib/gradient';
import { MAX_SIZE, MIN_SIZE, sizes, type Action } from '../state';
import { fieldCls, Label } from './ui';

export function SizeControls({ s, dispatch }: { s: GradientState; dispatch: Dispatch<Action> }) {
  const match = sizes.findIndex((z) => z.w === s.w && z.h === s.h);
  const numCls = `${fieldCls} font-mono text-[13px]`;
  return (
    <>
      <Label htmlFor="sizePreset">Size</Label>
      <select
        id="sizePreset"
        className={fieldCls}
        value={match}
        onChange={(e) => {
          const z = sizes[Number(e.target.value)];
          if (z) dispatch({ type: 'size', w: z.w, h: z.h });
        }}
      >
        <option value={-1}>Custom</option>
        {sizes.map((z, i) => <option key={z.label} value={i}>{z.label}</option>)}
      </select>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-muted">
        {/* key forces a fresh field when the size changes elsewhere, so typing stays free until blur */}
        <input key={`w${s.w}`} id="w" aria-label="Width in pixels" type="number" min={MIN_SIZE} max={MAX_SIZE} defaultValue={s.w} className={numCls}
          onBlur={(e) => dispatch({ type: 'size', w: Number(e.target.value), h: s.h })}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        <span>×</span>
        <input key={`h${s.h}`} id="h" aria-label="Height in pixels" type="number" min={MIN_SIZE} max={MAX_SIZE} defaultValue={s.h} className={numCls}
          onBlur={(e) => dispatch({ type: 'size', w: s.w, h: Number(e.target.value) })}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      </div>
    </>
  );
}
