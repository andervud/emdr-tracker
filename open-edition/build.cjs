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
const supportLink = `<a class="ed-support" data-support-link href="${supportUrl}" target="_blank" rel="noopener noreferrer">Поддержать проект</a>`;
const heading = 'Тренажёр движений глаз';
const sub = 'Следите взглядом за шариком на экране. Настройте его скорость, размер и траекторию.';
const languages = '<span class="edition-languages"><button type="button" lang="ru" data-language="ru" aria-label="Русский">RU</button><button type="button" lang="en" data-language="en" aria-label="English">EN</button></span>';
const home = `<div class="ed-page" id="home">
<a class="ed-skip" href="#main">К содержанию</a>
<header class="ed-header"><div class="ed-headerInner"><a class="ed-brand" href="#home"><svg viewBox="0 0 32 20" fill="none" width="32" height="20" aria-hidden="true"><path d="M2 10h28" stroke="currentColor" stroke-width="1.5"/><circle cx="19" cy="10" r="5" fill="currentColor"/></svg>EMDR Tracker</a><nav class="ed-nav" aria-label="На этой странице"><a href="#features">Возможности</a><a href="#method">О методе</a></nav><div class="ed-auth">${languages}</div></div></header>
<main class="ed-container" id="main">
<section class="ed-hero"><div class="ed-intro"><h1>${heading}</h1><p class="ed-lead">${sub}</p><div class="ed-actions"><button class="ed-primary" id="launchTrainer" type="button">Запустить тренажёр</button><p>Бесплатно, без регистрации</p><p class="ed-screenAdvice" id="screenAdvice">На телефоне можно попробовать тренажёр. Лучше открыть его на ноутбуке или мониторе и развернуть на весь экран: так у шарика будет больше места для движения, а взгляд сможет пройти более широкую траекторию.</p></div></div>
<div class="ed-preview"><div class="ed-previewHeader"><span class="ed-previewTitle">Пример движения</span></div><div class="ed-previewField"><svg viewBox="0 0 500 174" aria-hidden="true"><path class="ed-guide" d="M39 87 H461"/><path class="ed-measure" d="M39 78 V96 M250 81 V93 M461 78 V96"/><circle class="ed-marker" id="previewDot" cx="250" cy="87" r="13"/></svg></div><div class="ed-previewFooter"><span>Горизонтальная траектория</span><button class="ed-previewButton" id="previewButton" type="button">Запустить пример</button></div></div></section>
<section class="ed-section" id="features"><div class="ed-sectionIntro"><h2>Настройте движение в своём темпе</h2></div><dl class="ed-controls">
<div class="ed-control"><dt>Выберите траекторию</dt><dd>Шарик может двигаться из стороны в сторону, по диагонали, по кругу или восьмёркой. Всего 11 вариантов.</dd></div>
<div class="ed-control"><dt>Настройте скорость и внешний вид</dt><dd>Измените скорость, размер и цвет шарика, подберите фон. Если нужно, включите короткую паузу у края экрана.</dd></div>
<div class="ed-control"><dt>Задайте ритм</dt><dd>Включите звук, задайте число повторов или выберите, как часто будут меняться траектории.</dd></div></dl></section>
<section class="ed-method" id="method"><div class="ed-sectionIntro"><h2>Зачем в EMDR движения глаз</h2></div><div class="ed-methodBody">
<p>EMDR, или ДПДГ, — метод психотерапии, который применяют при посттравматическом стрессовом расстройстве (ПТСР). Один из элементов метода — следить взглядом за движением.</p>
<p>В лабораторных экспериментах движения глаз во время воспоминания о неприятном событии иногда снижали субъективную яркость и эмоциональность воспоминания. Это не означает, что одно только слежение за точкой лечит ПТСР.</p>
<p>Тренажёр помогает задать ритм движения глаз. Можно познакомиться с этим элементом метода или использовать приложение во время сессии со специалистом.</p>
<ul class="ed-sources"><li><a class="ed-source" href="https://pubmed.ncbi.nlm.nih.gov/38300721/">Исследование движений глаз и воспоминаний</a></li><li><a class="ed-source" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12514334/">Систематический обзор EMDR при ПТСР</a></li><li><a class="ed-source" href="https://www.nice.org.uk/guidance/ng116/chapter/Recommendations#psychological-interventions-for-adults">Клинические рекомендации NICE по ПТСР</a></li></ul></div></section>
<section class="ed-section"><div class="ed-sectionIntro"><h2>Частые вопросы</h2></div><div class="ed-questions"><details><summary>Нужно ли что-то устанавливать?</summary><p>Нет. Просто откройте эту страницу и нажмите «Запустить тренажёр». Аккаунт не нужен.</p></details><details><summary>Как остановить движение?</summary><p>Нажмите кнопку «Пауза» на экране или пробел на клавиатуре.</p></details></div></section>
<section class="ed-section" id="about"><div class="ed-sectionIntro"><h2>О проекте</h2></div><div class="ed-aboutBody"><p>Все возможности тренажёра бесплатны. Поддержка в Telegram добровольная и не влияет на доступ.</p><p>${supportLink}</p></div></section>
</main><footer class="ed-footer"><div class="ed-footerInner"><span>EMDR Tracker</span>${supportLink}</div></footer></div>`;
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
const landingCss = readWeb('app/landing.module.css').replace(/\.([a-zA-Z][\w-]*)/g, '.ed-$1');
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
    const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>EMDR Tracker</title><style>'+css+'</style></head><body>'+home+markup+'<script>'+script+'</script><!--\nReact / React DOM used to generate static markup (no React runtime shipped).\n'+notice+'\n--></body></html>';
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
