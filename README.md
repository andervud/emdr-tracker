# EMDR Tracker

**[Запустить тренажёр онлайн →](https://andervud.github.io/emdr-tracker/)** — бесплатно, без установки и регистрации.

На телефоне можно попробовать тренажёр. Лучше открыть его на ноутбуке или мониторе и развернуть на весь экран: так у шарика будет больше места для движения, а взгляд сможет пройти более широкую траекторию.

Русскоязычный и англоязычный инструмент визуальной стимуляции с 11 траекториями. Подходит для знакомства с этим элементом EMDR или использования во время сессии со специалистом. Не заменяет психотерапию.

## Использование

Откройте сайт и нажмите «Запустить тренажёр». Настройте траекторию, скорость, размер и цвет шарика, звук и число повторов. Для полного экрана нажмите значок рядом с кнопкой «Начать». Пауза доступна на экране и по клавише пробела. Смартфоны поддерживаются: рекомендация о большем экране касается удобства просмотра.

## Скриншоты / Screenshots

Реальные кадры из Chromium, 1440 × 900, с настройками по умолчанию и без личных данных.
Actual Chromium captures at 1440 × 900 with default settings and no personal data.

**Движение шарика / Trainer running**

![Запущенный тренажёр: шарик движется по экрану / The trainer running on a desktop screen](assets/screenshots/trainer-running.jpg)

**Настройки / Settings**

![Настройки траекторий, повторов, скорости и оформления / Desktop trainer settings](assets/screenshots/trainer-settings.jpg)

## English

**[Open the trainer online →](https://andervud.github.io/emdr-tracker/)** — free, with no installation or account needed.

You can try the trainer on a phone. For a more comfortable view, open it on a laptop or monitor in full screen: the ball will have more room to move, and your eyes can follow a wider path.

A visual stimulation tool with Russian and English interfaces and 11 motion paths. Open the website and select **Open trainer**. Adjust the path, speed, ball size and colours, sound and repetitions. Use the full-screen icon next to **Start** for a larger view. Select **Pause** or press Space at any time. Phones remain supported; the larger-screen advice is about viewing comfort. This tool is not a substitute for therapy.

## Поддержка / Support

Все возможности остаются бесплатными. [Поддержать проект в Telegram](https://t.me/emdr_tracker/2) можно добровольно; это не влияет на доступ.
All features remain free. [Support the project on Telegram](https://t.me/emdr_tracker/2) is optional and does not affect access.

## Для разработчиков / For developers

Для запуска тренажёра достаточно ссылки выше. Следующие команды нужны только для сборки и проверки исходников.
Use the link above to run the trainer. The commands below are for building and testing the source only.

С Node.js 20.9 или новее / With Node.js 20.9 or later:

```sh
npm --prefix web ci --ignore-scripts --no-audit --no-fund
node open-edition/build.cjs
node open-edition/smoke.cjs
node open-edition/sound.cjs
```

Для тестов нужен Chromium. Можно использовать системный или установить Playwright Chromium командой `node web/node_modules/playwright/cli.js install chromium`.
The browser checks require Chromium, either installed on the system or through Playwright.

GitHub Pages source: `main:/docs`. The build writes `docs/index.html`, an empty `docs/.nojekyll` and a test copy in `open-edition/dist/`. Only `docs/` is served as the website. README screenshots stay in `assets/screenshots/` and are not loaded by the trainer.

The confirmed support destination `https://t.me/emdr_tracker/2` is version-controlled as `supportUrl` in `open-edition/build.cjs`. The default build includes the same plain links as the published site, without environment variables. No Telegram script, widget or request runs on page load.

To repeat browser checks against the hosted site, set `EMDR_TEST_URL=https://andervud.github.io/emdr-tracker/` when running the smoke and sound checks.

## Лицензии / Licenses

Original project code is MIT licensed; third-party licenses remain unchanged. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [source provenance](PROVENANCE.md).

The delivered page has a hash-based CSP. Inline style attributes support animated position and custom colours; remote connections, forms, frames, objects and workers are blocked. GitHub Pages cannot enforce a custom frame-ancestors header through a meta tag.
