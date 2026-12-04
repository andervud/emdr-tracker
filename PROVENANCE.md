# Source and asset provenance

This isolated release derives from the project owner's EMDR Tracker sources.
The prepared open-edition snapshot was e9d22e6; its clean build matched the
approved website candidate byte for byte (SHA-256
86c466bcb6513edbc3f74b3ccba1388322b6241d4f3a95caf39fa9302de26c5a).
The project snapshot records andervud/emdr at
5588b42c50f3ad93f1cace19da623fbe70c7245d as the original source. No original
repository history, credentials, database, backup, local settings or backend
files are included here. This repository starts with a single new root commit.

The website uses project SVG/CSS shapes, system fonts and synthesized Web Audio.
No stock media, downloaded sounds, external font or browser runtime dependency
is included. Review found no third-party attribution in the supplied original
UI/trainer sources. MIT is scoped to original project code as authorized for
the open release; third-party notices remain under their original licenses.
See THIRD_PARTY_NOTICES.md and licenses/.

Publication hardening adds hash-based CSP, a referrer policy and React's
attribution notice. At initial publication, script and stylesheet contents matched
the approved candidate. Later updates add bilingual viewing advice while retaining hash-based
CSP. README screenshots are genuine Chromium captures in a fresh browser
context, with default demo settings and no personal data. The optional support link uses the owner-confirmed public Telegram post
https://t.me/emdr_tracker/2. Its fixed destination is version-controlled in the
build, so the default documented build remains reproducible. No external widget
or payment code is included. Only docs/ is intended for GitHub Pages; build and test tools stay outside
that directory. Browser preferences are created locally when the visitor uses
the app, and no visitor data is bundled in the release.
