import JSZip from 'jszip';
import { cssGradient, stateFromPreset, svgFor, type GradientState, type Preset } from './gradient';

/** Largest PNG side we render, to stay inside browser canvas limits. */
export const MAX_PNG_SIDE = 8192;

/** Renders the SVG to a PNG at `scale`, so PNG and SVG exports always match. */
export function pngBlob(s: GradientState, scale = 1): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svgFor(s)], { type: 'image/svg+xml' }));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(s.w * scale);
      canvas.height = Math.round(s.h * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('svg'));
    };
    img.src = url;
  });
}

interface ClaudeDownloads {
  save(req: { filename: string; data: string | Blob }): Promise<unknown>;
}
interface ClaudeWindow {
  claude?: { use?: (name: string) => Promise<unknown> };
}

// Inside a Claude artifact, files are saved through the viewer's downloads capability.
let downloads: ClaudeDownloads | null = null;
const claude = (window as unknown as ClaudeWindow).claude;
if (claude?.use) {
  claude.use('downloads').then((d) => { downloads = (d as ClaudeDownloads) ?? null; }).catch(() => {});
}

export type SaveResult = 'saved' | 'downloading' | 'cancelled' | 'busy' | 'too-large' | 'unavailable';

export async function saveFile(filename: string, data: string | Blob): Promise<SaveResult> {
  if (downloads) {
    try {
      await downloads.save({ filename, data });
      return 'saved';
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === 'declined') return 'cancelled';
      if (code === 'rate_limited') return 'busy';
      if (code === 'too_large') return 'too-large';
      return 'unavailable';
    }
  }
  // Ordinary browser: a temporary download link.
  const blob = data instanceof Blob ? data : new Blob([data]);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloading';
}

/** Every preset as SVG + PNG in light/ and dark/ folders, plus gradients.css. */
export async function buildKit(presets: Preset[]): Promise<Blob> {
  const zip = new JSZip();
  const tokens = [':root {'];
  await Promise.all(
    presets.map(async (p) => {
      const s = stateFromPreset(p);
      const folder = zip.folder(p.usage)!;
      const base = `stillpoint-${p.id}`;
      folder.file(`${base}.svg`, svgFor(s));
      folder.file(`${base}.png`, await pngBlob(s, 1));
    }),
  );
  for (const p of presets) {
    tokens.push(`  --sp-${p.id}: ${cssGradient(stateFromPreset(p))}; /* ${p.usage} · ${p.note} */`);
  }
  tokens.push('}');
  zip.file('gradients.css', tokens.join('\n') + '\n');
  return zip.generateAsync({ type: 'blob' });
}
