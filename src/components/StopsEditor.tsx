import type { Dispatch } from 'react';
import type { GradientState } from '../lib/gradient';
import { MAX_STOPS, MIN_STOPS, palette, type Action } from '../state';
import { fieldCls, Label } from './ui';

export function StopsEditor({ s, dispatch }: { s: GradientState; dispatch: Dispatch<Action> }) {
  return (
    <>
      <Label>
        Colour stops <span className="normal-case tracking-normal font-normal">brand palette · position %</span>
      </Label>
      <div className="grid gap-2">
        {s.stops.map(([hex, pos], i) => {
          const known = palette.some((c) => c.hex === hex);
          return (
            <div key={i} className="grid grid-cols-[22px_minmax(0,1fr)_64px_28px] items-center gap-2">
              <span className="size-[22px] rounded-md border border-line-strong" style={{ background: hex }} />
              <select id={`stop-color-${i}`} aria-label={`Stop ${i + 1} colour`} className={fieldCls} value={hex}
                onChange={(e) => dispatch({ type: 'stopColor', index: i, hex: e.target.value })}>
                {!known && <option value={hex}>{hex}</option>}
                {palette.map((c) => <option key={c.hex} value={c.hex}>{c.name}  {c.hex}</option>)}
              </select>
              <input id={`stop-pos-${i}`} aria-label={`Stop ${i + 1} position, percent`} type="number" min={0} max={100} step={1} value={pos}
                className={`${fieldCls} px-1.5 font-mono text-[13px]`}
                onChange={(e) => dispatch({ type: 'stopPos', index: i, pos: Number(e.target.value) })} />
              <button type="button" aria-label={`Remove stop ${i + 1}`} disabled={s.stops.length <= MIN_STOPS}
                onClick={() => dispatch({ type: 'removeStop', index: i })}
                className="grid size-7 cursor-pointer place-items-center rounded-lg border border-line text-muted hover:border-line-strong hover:text-fg disabled:cursor-default disabled:opacity-35">
                ×
              </button>
            </div>
          );
        })}
      </div>
      {s.stops.length < MAX_STOPS && (
        <button type="button" onClick={() => dispatch({ type: 'addStop' })} className="cursor-pointer justify-self-start py-0.5 font-medium text-accent">
          + Add stop
        </button>
      )}
    </>
  );
}
