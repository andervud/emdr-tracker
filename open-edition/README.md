# Website build

From the repository root: `npm --prefix web ci --ignore-scripts --no-audit --no-fund`,
then `node open-edition/build.cjs`. Output is docs/index.html (also copied to
open-edition/dist/index.html for tests). Deploy only docs/ via main:/docs.

Run `node open-edition/smoke.cjs` and `node open-edition/sound.cjs` with Chromium.
The site has no accounts, payments, download links, backend or telemetry.
Language and trainer settings remain in browser localStorage when available.
No stored user data is included in this repository.

CSP permits only the exact inline script and style element by SHA-256 hash.
Inline style attributes are required for animated position and user colors.
Connections, forms, objects, frames, workers and remote assets are disabled.
GitHub Pages cannot set custom response headers: frame-ancestors cannot be
reliably enforced using a meta CSP and is intentionally not claimed here.
