# EMDR Tracker

**[Запустить тренажёр онлайн →](https://andervud.github.io/emdr-tracker/)** — бесплатно, без установки и регистрации.

EMDR Tracker — тренажёр движений глаз, который работает прямо в браузере. Выберите одну из 11 траекторий, задайте удобную скорость и следите взглядом за шариком на экране.

Тренажёр помогает познакомиться с одним из элементов EMDR. Его также можно использовать на сессии со специалистом. Он не заменяет психотерапию.

## Как начать

1. Нажмите «Запустить тренажёр». На главной странице можно предварительно попробовать три траектории.
2. Выберите траекторию и скорость. При желании измените размер и цвет шарика, включите звук или задайте число повторов.
3. Нажмите «Начать». Чтобы остановить движение, нажмите «Пауза» или клавишу пробела.

Тренажёр работает и на телефоне. Для более широкой траектории откройте его на большом экране и нажмите значок полноэкранного режима рядом с кнопкой «Начать».

## Скриншоты

![Запущенный тренажёр: шарик движется по экрану / The trainer running on a desktop screen](assets/screenshots/trainer-running.jpg)

![Настройки траекторий, повторов, скорости и оформления / Desktop trainer settings](assets/screenshots/trainer-settings.jpg)

## English

**[Open the trainer online →](https://andervud.github.io/emdr-tracker/)** — free, with no installation or account needed.

EMDR Tracker is an eye movement trainer that runs in your browser. Choose one of 11 paths, set a comfortable speed and follow the ball with your eyes.

You can explore one element of EMDR or use the trainer during a session with a professional. It is not a substitute for therapy.

### Getting started

1. Select **Open trainer**. You can preview three paths on the home page first.
2. Choose a path and speed. You can also adjust the ball’s size and colour, enable sound or set a repetition count.
3. Select **Start**. To pause, select **Pause** or press the space bar.

You can use the trainer on a phone. For a wider path, use a larger screen and select the full-screen icon next to **Start**.

## Поддержка / Support

[Поддержать проект](https://andervud.github.io/emdr-tracker/#about) можно, поделившись ссылкой на тренажёр или отправив звёзды в Telegram. Все функции остаются бесплатными.

[Support the project](https://andervud.github.io/emdr-tracker/#about) by sharing the trainer or sending Telegram Stars. All features remain free.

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

The confirmed support destination `https://t.me/emdr_tracker/2` is version-controlled as `supportUrl` in `open-edition/build.cjs`. The default build includes the same support dialog as the published site, without environment variables. No Telegram script, widget or request runs on page load.

To repeat browser checks against the hosted site, set `EMDR_TEST_URL=https://andervud.github.io/emdr-tracker/` when running the smoke and sound checks.

## Лицензии / Licenses

Original project code is MIT licensed; third-party licenses remain unchanged. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [source provenance](PROVENANCE.md).

The delivered page has a hash-based CSP. Inline style attributes support animated position and custom colours; remote connections, forms, frames, objects and workers are blocked. GitHub Pages cannot enforce a custom frame-ancestors header through a meta tag.
