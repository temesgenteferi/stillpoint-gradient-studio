# Stillpoint Gradient Studio

Brand tool that generates and exports Stillpoint gradients for light and dark use.
Vite + React 19 + TypeScript + Tailwind CSS v4, tested with Vitest. No backend.

## Commands

- `npm run dev` — local dev server (Vite, port 5173)
- `npm test` — run the tests. **Run before every commit.**
- `npm run build` — type-check and build to `dist/`

On this Windows machine PowerShell blocks `npm.ps1`; use `npm.cmd` or Git Bash.

## Where things live

- `src/tokens.json` — palette, avatar backgrounds, size presets and the 8 brand gradient presets. The single source of truth: change colours and presets here, never hard-code them in components.
- `src/lib/gradient.ts` — pure maths: geometry, SVG, CSS. No DOM access.
- `src/lib/export.ts` — PNG rendering (SVG drawn to canvas), file saving, zip brand kit.
- `src/state.ts` — reducer for all app state. Components dispatch actions; they don't hold gradient state.
- `src/components/` — one control group or panel per file. `ui.tsx` holds shared pieces (Group, Label, Seg, Range, Button).
- `src/lib/__fixtures__/legacy-golden.json` — exact output of the original single-file tool, used by the parity tests.

## Rules

- **Brand colours only.** Gradient stops must come from `palette` in `tokens.json`; a test enforces this for presets.
- **Geist and Geist Mono only.** No other typefaces.
- **Sentence case** for all UI copy, no exclamation marks, plain words.
- **SVG output must stay identical** to the golden file unless the change is intended. If you change the maths on purpose, regenerate the golden file deliberately and say so in the commit message.
- PNG export renders the SVG, so PNG, SVG and CSS always match. Keep it that way: don't draw gradients separately on canvas.
- Style with Tailwind utilities and the theme tokens in `src/index.css` (`bg-panel`, `text-muted`, `border-line`, …). Support both light and dark themes.
- Inside a Claude artifact, files save through the `downloads` capability (`saveFile` in `export.ts`); in a normal browser it falls back to a download link.
