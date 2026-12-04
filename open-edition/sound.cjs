const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('../web/node_modules/@playwright/test');
const executablePath = process.env.CHROMIUM || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const file = process.env.EMDR_TEST_URL || pathToFileURL(path.resolve(__dirname,'dist/index.html')).href;

(async () => {
  const b = await chromium.launch({executablePath,args:['--no-sandbox','--mute-audio']});
  try {
    const p = await b.newPage({locale:'ru-RU',viewport:{width:390,height:650},offline:!process.env.EMDR_TEST_URL});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => {
      const Context = window.AudioContext;
      const meters = [];
      window.audioProbe = {meters, tones: 0};
      window.AudioContext = class extends Context {
        createGain() {
          const gain = super.createGain();
          const analyser = this.createAnalyser();
          analyser.fftSize = 512;
          gain.connect(analyser);
          meters.push(analyser);
          this.addEventListener('statechange',()=> {window.audioProbe.state=this.state;});
          return gain;
        }
        createOscillator() {
          window.audioProbe.tones++;
          return super.createOscillator();
        }
      };
    });
    await p.goto(file);
    assert.equal(await p.locator('#features h2').textContent(),'Настройте движение в своём темпе');
    assert.match(await p.locator('#features').textContent(),/Шарик может двигаться/);
    await p.locator('#launchTrainer').click();
    const sound = p.locator('#sound');
    const volume = p.locator('#volume');
    const button = p.locator('#btnTestSound');
    const feedback = p.locator('#soundTestStatus');
    const setVolume = value => volume.evaluate((el,v)=>{
      el.value=String(v);
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }, value);
    await sound.uncheck();
    await setVolume(0);
    await button.click();
    assert.match(await feedback.textContent(),/0%/);
    assert.equal(await p.evaluate(()=>audioProbe.tones),0);

    await button.scrollIntoViewIfNeeded();
    await setVolume(35);
    await p.evaluate(() => {
      window.testPeak = 0;
      const sample = () => {
        for(const analyser of audioProbe.meters) {
          const values = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(values);
          for(const v of values) window.testPeak=Math.max(window.testPeak,Math.abs(v));
        }
        if(window.testPeak < 0.02) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await button.click();
    await p.waitForFunction(()=>window.testPeak > 0.02,null,{timeout:3500});
    assert.match(await feedback.textContent(),/сигнал отправлен/);
    assert.equal(await sound.isChecked(),false,'Test must not unmute the trainer');
    await sound.check();
    await p.locator('#drawerStart').click();
    await p.waitForFunction(()=>document.body.classList.contains('isRunning'));
    const seen = new Set();
    for(let i=0;i<11;i++){
      const path = (await p.locator('#status').textContent()).split(' · ')[1];
      assert.ok(!seen.has(path),'Repeated path: '+path);
      seen.add(path);
      const old = await p.evaluate(()=>audioProbe.tones);
      await p.waitForFunction(n=>audioProbe.tones>n,old,{timeout:4000});
      if(i<10) await p.keyboard.press('Tab');
    }
    await p.locator('#btnToggle').click();
    await p.waitForFunction(()=>!document.body.classList.contains('isRunning'));
    assert.equal(seen.size,11);
    assert.deepEqual(errors,[]);
    console.log('Measured audible waveform in Web Audio; test respects mute, 0% has a hint, all 11 paths emit cues.');

    const blocked = await b.newPage({locale:'en-US',offline:!process.env.EMDR_TEST_URL});
    await blocked.addInitScript(()=>{ Object.defineProperty(window,'AudioContext',{value:undefined}); Object.defineProperty(window,'webkitAudioContext',{value:undefined}); });
    await blocked.goto(file);
    assert.equal(await blocked.locator('#features h2').textContent(),'Set your own pace');
    await blocked.locator('#launchTrainer').click();
    await blocked.locator('#btnTestSound').click();
    assert.match(await blocked.locator('#soundTestStatus').textContent(),/browser did not start audio/);
    console.log('Unavailable Web Audio gives a translated status instead of silent failure.');
  } finally {await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
