import { useRef, useState } from 'react';
import { cssFor, fileBase, svgFor, type GradientState } from '../lib/gradient';
import { buildKit, MAX_PNG_SIDE, pngBlob, saveFile, type SaveResult } from '../lib/export';
import { presets } from '../state';
import { Button, Seg } from './ui';

const messages: Record<SaveResult, (name: string) => string> = {
  saved: (n) => `Saved ${n}`,
  downloading: (n) => `Downloading ${n}`,
  cancelled: () => 'Save cancelled',
  busy: () => 'Another save is open. Try again in a moment.',
  'too-large': () => 'That file is too large. Try a smaller size.',
  unavailable: () => 'Saving isn’t available in this view. Use Copy CSS instead.',
};

export function ExportBar({ s, toast }: { s: GradientState; toast: (msg: string) => void }) {
  const [codeMode, setCodeMode] = useState<'css' | 'svg'>('css');
  const [building, setBuilding] = useState(false);
  const codeRef = useRef<HTMLPreElement>(null);

  const save = async (name: string, data: string | Blob) => toast(messages[await saveFile(name, data)](name));

  const png = async (scale: number) => {
    if (s.w * scale > MAX_PNG_SIDE || s.h * scale > MAX_PNG_SIDE) {
      toast(`Too large for @${scale}x. Use a smaller size.`);
      return;
    }
    try {
      await save(`${fileBase(s)}${scale > 1 ? `@${scale}x` : ''}.png`, await pngBlob(s, scale));
    } catch {
      toast('Couldn’t render the PNG.');
    }
  };

  const copyCss = () => {
    const fallback = () => {
      const el = codeRef.current;
      if (!el) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      toast('Selected. Press Ctrl + C to copy.');
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(cssFor(s)).then(() => toast('CSS copied'), fallback);
    else fallback();
  };

  const kit = async () => {
    setBuilding(true);
    try {
      await save('stillpoint-gradients.zip', await buildKit(presets));
    } catch {
      toast('Couldn’t build the kit.');
    } finally {
      setBuilding(false);
    }
  };

  const code = codeMode === 'css' ? cssFor(s) : svgFor(s).replace(/></g, '>\n<');

  return (
    <div className="grid gap-3.5 border-t border-line p-[18px]">
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => png(1)}>Download PNG</Button>
        <Button onClick={() => png(2)}>PNG @2x</Button>
        <Button onClick={() => save(`${fileBase(s)}.svg`, svgFor(s))}>Download SVG</Button>
        <Button variant="soft" onClick={copyCss}>Copy CSS</Button>
      </div>
      <div>
        <Seg label="Code format" className="mb-2"
          options={[{ value: 'css', label: 'CSS' }, { value: 'svg', label: 'SVG' }]}
          value={codeMode} onChange={setCodeMode} />
        <pre ref={codeRef} tabIndex={0}
          className="m-0 overflow-x-auto whitespace-pre rounded-xl border border-line bg-sunk px-4 py-3.5 font-mono text-[12.5px] leading-relaxed">
          {code}
        </pre>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line-strong px-4 py-3.5">
        <p className="m-0 max-w-[46ch] text-[13px] text-muted">
          <b className="font-medium text-fg">Brand kit.</b> Every Stillpoint gradient as SVG and PNG, sorted into light and dark folders, plus a <code>gradients.css</code> token file.
        </p>
        <Button variant="primary" onClick={kit} disabled={building}>{building ? 'Building kit…' : 'Download kit (.zip)'}</Button>
      </div>
    </div>
  );
}
