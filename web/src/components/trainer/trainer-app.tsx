import type { CSSProperties } from "react";

const repeatSegmentStyle: CSSProperties = { "--segments": 3 } as CSSProperties;

export default function TrainerApp({ localPreview = false }: { localPreview?: boolean }) {
  return (
    <div className="app" id="app">
      <div className="stageWrap" id="stageWrap">
        <canvas id="stage" aria-label="Анимация движения шарика" />
        <div className="pauseHint" id="pauseHint" aria-hidden="true">
          Пауза
        </div>

        <div className="hud" aria-label="Управление">
          <button id="btnToggle" className="hudBtn hudBtnPrimary" type="button">
            Начать
          </button>
          <button id="btnFullscreen" className="hudBtn" type="button">
            Полный экран
          </button>
          <div className="hudStatus" id="status" aria-live="polite" />
          <button
            id="btnBack"
            className="hudBtn hudBtnBack"
            type="button"
            aria-label="Назад на лендинг"
          >
            ← Назад
          </button>
        </div>

        <div className="kbdHint" aria-hidden="true">
          <span className="kbd">Space</span> пробел/пауза ·{" "}
          <span className="kbd">R</span> сброс · <span className="kbd">↑/↓</span> скорость ·{" "}
          <span className="kbd">F</span> полный экран
        </div>
      </div>

      <div className="backdrop" id="backdrop" hidden />

      <aside className="drawer" id="drawer" aria-label="Настройки" hidden>
        <div className="drawerHeader">
          <div className="drawerHeadText">
            <button id="btnBackDrawer" className="iconBtn" type="button" aria-label="На главную" title="На главную">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 6-6 6 6 6M6 12h12" /></svg>
            </button>
            <h2 className="drawerTitle">Настройки</h2>
          </div>
          <div className="drawerHeaderActions">
            <button
              id="btnThemeToggle"
              className="iconBtn"
              type="button"
              aria-label="Сменить тему"
              title="Сменить тему"
              onClick={() => document.body.classList.toggle('theme-light')}
            >
              <svg className="themeMoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
              <svg className="themeSun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            </button>
            <button id="btnClose" className="iconBtn" type="button" aria-label="Скрыть настройки" title="Скрыть настройки">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
            </button>
          </div>
        </div>

        <div className="drawerBody">
          <div className="drawerHint" id="fsNote" />
          <div className="drawerHint">
            {localPreview
              ? "Локальный тестовый режим: все настройки тренажёра доступны без покупки."
              : "Бесплатный режим включает центральную горизонталь. Премиум открывает все маршруты и гибкие комбинации направлений."}
          </div>

          <fieldset className="fieldset">
            <div className="dirGrid" id="dirGrid" role="group" aria-label="Выбор направления">
              <button
                className="dirBtn"
                type="button"
                data-from="1"
                data-to="4"
                aria-pressed="false"
                title="Диагональ ↗︎ (1↔4)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="14" y1="86" x2="86" y2="14" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="5"
                data-to="2"
                aria-pressed="false"
                title="Диагональ ↘︎ (5↔2)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="14" y1="14" x2="86" y2="86" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="0"
                data-to="3"
                aria-pressed="false"
                title="Горизонталь по центру (0↔3)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="10" y1="50" x2="90" y2="50" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="5"
                data-to="4"
                aria-pressed="false"
                title="Горизонталь сверху (5↔4)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="10" y1="18" x2="90" y2="18" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="1"
                data-to="2"
                aria-pressed="false"
                title="Горизонталь снизу (1↔2)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="10" y1="82" x2="90" y2="82" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="5"
                data-to="1"
                aria-pressed="false"
                title="Вертикаль слева (5↔1)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="18" y1="10" x2="18" y2="90" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-from="4"
                data-to="2"
                aria-pressed="false"
                title="Вертикаль справа (4↔2)"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <line x1="82" y1="10" x2="82" y2="90" stroke="#101010" strokeWidth="10" />
                </svg>
              </button>
              <button className="dirBtn" type="button" data-mode="figure8" aria-pressed="false" title="Восьмёрка (∞)">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <path
                    d="M24 50 C24 30 42 30 50 50 C58 70 76 70 76 50 C76 30 58 30 50 50 C42 70 24 70 24 50"
                    fill="none"
                    stroke="#101010"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button className="dirBtn" type="button" data-mode="arc-left" aria-pressed="false" title="Полукруг слева">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <path
                    d="M50 16 A34 34 0 0 0 50 84"
                    fill="none"
                    stroke="#101010"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                className="dirBtn"
                type="button"
                data-mode="arc-right"
                aria-pressed="false"
                title="Полукруг справа"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <path
                    d="M50 16 A34 34 0 0 1 50 84"
                    fill="none"
                    stroke="#101010"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button className="dirBtn" type="button" data-mode="circle" aria-pressed="false" title="Полный круг">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <rect x="8" y="8" width="84" height="84" rx="10" fill="#bdbdbd" />
                  <circle cx="50" cy="50" r="34" fill="none" stroke="#101010" strokeWidth="9" />
                </svg>
              </button>
            </div>
            <div className="helpText">
              {localPreview
                ? "Изначально выбраны все 11. Нажмите на значок, чтобы убрать или вернуть траекторию. Во время движения: Tab вперёд, Shift + Tab назад."
                : "Клик — включить или снять траекторию. Закрытые маршруты доступны после оплаты."}
            </div>
          </fieldset>

          <fieldset className="fieldset">
            <legend>Повторы и таймер</legend>

            <label className="row">
              <span>Повторы</span>
              <div
                className="segmented"
                id="repeatSegment"
                role="group"
                aria-label="Повторы и таймер"
                style={repeatSegmentStyle}
              >
                <label id="repeatCountWrap" className="segmentInput segmentInput--count">
                  <input
                    id="repeatCount"
                    type="number"
                    min="1"
                    max="999"
                    step="1"
                    aria-label="Количество повторов"
                  />
                </label>
                <button
                  id="repeatInfinity"
                  className="segmentBtn"
                  type="button"
                  aria-pressed="false"
                  title="Бесконечное движение"
                >
                  ∞
                </button>
                <label id="repeatTimerWrap" className="segmentInput segmentInput--timer">
                  <input id="switchInterval" type="number" min="0" step="0.5" aria-label="Таймер, минуты" />
                </label>
              </div>
            </label>

            <div className="helpText">
              Режим: число, ∞ или таймер (мин). 0 — отключает таймер. Для быстрых правок — клавиши ↑/↓.
            </div>
          </fieldset>

          <fieldset className="fieldset">
            <legend>Скорость и вид</legend>

            <div className="row">
              <span>Скорость</span>
              <div className="toggleGroup" id="speedGroup" role="group" aria-label="Скорость">
                <button className="toggleBtn" type="button" data-value="800">1</button>
                <button className="toggleBtn" type="button" data-value="1100">2</button>
                <button className="toggleBtn" type="button" data-value="1400">3</button>
              </div>
            </div>

            <div className="row">
              <span>Размер шарика</span>
              <div className="toggleGroup" id="radiusGroup" role="group" aria-label="Размер шарика">
                <button className="toggleBtn" type="button" data-value="30">1</button>
                <button className="toggleBtn" type="button" data-value="40">2</button>
                <button className="toggleBtn" type="button" data-value="50">3</button>
              </div>
            </div>

            <label className="row">
              <span>Пауза по краям</span>
              <input id="edgeHold" type="checkbox" />
            </label>

            <label className="row">
              <span>3D‑эффект шарика</span>
              <input id="ball3d" type="checkbox" />
            </label>

            <div className="colorPresetsSection">
              <span className="colorPresetsLabel">Готовые цветовые схемы</span>
              <div className="colorPresets" id="colorPresets" role="group" aria-label="Цветовые схемы">
                <button
                  className="colorPresetBtn"
                  type="button"
                  data-bg="#1a1a2e"
                  data-ball="#f0c58a"
                  title="Классика — тёмный фон, тёплый золотой шарик"
                >
                  <span className="colorPresetSwatch">
                    <span className="colorPresetBg" style={{ background: "#1a1a2e" }} />
                    <span className="colorPresetBall" style={{ background: "#f0c58a" }} />
                  </span>
                  <span className="colorPresetName">Классика</span>
                </button>
                <button
                  className="colorPresetBtn"
                  type="button"
                  data-bg="#0a1628"
                  data-ball="#2dd4bf"
                  title="Океан — глубокий синий фон, бирюзовый шарик"
                >
                  <span className="colorPresetSwatch">
                    <span className="colorPresetBg" style={{ background: "#0a1628" }} />
                    <span className="colorPresetBall" style={{ background: "#2dd4bf" }} />
                  </span>
                  <span className="colorPresetName">Океан</span>
                </button>
                <button
                  className="colorPresetBtn"
                  type="button"
                  data-bg="#1e1b3a"
                  data-ball="#c4b5fd"
                  title="Сумерки — тёмный фиолетовый фон, лавандовый шарик"
                >
                  <span className="colorPresetSwatch">
                    <span className="colorPresetBg" style={{ background: "#1e1b3a" }} />
                    <span className="colorPresetBall" style={{ background: "#c4b5fd" }} />
                  </span>
                  <span className="colorPresetName">Сумерки</span>
                </button>
                <button
                  className="colorPresetBtn"
                  type="button"
                  data-bg="#0d2b2b"
                  data-ball="#fb923c"
                  title="Бирюза — тёмный бирюзовый фон, тёплый оранжевый шарик"
                >
                  <span className="colorPresetSwatch">
                    <span className="colorPresetBg" style={{ background: "#0d2b2b" }} />
                    <span className="colorPresetBall" style={{ background: "#fb923c" }} />
                  </span>
                  <span className="colorPresetName">Бирюза</span>
                </button>
                <button
                  className="colorPresetBtn"
                  type="button"
                  data-bg="#f0f0e8"
                  data-ball="#334155"
                  title="Минимализм — светлый фон, тёмный шарик"
                >
                  <span className="colorPresetSwatch">
                    <span className="colorPresetBg" style={{ background: "#f0f0e8" }} />
                    <span className="colorPresetBall" style={{ background: "#334155" }} />
                  </span>
                  <span className="colorPresetName">Минимализм</span>
                </button>
              </div>
            </div>

            <label className="row">
              <span>Цвет фона</span>
              <input id="bgColor" type="color" />
            </label>

            <label className="row">
              <span>Цвет шарика</span>
              <input id="ballColor" type="color" />
            </label>
          </fieldset>

          <fieldset className="fieldset">
            <legend>Звук</legend>

            <label className="row">
              <span>Звуковой маркер</span>
              <input id="sound" type="checkbox" />
            </label>

            <label className="row">
              <span>Громкость</span>
              <div className="range">
                <input id="volume" type="range" min="0" max="100" step="1" />
                <output id="volumeOut" />
              </div>
            </label>

            <div className="row">
              <span>Проверка</span>
              <button id="btnTestSound" className="btnSmall" type="button">
                Тест звука
              </button>
            </div>
            <p id="soundTestStatus" className="helpText" role="status" />
            <div className="helpText">
              Если звука не слышно: проверьте громкость устройства/вкладки и что не включён беззвучный режим.
            </div>
          </fieldset>

          <details className="disclaimer">
            <summary>Важно: безопасность</summary>
            <ul>
              <li>Это учебный/помогающий инструмент, а не медицинское устройство.</li>
              <li>
                Если появляются неприятные ощущения (головокружение, тошнота, перенапряжение) — остановитесь и сделайте
                паузу.
              </li>
              <li>При работе с травмой лучше опираться на специалиста.</li>
            </ul>
          </details>
        </div>
      </aside>
    </div>
  );
}
