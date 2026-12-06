import { useCallback, useReducer, useRef, useState } from 'react';
import { DirectionControls } from './components/DirectionControls';
import { ExportBar } from './components/ExportBar';
import { Presets, type UsageFilter } from './components/Presets';
import { Preview } from './components/Preview';
import { ShapeControls } from './components/ShapeControls';
import { SizeControls } from './components/SizeControls';
import { StopsEditor } from './components/StopsEditor';
import { Group, Label, Seg } from './components/ui';
import { initialState, reducer } from './state';

const filters: { value: UsageFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'light', label: 'Light use' },
  { value: 'dark', label: 'Dark use' },
];

function useToast() {
  const [msg, setMsg] = useState('');
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const toast = useCallback((m: string) => {
    setMsg(m);
    setShown(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown(false), 2600);
  }, []);
  return { msg, shown, toast };
}

export default function App() {
  const [s, dispatch] = useReducer(reducer, initialState);
  const [filter, setFilter] = useState<UsageFilter>('all');
  const { msg, shown, toast } = useToast();

  return (
    <div className="mx-auto grid max-w-[1240px] gap-5 pt-6 pb-12 pl-[max(16px,env(safe-area-inset-left,0px))] pr-[max(16px,env(safe-area-inset-right,0px))]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="size-4 rounded-full bg-[linear-gradient(160deg,#8FAFCF,#C9DAEA_55%,#E6DED4)]" />
          <h1 className="m-0 text-xl font-normal tracking-[-0.02em]">stillpoint <span className="text-muted">· Gradient Studio</span></h1>
        </div>
        <Seg label="Show presets for" options={filters} value={filter} onChange={setFilter} />
      </header>

      <div className="grid items-start gap-5 min-[900px]:grid-cols-[340px_minmax(0,1fr)]">
        <aside aria-label="Gradient settings" className="grid rounded-2xl border border-line bg-panel">
          <Group>
            <Label>Brand gradients</Label>
            <Presets filter={filter} activeId={s.id} onPick={(preset) => dispatch({ type: 'preset', preset })} />
          </Group>
          <Group><ShapeControls s={s} dispatch={dispatch} /></Group>
          <Group><SizeControls s={s} dispatch={dispatch} /></Group>
          <Group><DirectionControls s={s} dispatch={dispatch} /></Group>
          <Group><StopsEditor s={s} dispatch={dispatch} /></Group>
        </aside>

        <main className="grid rounded-2xl border border-line bg-panel">
          <Preview s={s} />
          <ExportBar s={s} toast={toast} />
        </main>
      </div>

      <div role="status" aria-live="polite"
        className={`pointer-events-none fixed bottom-[calc(20px+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 rounded-full bg-fg px-4 py-2.5 text-[13px] text-bg transition-opacity motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}>
        {msg}
      </div>
    </div>
  );
}
