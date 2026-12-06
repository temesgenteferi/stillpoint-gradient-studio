import type { Dispatch } from 'react';
import type { GradientState, Shape } from '../lib/gradient';
import { avatarBackgrounds, type Action } from '../state';
import { fieldCls, Label, Range, Seg } from './ui';

const shapes: { value: Shape; label: string }[] = [
  { value: 'banner', label: 'Banner' },
  { value: 'dot', label: 'Dot' },
  { value: 'avatar', label: 'Avatar' },
];

export function ShapeControls({ s, dispatch }: { s: GradientState; dispatch: Dispatch<Action> }) {
  return (
    <>
      <Label>Shape</Label>
      <Seg label="Shape" options={shapes} value={s.shape} onChange={(shape) => dispatch({ type: 'shape', shape })} className="justify-self-start" />
      {s.shape === 'banner' && (
        <div className="grid gap-2">
          <Label htmlFor="radius" value={`${s.radius}px`}>Corner radius</Label>
          <Range id="radius" min={0} max={120} value={s.radius} onChange={(value) => dispatch({ type: 'set', key: 'radius', value })} />
        </div>
      )}
      {s.shape === 'avatar' && (
        <div className="grid gap-2">
          <Label htmlFor="avatarBg">Avatar background</Label>
          <select id="avatarBg" className={fieldCls} value={s.avatarBg} onChange={(e) => dispatch({ type: 'avatarBg', hex: e.target.value })}>
            {avatarBackgrounds.map((c) => <option key={c.hex} value={c.hex}>{c.name}  {c.hex}</option>)}
          </select>
        </div>
      )}
    </>
  );
}
