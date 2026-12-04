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
function updatePreview() {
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
    $('btnThemeToggle').addEventListener('click',()=>document.body.classList.toggle('theme-light'));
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
