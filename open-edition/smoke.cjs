const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('../web/node_modules/@playwright/test');
const executablePath = process.env.CHROMIUM || (require('node:fs').existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const file = process.env.EMDR_TEST_URL || pathToFileURL(path.resolve(__dirname,'dist/index.html')).href;
(async () => {
  const browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  try {
    for(const [locale,expected,viewport] of [['ru-RU','ru',{width:390,height:844}],['en-US','en',{width:1440,height:900}],['de-DE','en',{width:320,height:680}]]) {
      const context=await browser.newContext({locale,viewport,offline:!process.env.EMDR_TEST_URL});
      const p=await context.newPage(), requests=[], errors=[]; p.setDefaultTimeout(5000);
      p.on('request',req=>{if(/^https?:/.test(req.url()) && !(req.isNavigationRequest() && req.frame() === p.mainFrame() && req.url() === file)) requests.push(req.url());});
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(()=>{window.cspViolations=[];document.addEventListener('securitypolicyviolation',e=>window.cspViolations.push(e.effectiveDirective));});
      await p.goto(file);
      assert.equal(await p.locator('html').getAttribute('lang'),expected);
      assert.equal(await p.locator('h1').innerText(),expected==='ru'?'Тренажёр движений глаз':'Eye movement trainer');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await p.locator('#screenAdvice').innerText(),expected==='ru'?"На телефоне можно попробовать тренажёр. Лучше открыть его на ноутбуке или мониторе и развернуть на весь экран: так у шарика будет больше места для движения, а взгляд сможет пройти более широкую траекторию.":"You can try the trainer on a phone. For a more comfortable view, open it on a laptop or monitor in full screen: the ball will have more room to move, and your eyes can follow a wider path.");
      assert.equal(await p.locator('#screenAdvice').isVisible(),true);
      assert.equal(await p.locator('#launchTrainer').isEnabled(),true);
      const support=p.locator('#openSupport');
      const dialog=p.locator('#support');
      assert.equal(await support.count(),1);
      await support.click();
      assert.ok(await dialog.isVisible());
      assert.equal(await dialog.locator('h2').innerText(),expected==='ru'?'Поддержать проект':'Support the project');
      const telegram=dialog.locator('a');
      assert.equal(await telegram.getAttribute('href'),'https://t.me/emdr_tracker/2');
      assert.equal(await telegram.getAttribute('target'),'_blank');
      assert.equal(await telegram.getAttribute('rel'),'noopener noreferrer');
      // Exercise share, copy and denied permissions without using the system clipboard.
      await p.evaluate(mode=>{
        Object.defineProperty(navigator,'share',{value:mode==='ru-RU'?async data=>{window.shared=data.url}:undefined});
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{
          if(mode==='de-DE') throw Error('Unavailable');
          window.shared=url;
        }}});
      },locale);
      await p.keyboard.press('Escape');
      assert.equal(await dialog.isVisible(),false);
      assert.ok(await support.evaluate(el=>el===document.activeElement));
      await support.click();
      await p.click('#shareTrainer');
      const publicUrl='https://andervud.github.io/emdr-tracker/';
      if(locale==='de-DE'){
        assert.ok(await p.locator('#trainerUrl').isVisible());
        assert.equal(await p.inputValue('#trainerUrl'),publicUrl);
      } else assert.equal(await p.evaluate(()=>window.shared),publicUrl);
      if(locale==='en-US') assert.equal(await p.innerText('#shareStatus'),'Link copied');
      await p.click('#closeSupport');
      assert.equal(await dialog.isVisible(),false);

      assert.ok(await p.locator('#screenAdvice').evaluate(el=>{const a=el.getBoundingClientRect(),b=document.querySelector('#launchTrainer').getBoundingClientRect();return a.top>b.bottom&&a.left>=0&&a.right<=innerWidth;}));
      await p.locator('#previewButton').click();
      assert.equal(await p.locator('#previewDot').getAttribute('data-playing'),'true');
      for (const i of [1,2,0]) {
        const choice = p.locator('[data-path="'+i+'"]');
        await choice.click();
        assert.equal(await choice.getAttribute('aria-pressed'),'true');
        await p.waitForFunction(()=>Math.abs(document.querySelector('#previewDot').cx.baseVal.value-300)>10);
      }
      await p.locator('#previewButton').click();
      const pausedX = await p.locator('#previewDot').getAttribute('cx');
      await p.waitForTimeout(100);
      assert.equal(await p.locator('#previewDot').getAttribute('cx'),pausedX);
      await p.locator('#launchTrainer').click();
      await p.waitForFunction(()=>document.body.classList.contains('isAppOpen'));
      assert.equal(await p.locator('.dirBtn:enabled').count(),11);
      assert.equal(await p.locator('.dirBtn[aria-pressed="true"]').count(),11);
      const extras=p.locator('.dirBtn[aria-pressed="true"]:not([data-from="0"][data-to="3"])');
      while(await extras.count()) await extras.first().click();
      assert.equal(await p.locator('.dirBtn[aria-pressed="true"]').count(),1);
      await p.waitForFunction(()=>document.querySelector('#drawer').getBoundingClientRect().right <= innerWidth+1);
      const toolbar=await p.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect();
        const elements=['#btnBackDrawer','.drawerTitle','#btnThemeToggle','#btnClose'].map(rect);
        const mid=r=>(r.top+r.bottom)/2;
        return elements.every(r=>r.left>=0 && r.right<=innerWidth+1 && Math.abs(mid(r)-mid(elements[0]))<2);
      });
      assert.equal(toolbar,true,'Settings toolbar stays on one line');
      assert.equal(await p.locator('#fsNote').isVisible(),false);
      // A single selected path still allows cycling through the full list.
      const currentPath=p.locator('#status');
      assert.match(await currentPath.textContent(),/0↔3/);
      await p.locator('#drawerStart').click();
      await p.waitForFunction(()=>document.body.classList.contains('isRunning'));
      await p.keyboard.press('Tab');
      assert.match(await currentPath.textContent(),/5↔4/);
      await p.keyboard.press('Shift+Tab');
      assert.match(await currentPath.textContent(),/0↔3/);
      assert.ok(await p.locator('body').evaluate(e=>e.classList.contains('isRunning')));
      await p.locator('#btnToggle').click();
      await p.waitForFunction(()=>!document.body.classList.contains('isRunning'));
      await p.locator('.dirBtn[data-mode="figure8"]').click();
      assert.equal(await p.locator('.dirBtn[data-mode="figure8"]').getAttribute('aria-pressed'),'true');
      const drawer=p.locator('#drawer');
      const target=expected==='ru'?'en':'ru';
      await drawer.locator('[data-language='+target+']').click();
      assert.equal(await p.locator('html').getAttribute('lang'),target);
      assert.equal(await p.locator('#screenAdvice').textContent(),target==='ru'?"На телефоне можно попробовать тренажёр. Лучше открыть его на ноутбуке или мониторе и развернуть на весь экран: так у шарика будет больше места для движения, а взгляд сможет пройти более широкую траекторию.":"You can try the trainer on a phone. For a more comfortable view, open it on a laptop or monitor in full screen: the ball will have more room to move, and your eyes can follow a wider path.");
      assert.equal(await p.locator('.drawerTitle').innerText(),target==='en'?'Settings':'Настройки');
      assert.equal(await support.textContent(),target==='en'?'Support the project':'Поддержать проект');
      assert.ok((await p.locator('#status').innerText()).includes(target==='en'?'figure eight':'восьмёрка'));
      const cyr=await p.evaluate(()=>{const w=document.createTreeWalker(document.body,5);const out=[];while(w.nextNode()){const n=w.currentNode;if(n.nodeType===3){if(!n.parentElement.closest('script,style')&&/[а-яё]/iu.test(n.textContent))out.push(n.textContent.trim())}else for(const a of ['title','aria-label']){const t=n.getAttribute(a);if(t&&t!=='Русский'&&/[а-яё]/iu.test(t))out.push(t)}}return out;});
      if(target==='en') assert.deepEqual(cyr,[]);
      await p.keyboard.press('Tab');
      assert.notEqual(await p.evaluate(()=>document.activeElement?.dataset.language),target);
      await p.locator('#btnClose').click();
      await p.locator('#reopenSettings').click();
      await p.locator('#drawerStart').click();
      await p.waitForFunction(()=>document.body.classList.contains('isRunning'));
      // With multiple selections, cycle through those only, without pausing.
      const figure=target==='en'?'figure eight':'восьмёрка';
      assert.ok((await currentPath.textContent()).includes(figure));
      await p.keyboard.press('Tab');
      assert.match(await currentPath.textContent(),/0↔3/);
      await p.keyboard.press('Shift+Tab');
      assert.ok((await currentPath.textContent()).includes(figure));
      assert.ok(await p.locator('body').evaluate(e=>e.classList.contains('isRunning')));
      await p.waitForTimeout(100);
      const before = await p.locator('#stage').evaluate(c=>c.style.transform);
      await p.waitForFunction(old=>document.querySelector('#stage').style.transform!==old,before,{timeout:4000});
      await p.locator('#btnToggle').click();
      await p.waitForFunction(()=>!document.body.classList.contains('isRunning'));
      await p.locator('#btnBackDrawer').click();
      assert.equal(await p.locator('#home').isVisible(),true);
      await p.locator('#launchTrainer').click();
      assert.equal(await p.locator('#app').getAttribute('inert'),null);
      await p.locator('#btnThemeToggle').click();
      await p.reload();
      assert.equal(await p.locator('html').getAttribute('lang'),target);
      await p.locator('#launchTrainer').click();
      assert.ok(await p.locator('body.theme-light').count(),'Light theme survives reopening');
      assert.equal(await p.locator('.dirBtn[aria-pressed="true"]').count(),2,'Manual selection survives reload');
      assert.deepEqual(requests,[]);
      assert.deepEqual(errors,[]);
      assert.deepEqual(await p.evaluate(()=>window.cspViolations),[]);
      console.log(locale+': locale, switch, stored preference, 11 paths, motion, Tab/Shift+Tab, stop, reopening and zero requests');
      await context.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
