# Stillpoint Gradient Studio

A small brand tool for generating and exporting Stillpoint gradients for light and dark use.

## Run it

You need [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev      # open http://localhost:5173
npm test         # run the tests
npm run build    # production build in dist/
```

## What it does

- **8 brand presets**, filtered by light or dark use: Morning sky, Pricing haze, Closing dawn, Dot · light, Morning sun, Dusk panel, Dot · dark, Footer glow
- **Shapes:** banner (with corner radius), dot, and avatar (dot at 43% on a brand background)
- **Sizes:** hero 1920×1080, social link 1200×630, square, portrait and story posts, mark, avatar, app icon, favicon, or custom
- **Adjust:** angle (linear) or light position (radial), and up to 6 colour stops from the brand palette
- **Check:** every gradient previewed on Cloud `#F7F8F8` and Night `#17191C`
- **Export:** PNG, PNG @2x, SVG, CSS custom property, or a zip brand kit (SVG + PNG for every preset, plus `gradients.css`)

## Project structure

```
src/
  tokens.json           palette, sizes and presets (single source of truth)
  lib/gradient.ts       SVG, CSS and geometry maths
  lib/gradient.test.ts  tests, including parity with the original tool
  lib/export.ts         PNG, file saving and zip kit
  components/           Presets, ShapeControls, SizeControls, DirectionControls,
                        StopsEditor, Preview, ExportBar, shared ui
  state.ts              app state (reducer)
  App.tsx
```

## Hosting

Static site. On Cloudflare: build command `npm run build`, output folder `dist`.
