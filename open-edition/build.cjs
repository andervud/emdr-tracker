const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const web = path.resolve(__dirname, '../web');
const req = require('node:module').createRequire(web + '/package.json');
const ts = req('typescript');
const react = req('react');
const {renderToStaticMarkup} = req('react-dom/server');
const read = p => fs.readFileSync(p, 'utf8');
const readWeb = p => read(path.join(web, 'src', p));
const at = (text, from, to) => {
  assert.equal(text.split(from).length, 2, 'Source pattern changed: ' + from.slice(0, 100));
  return text.replace(from, () => to);
};
const source = path.join(__dirname, 'strings.json');
const trainer = readWeb('components/trainer/trainer-app.tsx')
  .replace(/<div className="drawerHint">\s*\{localPreview[\s\S]*?<\/div>/, '')
  .replace(/<label className="row">\s*<span>Повторы<\/span>([\s\S]*?<\/div>)\s*<\/label>/, '<div className="row"><span>Повторы</span>$1</div>');
const compiled = ts.transpileModule(trainer, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText;
const mod = {exports:{}};
Function('require', 'module', 'exports', compiled)(req, mod, mod.exports);
const controls = renderToStaticMarkup(react.createElement(mod.exports.default, {localPreview:true}));
// Version-controlled destination keeps the documented default build reproducible.
const supportUrl = 'https://t.me/emdr_tracker/2';
const supportDialog = `<dialog id="support" aria-labelledby="supportTitle" aria-describedby="supportIntro">
  <button type="button" id="closeSupport" aria-label="Закрыть окно" autofocus>×</button>
  <h2 id="supportTitle">Поддержать проект</h2>
  <p id="supportIntro">Если тренажёр вам пригодился, расскажите о нём другим или отправьте звёзды в Telegram.</p>
  <button type="button" class="ed-choice" id="shareTrainer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 11l6-4M9 13l6 4"/></svg>
    <span id="shareLabel">Поделиться тренажёром</span>
  </button>
  <div id="manualShare" hidden><label for="trainerUrl">Скопируйте ссылку вручную</label><input id="trainerUrl" readonly value="https://andervud.github.io/emdr-tracker/"></div>
  <p id="shareStatus" role="status"></p>
  <a class="ed-choice" href="${supportUrl}" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z"/></svg>
    <span>Telegram Stars<small>Откройте пост и выберите звезду в реакциях.</small></span>
  </a>
  <p class="ed-note">Поддержка добровольна. Все функции остаются бесплатными.</p>
</dialog>`;
const heading = 'Тренажёр движений глаз';
const sub = 'Выберите одну из 11 траекторий, задайте удобную скорость и следите взглядом за шариком.';
const languages = '<span class="edition-languages"><button type="button" lang="ru" data-language="ru" aria-label="Русский">RU</button><button type="button" lang="en" data-language="en" aria-label="English">EN</button></span>';
const home = `<div class="ed-page" id="home">
<a class="ed-skip" href="#main">К содержанию</a>
<header class="ed-header"><div class="ed-headerInner"><a class="ed-brand" href="#home"><svg viewBox="0 0 40 32" width="40" height="32" fill="none" aria-hidden="true"><path d="M2 16Q20 -8 38 16Q20 40 2 16Z" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="16" r="6" fill="#df5634"/></svg>EMDR Tracker</a><nav class="ed-nav" aria-label="На этой странице"><a href="#features">Возможности</a><a href="#method">О методе</a><a href="#faq">Частые вопросы</a></nav><div class="ed-auth">${languages}</div></div></header>
<main class="ed-container" id="main">
<section class="ed-hero"><div class="ed-intro"><h1>${heading}</h1><p class="ed-lead">${sub}</p><div class="ed-actions"><button class="ed-primary" id="launchTrainer" type="button">Запустить тренажёр</button><p>Бесплатно, без регистрации</p></div></div>
<div class="ed-preview">
  <svg class="ed-scene" viewBox="0 0 600 370" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a7cecb"/><stop offset=".66" stop-color="#ffebc8"/><stop offset="1" stop-color="#f7c398"/></linearGradient>
      <linearGradient id="water" x2="0" y2="1"><stop stop-color="#ebd8b7"/><stop offset="1" stop-color="#80b4ae"/></linearGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <rect width="600" height="370" fill="url(#sky)"/>
    <circle cx="421" cy="111" r="49" fill="#fffae2"/>
    <path d="M0 130Q71 121 160 190T374 195T600 100V300H0" fill="#9cbbb1"/>
    <path d="M0 91C98 101 128 218 302 230S502 133 600 153V304H0" fill="#679993"/>
    <path d="M0 166C129 180 172 259 369 263Q509 252 600 180V300H0" fill="#397571"/>
    <path d="M0 215Q174 287 348 278T600 215V300H0" fill="#205653"/>
    <rect y="283" width="600" height="87" fill="url(#water)"/>
    <path d="M350 288h134m-116 7h90m-52 9h72m-114 10h72m-39 9h42m-35 13h35" stroke="#fff3d0" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 253Q90 284 246 294L0 307M600 262L482 293L600 296M0 336Q83 341 142 370H0M600 312Q455 335 383 370H600" fill="#133f40"/>
    <path d="M145 91q8 -1 13 6q4 -10 14 -12m17 -18q6 0 10 5q3 -7 10 -8m-91 7q6 0 9 4q3 -6 9 -7" fill="none" stroke="#285351" stroke-width="2" stroke-linecap="round"/>
    <rect width="600" height="370" filter="url(#grain)" opacity=".13"/>
    <path id="guide" d="M55 185H545" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 7"/>
    <circle id="previewDot" cx="300" cy="185" r="17" stroke="white" stroke-width="4" fill="#e74d23"/>
  </svg>
  <div class="ed-previewFooter">
    <div class="ed-paths" role="group" aria-label="Пример движения">
    ${['M2 12H30','M5 5L27 19','M16 12C-2 -12 -2 36 16 12S34 36 16 12'].map((icon,i)=>{
      const name=['Горизонтальная траектория','Диагональ','Восьмёрка'][i];
      return `<button type="button" title="${name}" aria-label="${name}" aria-pressed="${i===0}" data-path="${i}"><svg width="32" height="24" aria-hidden="true"><path d="${icon}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
    }).join('')}
    </div>
    <button class="ed-previewButton" id="previewButton" type="button">Запустить пример</button>
  </div>
</div></section>
<div class="ed-advice"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M7 21h10"/></svg><p class="ed-screenAdvice" id="screenAdvice">На телефоне можно попробовать тренажёр. Лучше открыть его на ноутбуке или мониторе и развернуть на весь экран: так у шарика будет больше места для движения, а взгляд сможет пройти более широкую траекторию.</p></div>
<section class="ed-section" id="features"><div class="ed-sectionIntro"><h2>Настройте движение в своём темпе</h2></div><dl class="ed-controls">
<div class="ed-control"><dt>Выберите траекторию</dt><dd>Шарик может двигаться из стороны в сторону, по диагонали, по кругу или восьмёркой. Всего 11 вариантов.</dd></div>
<div class="ed-control"><dt>Настройте скорость и внешний вид</dt><dd>Измените скорость, размер и цвет шарика, подберите фон. Если нужно, включите короткую паузу у края экрана.</dd></div>
<div class="ed-control"><dt>Задайте ритм</dt><dd>Включите звук, задайте число повторов или выберите, как часто будут меняться траектории.</dd></div></dl></section>
<section class="ed-method" id="method"><div class="ed-sectionIntro"><h2>Зачем в EMDR движения глаз</h2></div><div class="ed-methodBody">
<p>EMDR, или ДПДГ, — метод психотерапии, который применяют при посттравматическом стрессовом расстройстве (ПТСР). Один из элементов метода — следить взглядом за движением.</p>
<p>В лабораторных экспериментах движения глаз во время воспоминания о неприятном событии иногда снижали субъективную яркость и эмоциональность воспоминания. Это не означает, что одно только слежение за точкой лечит ПТСР.</p>
<p>Тренажёр помогает задать ритм движения глаз. Можно познакомиться с этим элементом метода или использовать приложение во время сессии со специалистом.</p>
<ul class="ed-sources"><li><a class="ed-source" href="https://pubmed.ncbi.nlm.nih.gov/38300721/">Исследование движений глаз и воспоминаний</a></li><li><a class="ed-source" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12514334/">Систематический обзор EMDR при ПТСР</a></li><li><a class="ed-source" href="https://www.nice.org.uk/guidance/ng116/chapter/Recommendations#psychological-interventions-for-adults">Клинические рекомендации NICE по ПТСР</a></li></ul></div></section>
<section class="ed-section" id="faq"><div class="ed-sectionIntro"><h2>Частые вопросы</h2></div><div class="ed-questions"><details><summary>Нужно ли что-то устанавливать?</summary><p>Нет. Просто откройте эту страницу и нажмите «Запустить тренажёр». Аккаунт не нужен.</p></details><details><summary>Как остановить движение?</summary><p>Нажмите кнопку «Пауза» на экране или пробел на клавиатуре.</p></details></div></section>
<section class="ed-section" id="about"><div class="ed-sectionIntro"><h2>О проекте</h2></div><div class="ed-aboutBody"><p>EMDR Tracker работает без рекламы и регистрации. Все функции доступны бесплатно.</p><p><button type="button" id="openSupport" aria-haspopup="dialog" aria-controls="support"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21 3.5 12C-2 5 7 0 12 6c5-6 14-1 8.5 6Z"/></svg>Поддержать проект</button></p></div></section>
</main><footer class="ed-footer"><div class="ed-footerInner"><span>EMDR Tracker</span><a href="#home">Наверх ↑</a></div></footer>${supportDialog}</div>`;
const markup = controls.replace('id="app"', 'id="app" inert aria-hidden="true"')
  .replace('<div class="hudStatus"','<button id="reopenSettings" class="hudBtn" type="button">Настройки</button><div class="hudStatus"')
  .replace('<div class="drawerBody">',`<div class="drawerBody"><div class="panelLead">
    <div class="panelStartRow">
      <button type="button" id="drawerStart" class="panelStart"><svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 4.7a.7.7 0 0 1 1.06-.6l8 5.3a.7.7 0 0 1 0 1.2l-8 5.3a.7.7 0 0 1-1.06-.6z"/></svg><span>Начать</span></button>
      <button type="button" id="drawerFullscreen" class="iconBtn" aria-label="Полный экран" title="Полный экран"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></button>
    </div>
    <div class="panelOptions"><span>Язык интерфейса</span>${languages}</div>
  </div>`)
  .replace('class="drawerHint" id="fsNote"', 'class="drawerHint" id="fsNote" hidden');
const legacyCss = readWeb('app/trainer/legacy.css').replace(/^@import[^\n]*\n/m, '');
const landingCss = readWeb('app/landing.module.css');
const extraCss = read(path.join(__dirname, 'edition.css'));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'emdr-open-'));
async function main(){
  try {
    const sourceDir=path.join(temp,'trainer');
    fs.mkdirSync(sourceDir);
    const files=['app-state','audio','color','dom','geometry','legacy-app','math','motion','normalize','render','repeat','selection','settings','state','storage'];
    for(const name of files){
      let js=readWeb('lib/trainer/'+name+'.js');
      if(name==='legacy-app'){
        js=at(js,'import { createAccessController } from "./access";','');
        js=at(js,'export function initTrainer({ localPreview = false } = {})','export function initTrainer({ onClose, tr } = {})');
        js=at(js,'const SETTINGS_KEY = "emdr.settings.v2";','const SETTINGS_KEY = "emdr.open.settings.v1";');
        js=at(js,'const SETTINGS_FALLBACK_KEY = "emdr.settings.fallback.v2";','const SETTINGS_FALLBACK_KEY = "emdr.open.settings.fallback.v1";');
        js=at(js,'const accessState = { hasAccess: null, paidUntil: null };','const accessState = { hasAccess: true };');
        js=at(js,'const hasLanding = false;', 'const hasLanding = true;');
        js=at(js,'    hasLanding,\n    resize,','    hasLanding,\n    tr,\n    onClose,\n    resize,');
        js = js.replace(/  const access = createAccessController\([\s\S]+?= access;/,'  const hasPremiumAccess = () => true;\n  const enforceFreeMode = () => {};');
        assert.ok(!js.includes('createAccessController'));
        js=at(js,`  fetchAccessState();
  window.addEventListener("pageshow", () => {
    fetchAccessState();
  });`,`  window.addEventListener("emdr-language", () => {
    ui.btnToggle.textContent = tr(runtime.running ? "Пауза" : "Начать");
    updateFullscreenState();
    updateStatus();
  });
  return openApp;`);
        js=at(js,'    ui.btnToggle.addEventListener("click", toggleRunningFromGesture);','    ui.btnToggle.addEventListener("click", toggleRunningFromGesture);\n    document.getElementById("drawerStart").addEventListener("click", toggleRunningFromGesture);\n    document.getElementById("drawerFullscreen").addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); else ensureFullscreenFromGesture(); });\n    document.getElementById("reopenSettings").addEventListener("click", () => { openDrawer(); document.getElementById("drawerStart").focus(); });');
        js=at(js,'    ui.btnClose.addEventListener("click", closeDrawer);','    ui.btnClose.addEventListener("click", () => { closeDrawer(); document.getElementById("reopenSettings").focus(); });');
        js=at(js,'      if (isTypingTarget(e.target)) return;', '      if (!document.body.classList.contains("isAppOpen") || isTypingTarget(e.target)) return;\n      if (e.code === "Space" && e.target instanceof HTMLButtonElement && e.target !== ui.btnToggle) return;');
        js=at(js,`      if (key === "tab") {
        e.preventDefault();
        cycleDirection(e.shiftKey ? -1 : 1);
        return;
      }`,`      if (key === "tab" && runtime.running && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (!e.repeat) cycleDirection(e.shiftKey ? -1 : 1);
        return;
      }`);
        js=at(js,'import { createAudioEngine } from "./audio";','import { createAudioEngine } from "./audio";\nimport { getLineKey } from "./normalize";');
        js=at(js,`    const selected = getSelectedMovements({ allowEmpty: true });
    if (!selected.length) return;
    const currentKey`,`    const picked = getSelectedMovements({ allowEmpty: true });
    const cycleAll = picked.length < 2;
    const selected = cycleAll ? ui.dirButtons.filter(btn => !btn.disabled).map(btn => {
      const mode = btn.dataset.mode;
      if (mode) return { type: "mode", mode, key: mode };
      const pair = [Number(btn.dataset.from), Number(btn.dataset.to)];
      return { type: "line", pair, key: getLineKey(pair) };
    }) : picked;
    if (!selected.length) return;
    const currentKey`);
        js=at(js,`    if (nextEntry.type === "line") {
      const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
      setLineDirection(nextEntry.pair, { resetRepeats, save, selectedDirs });
      return;
    }
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    setSpecialMode(nextEntry.mode, { resetRepeats, save, selectedModes });`,`    if (nextEntry.type === "line") {
      if (cycleAll) config.selectedModes = [];
      const selectedDirs = cycleAll ? [nextEntry.pair] : ensureSelectedDirs({ allowEmpty: true });
      setLineDirection(nextEntry.pair, { resetRepeats, save, selectedDirs });
      return;
    }
    if (cycleAll) config.selectedDirs = [];
    const selectedModes = cycleAll ? [nextEntry.mode] : ensureSelectedModes({ allowEmpty: true });
    setSpecialMode(nextEntry.mode, { resetRepeats, save, selectedModes });`);
      }
      if(name==='app-state'){
        js=at(js,'  hasLanding,\n  resize,','  hasLanding,\n  tr,\n  onClose,\n  resize,');
        js=at(js,'    ui.btnToggle.focus({ preventScroll: true });','    document.getElementById("drawerStart").focus({preventScroll:true});');
        js=at(js,'    document.body.classList.remove("isAppOpen");','    document.body.classList.remove("isAppOpen");\n    onClose?.();');
        js=at(js,'    ui.btnToggle.textContent = running ? "Пауза" : "Пробел";','    ui.btnToggle.textContent = tr(running ? "Пауза" : "Начать");');
        js=at(js,'    const hint = "Настройки доступны на паузе. Нажмите «Пробел», чтобы продолжить.";','    const hint = tr("Настройки доступны на паузе. Нажмите «Пробел», чтобы продолжить.");');
        js=at(js,'${hint}`\n      : `Полноэкранный режим: выключен (включите через кнопку «Полный экран»). ${hint}`;', '${hint}`\n      : `${tr("Полноэкранный режим: выключен (включите через кнопку «Полный экран»).")} ${hint}`;');
        js=at(js,'`Полноэкранный режим: включён. ${hint}`','`${tr("Полноэкранный режим: включён.")} ${hint}`');
        js=at(js,'    document.body.classList.toggle("isFullscreen", isFs);','    document.body.classList.toggle("isFullscreen", isFs);\n    const fsButton = document.getElementById("drawerFullscreen");\n    fsButton.hidden = !document.fullscreenEnabled;\n    const fsLabel = tr(isFs ? "Выйти из полноэкранного режима" : "Полный экран");\n    fsButton.title = fsLabel;\n    fsButton.setAttribute("aria-label", fsLabel);\n    fsButton.setAttribute("aria-pressed", String(isFs));');
        for(const [from,to] of [
          ['const running = runtime.running ? "Идёт" : "Пауза";','const running = tr(runtime.running ? "Идёт" : "Пауза");'],
          ['`линия ${','`${tr("линия")} ${'],['"восьмёрка (∞)"','tr("восьмёрка (∞)")'],['"полный круг"','tr("полный круг")'],
          ['"полукруг слева"','tr("полукруг слева")'],['"полукруг справа"','tr("полукруг справа")'],
          ['`маршрут (${runtime.waypoints.length || config.path.length} точек)`','`${tr("маршрут")} (${runtime.waypoints.length || config.path.length} ${tr("точек")})`'],
          ['`звук ${config.volume}%` : "звук выкл."','`${tr("звук")} ${config.volume}%` : tr("звук выкл.")'],
          ['`повторы ${','`${tr("повторы")} ${'],['"повторы ∞"','`${tr("повторы")} ∞`']]) js=at(js,from,to);
      }
      fs.writeFileSync(path.join(sourceDir,name+'.js'), js);
    }
    fs.copyFileSync(source,path.join(temp,'strings.json'));
    fs.copyFileSync(path.join(__dirname,'client.js'),path.join(temp,'client.js'));
    const modules = Object.create(null);
    const add = (name, filename) => {
      const js = ts.transpileModule(read(filename), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2020 }
      }).outputText;
      const body = js.replace(/require\((["'])([^"']+)\1\)/g, (_, q, spec) => {
        assert.ok(spec.startsWith('./'), 'Only local browser imports are supported: ' + spec);
        const id = path.posix.normalize(path.posix.join(path.posix.dirname(name),spec)).replace(/\.js$/, '');
        assert.ok(id === 'strings.json' || (id.startsWith('trainer/') && files.includes(id.slice(8))), 'Browser module missing: '+id);
        return 'require('+JSON.stringify(id)+')';
      });
      modules[name] = body;
    };
    for(const name of files) add('trainer/'+name,path.join(sourceDir,name+'.js'));
    add('client',path.join(temp,'client.js'));
    modules['strings.json'] = 'module.exports = '+JSON.stringify(JSON.parse(read(source)))+';';
    const wrappers = Object.entries(modules).map(([name,body])=>JSON.stringify(name)+':function(require,module,exports){\n'+body+'\n}').join(',\n');
    const script = (`(()=>{const entries={${wrappers}},cache=Object.create(null);
function require(id){if(cache[id])return cache[id].exports;if(!Object.hasOwn(entries,id))throw Error('Unknown module '+id);const m=cache[id]={exports:{}};entries[id](require,m,m.exports);return m.exports;}require('client');})();`)
      .replace(/<\/script/gi,'<\\/script');
    const css=legacyCss+'\n'+landingCss+'\n'+extraCss;
    const hash=text=>createHash('sha256').update(text).digest('base64');
    const csp="default-src 'none'; script-src 'sha256-"+hash(script)+"'; script-src-attr 'none'; style-src 'unsafe-inline'; style-src-elem 'sha256-"+hash(css)+"'; style-src-attr 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'";
    const notice=read(path.join(__dirname,'../licenses/react-LICENSE.txt'));
    assert.ok(!notice.includes('-->'));
    const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Тренажёр движений глаз | EMDR Tracker</title><meta name="description" content="Бесплатный онлайн-тренажёр движений глаз. Выберите одну из 11 траекторий, настройте скорость и следите взглядом за шариком. Без установки и регистрации."><style>'+css+'</style></head><body>'+home+markup+'<script>'+script+'</script><!--\nReact / React DOM used to generate static markup (no React runtime shipped).\n'+notice+'\n--></body></html>';
    const out=path.join(__dirname,'dist');
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'index.html'),html);
    const docs=path.join(__dirname,'../docs');
    fs.mkdirSync(docs,{recursive:true});
    fs.writeFileSync(path.join(docs,'index.html'),html);
    fs.writeFileSync(path.join(docs,'.nojekyll'),'');
    console.log('Built website: '+Buffer.byteLength(html)+' bytes');
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
