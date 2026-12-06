import type { Dispatch } from 'react';
import type { GradientState, GradientType } from '../lib/gradient';
import type { Action } from '../state';
import { Label, Range, Seg } from './ui';

const types: { value: GradientType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'radial', label: 'Radial' },
];

export function DirectionControls({ s, dispatch }: { s: GradientState; dispatch: Dispatch<Action> }) {
  const set = (key: 'angle' | 'cx' | 'cy') => (value: number) => dispatch({ type: 'set', key, value });
  return (
    <>
      <Label>Direction</Label>
      <Seg label="Gradient type" options={types} value={s.type} onChange={(gradientType) => dispatch({ type: 'gradientType', gradientType })} className="justify-self-start" />
      {s.type === 'linear' ? (
        <div className="grid gap-2">
          <Label htmlFor="angle" value={`${s.angle}°`}>Angle</Label>
          <Range id="angle" min={0} max={360} value={s.angle} onChange={set('angle')} />
        </div>
      ) : (
        <div className="grid gap-2">
          <Label htmlFor="cx" value={`${s.cx}%`}>Light source X</Label>
          <Range id="cx" min={0} max={100} value={s.cx} onChange={set('cx')} />
          <Label htmlFor="cy" value={`${s.cy}%`}>Light source Y</Label>
          <Range id="cy" min={0} max={100} value={s.cy} onChange={set('cy')} />
        </div>
      )}
    </>
  );
}
