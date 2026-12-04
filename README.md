# EMDR Tracker

Русскоязычный и англоязычный инструмент визуальной стимуляции. Все 11 траекторий доступны без аккаунта. Подходит для знакомства с этим элементом EMDR или использования во время сессии со специалистом. Не заменяет психотерапию.

## Использование

Откройте сайт в браузере и нажмите «Запустить тренажёр». В настройках тренажёра можно менять траекторию, скорость, размер и цвет точки, звук и число повторов. Пауза доступна на экране и по клавише пробела.

## Сборка

С Node.js 20.9 или новее выполните:

```sh
npm --prefix web ci --ignore-scripts --no-audit --no-fund
node open-edition/build.cjs
node open-edition/smoke.cjs
node open-edition/sound.cjs
```

Для тестов нужен Chromium. Можно использовать системный или установить Playwright Chromium командой `node web/node_modules/playwright/cli.js install chromium`. Результат сборки: `index.html` в `open-edition/dist/`. Для своего сайта достаточно перенести этот файл на статический хостинг; для запуска конечным пользователем сборочные инструменты не нужны.

## English

A free visual stimulation tool with Russian and English interfaces and 11 motion paths. Open the website and select Open trainer. Select Pause or press Space at any time. No account or installation is needed. This tool is not a substitute for therapy.

## Hosting and licenses

GitHub Pages source: `main:/docs`. Serve only `docs/`.
The build writes `docs/index.html` and an empty `docs/.nojekyll`.
To repeat the browser checks against a hosted site, set `EMDR_TEST_URL` to its
full URL when running the smoke and sound checks.

Original project code is MIT licensed; third-party licenses remain unchanged.
See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and
[source provenance](PROVENANCE.md). The delivered page has a hash-based CSP.
Inline style attributes support animated position and custom colors; remote
connections, forms, frames, objects and workers are blocked. GitHub Pages
cannot enforce a custom frame-ancestors header through a meta tag.
