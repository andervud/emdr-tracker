import en from './strings.json';
import { initTrainer } from './trainer/legacy-app.js';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const key = 'emdr.open.language';
const valid = lang => lang === 'ru' || lang === 'en';
function preferredLanguage() {
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) return saved;
  } catch {}
  for(const locale of (navigator.languages?.length ? navigator.languages : [navigator.language])) {
    const lang = String(locale).toLowerCase().split(/[-_]/)[0];
    if(valid(lang)) return lang;
  }
  return 'en';
}
let language = preferredLanguage();
const tr = text => language === 'en' ? (en[text] ?? text) : text;
const textNodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
  acceptNode(node) {
    return node.parentElement.closest('script,style') || !/[А-Яа-яЁё]/.test(node.data)
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  }
});
function canonical(text) { return text.trim().replace(/\s+/gu,' '); }
while(walker.nextNode()) {
  const node=walker.currentNode, phrase=canonical(node.data);
  if (Object.hasOwn(en,phrase)) textNodes.push([node,node.data,phrase]);
}
const attributes = [];
for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')) {
  for(const name of ['title','aria-label','placeholder']) {
    const value=el.getAttribute(name);
    if(value && Object.hasOwn(en,canonical(value))) attributes.push([el,name,value,canonical(value)]);
  }
}
const preview = $('previewDot'), playButton = $('previewButton');
let playing = false, reopenTrainer;
const guide = $('guide');
const paths = ['M55 185H545','M65 85L535 285','M300 185C-10 -90 -10 460 300 185S610 460 300 185'];
let frame, lastTime, elapsed = 0, pathIndex = 0;
function drawPreview(now) {
  if (lastTime !== undefined) elapsed += now - lastTime;
  lastTime = now;
  const phase = elapsed * Math.PI / 2000;
  const fraction = pathIndex === 2 ? (elapsed % 6000) / 6000 : (1 + Math.sin(phase)) / 2;
  const point = guide.getPointAtLength(guide.getTotalLength() * fraction);
  preview.setAttribute('cx',point.x);
  preview.setAttribute('cy',point.y);
  if (playing) frame = requestAnimationFrame(drawPreview);
}
const choices = document.querySelectorAll('[data-path]');
for (const choice of choices) choice.addEventListener('click',()=>{
  for (const button of choices) button.setAttribute('aria-pressed',String(button === choice));
  pathIndex = Number(choice.dataset.path);
  guide.setAttribute('d',paths[pathIndex]);
  elapsed = 0;
  updatePreview();
});
function updatePreview() {
  cancelAnimationFrame(frame);
  lastTime = undefined;
  if (!$('home').hidden) drawPreview(performance.now());
  preview.dataset.playing = String(playing);
  playButton.textContent = tr(playing ? 'Остановить пример' : 'Запустить пример');
  playButton.setAttribute('aria-pressed',String(playing));
}
function applyLanguage() {
  root.lang=language;
  document.title=tr('Тренажёр движений глаз')+' | EMDR Tracker';
  for(const [node,original,phrase] of textNodes) {
    if(node.isConnected) node.data=language==='ru' ? original : original.replace(/\S[\s\S]*\S|\S/u,tr(phrase));
  }
  for(const [el,name,original,phrase] of attributes) el.setAttribute(name,language==='ru'?original:tr(phrase));
  for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed',String(button.dataset.language===language));
  updatePreview();
  window.dispatchEvent(new Event('emdr-language'));
}
for(const button of document.querySelectorAll('[data-language]')) button.addEventListener('click',()=>{
  language=button.dataset.language;
  try {localStorage.setItem(key,language);} catch {}
  applyLanguage();
});
playButton.addEventListener('click',()=>{playing=!playing;updatePreview();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;updatePreview();}});
$('launchTrainer').addEventListener('click',()=>{
  playing=false;
  updatePreview();
  $('home').hidden=true;
  $('app').inert=false;
  $('app').removeAttribute('aria-hidden');
  if(reopenTrainer) reopenTrainer();
  else {
    const themeKey = 'emdr.open.theme';
    try {document.body.classList.toggle('theme-light',localStorage.getItem(themeKey)==='light');} catch {}
    $('btnThemeToggle').addEventListener('click',()=>{
      const light = document.body.classList.toggle('theme-light');
      try {localStorage.setItem(themeKey,light?'light':'dark');} catch {}
    });
    reopenTrainer=initTrainer({tr,onClose(){
      $('app').inert=true;
      $('app').setAttribute('aria-hidden','true');
      $('home').hidden=false;
      $('launchTrainer').focus({preventScroll:true});
    }});
  }
});
for(const button of document.querySelectorAll('.edition-languages')) button.setAttribute('role','group');
applyLanguage();
