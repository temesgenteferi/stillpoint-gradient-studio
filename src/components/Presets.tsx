import { cssGradient, type Preset, type Usage } from '../lib/gradient';
import { presets } from '../state';

export type UsageFilter = 'all' | Usage;

export function Presets({ filter, activeId, onPick }: { filter: UsageFilter; activeId: string; onPick: (p: Preset) => void }) {
  const shown = presets.filter((p) => filter === 'all' || p.usage === filter);
  return (
    <div className="grid grid-cols-2 gap-2">
      {shown.map((p) => {
        const on = p.id === activeId;
        const swatch = cssGradient({ type: p.type, angle: p.angle ?? 180, cx: p.cx ?? 50, cy: p.cy ?? 50, stops: p.stops });
        const round = p.shape !== 'banner';
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(p)}
            className={`grid cursor-pointer gap-1.5 rounded-xl border bg-panel p-2 text-left ${on ? 'border-accent shadow-[0_0_0_1px_var(--app-accent)]' : 'border-line hover:border-line-strong'}`}
          >
            <span
              className="grid h-11 place-items-center rounded-lg"
              style={{ background: round ? (p.usage === 'dark' ? '#17191C' : '#F7F8F8') : 'none' }}
            >
              <span className={round ? 'size-11 rounded-full' : 'h-11 w-full rounded-lg'} style={{ background: swatch }} />
            </span>
            <b className="text-[13px] font-medium leading-tight">{p.name}</b>
            <small className="text-[11.5px] leading-tight text-muted">{p.note}</small>
          </button>
        );
      })}
    </div>
  );
}
