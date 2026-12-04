# Website build

From the repository root: `npm --prefix web ci --ignore-scripts --no-audit --no-fund`,
then `node open-edition/build.cjs`. Output is docs/index.html (also copied to
open-edition/dist/index.html for tests). Deploy only docs/ via main:/docs.

Run `node open-edition/smoke.cjs` and `node open-edition/sound.cjs` with Chromium.
The site has no accounts, payment forms, download links, backend or telemetry.
Optional support opens a plain external link to the confirmed Telegram post
https://t.me/emdr_tracker/2 only after a click. No Telegram resources are loaded
by the site. The destination is version-controlled as supportUrl in build.cjs;
no environment variable is required to reproduce the published default build.
Language and trainer settings remain in browser localStorage when available.
No stored user data is included in this repository.

CSP permits only the exact inline script and style element by SHA-256 hash.
Inline style attributes are required for animated position and user colors.
Connections, forms, objects, frames, workers and remote assets are disabled.
GitHub Pages cannot set custom response headers: frame-ancestors cannot be
reliably enforced using a meta CSP and is intentionally not claimed here.
