# Third-party notices

The MIT license in LICENSE applies only to original EMDR Tracker project code.
It does not replace third-party licenses. Exact notices are preserved in licenses/.

React 19.2.3 and React DOM 19.2.3 (MIT) render HTML at build time. The generated
HTML includes their copyright and MIT notice. No React browser runtime is shipped.
Scheduler 0.27.0 (MIT) is a React DOM build dependency.
TypeScript 5.9.3 (Apache-2.0) transpiles local sources at build time.
@playwright/test, playwright and playwright-core 1.58.0 (Apache-2.0) are test tools.
Their distributions are not committed or served by GitHub Pages. The optional
macOS-only fsevents 2.3.2 package (MIT) is recorded in the npm lockfile but is
not installed on Linux or included in the site.

Dependency downloads are pinned by version and integrity in web/package-lock.json.
No external font, image, audio sample or script is loaded by the site. The UI uses
system fonts, locally authored SVG/CSS shapes and synthesized Web Audio tones.
