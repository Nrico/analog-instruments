/* Shared cabinet chrome, historic museum plate numbers, SVG materiality kit
   (boxwood, burnished brass, engraved ivory, lacquered bead, beveled glass),
   sticky workbench layout, tabbed examples & challenges, and subtle Web Audio. */
(function(){
  const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
  const CATALOG = [
    {file:'abacus.html',          name:'Abacus',              fam:'Calculating',        layout:'wide',  cue:'Click beads to move them to the beam'},
    {file:'slide-rule.html',      name:'Slide rule',          fam:'Calculating',        layout:'wide',  cue:'Drag the middle slide or the red hairline'},
    {file:'napiers-bones.html',   name:'Napier’s bones',      fam:'Calculating',        layout:'split', cue:'Click a row number on the left rod'},
    {file:'nomogram.html',        name:'Nomogram',            fam:'Calculating',        layout:'split', cue:'Drag either red handle along its scale'},
    {file:'sector.html',          name:'Galileo’s sector',    fam:'Calculating',        layout:'split', cue:'Drag anywhere to open or close the arms'},
    {file:'e6b.html',             name:'E6B flight computer', fam:'Calculating',        layout:'split', cue:'Drag the inner disc to turn · outer ring moves the hairline'},
    {file:'planimeter.html',      name:'Planimeter',          fam:'Calculating',        layout:'wide',  cue:'Draw any closed shape on the grid · drag the black pole'},
    {file:'astrolabe.html',       name:'Astrolabe',           fam:'Sky and navigation', layout:'split', cue:'Drag the star map to turn the sky · drag the red rule'},
    {file:'sextant.html',         name:'Sextant',             fam:'Sky and navigation', layout:'wide',  cue:'Drag the brass arm until the body kisses the horizon'},
    {file:'quadrant.html',        name:'Quadrant',            fam:'Sky and navigation', layout:'wide',  cue:'Drag the quadrant to aim the sighting vanes'},
    {file:'cross-staff.html',     name:'Cross-staff',         fam:'Sky and navigation', layout:'wide',  cue:'Drag the crosspiece along the staff'},
    {file:'nocturnal.html',       name:'Nocturnal',           fam:'Sky and navigation', layout:'split', cue:'Drag the toothed wheel to the date · swing the brass arm'},
    {file:'sundial.html',         name:'Sundial',             fam:'Sky and navigation', layout:'wide',  cue:'Drag directly on the dial to sweep the shadow'},
    {file:'armillary-sphere.html',name:'Armillary sphere',    fam:'Sky and navigation', layout:'split', cue:'Drag anywhere to orbit the brass rings in 3D'}
  ];

  // ---- Theme & Sound persistence ----
  const THEME_KEY = 'analog-theme';
  const SOUND_KEY = 'analog-sound';
  function applyTheme(mode){
    if(mode === 'light' || mode === 'dark') document.documentElement.setAttribute('data-theme', mode);
    else document.documentElement.removeAttribute('data-theme');
  }
  const urlTheme = new URLSearchParams(location.search).get('theme');
  const savedTheme = (() => { try{ return localStorage.getItem(THEME_KEY); }catch(_){ return null; } })();
  if(urlTheme === 'light' || urlTheme === 'dark') applyTheme(urlTheme);
  else if(savedTheme) applyTheme(savedTheme);

  function currentIsDark(){
    const attr = document.documentElement.getAttribute('data-theme');
    if(attr === 'dark') return true;
    if(attr === 'light') return false;
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }

  // ---- Subtle procedural Web Audio mechanical sounds (opt-in, muted by default) ----
  let audioCtx = null;
  let soundOn = (() => { try{ return localStorage.getItem(SOUND_KEY) === 'on'; }catch(_){ return false; } })();
  let lastTickAt = 0;

  function ensureAudio(){
    if(!soundOn) return null;
    if(!audioCtx){
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return null;
      audioCtx = new Ctx();
    }
    if(audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
    return audioCtx;
  }

  const Sound = {
    isOn: () => soundOn,
    tick(pitch = 920){
      const now = performance.now();
      if(now - lastTickAt < 38) return;
      lastTickAt = now;
      const ctx = ensureAudio(); if(!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, t + 0.022);
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
      osc.connect(g).connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.026);
    },
    bead(){
      const ctx = ensureAudio(); if(!ctx) return;
      const t = ctx.currentTime;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for(let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.004));
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1450; f.Q.value = 3.2;
      const g = ctx.createGain(); g.gain.value = 0.24;
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(t);
    },
    chime(){
      const ctx = ensureAudio(); if(!ctx) return;
      const t = ctx.currentTime;
      for(const [freq, delay, vol] of [[660, 0, 0.06], [990, 0.06, 0.045]]){
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, t + delay);
        g.gain.setValueAtTime(0.0001, t + delay);
        g.gain.linearRampToValueAtTime(vol, t + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.36);
        osc.connect(g).connect(ctx.destination);
        osc.start(t + delay); osc.stop(t + delay + 0.38);
      }
    },
    step(){ this.tick(640); }
  };
  window.CabinetSound = Sound;

  // ---- Shared smooth tween helper ----
  window.cabinetTween = function({duration = 650, onUpdate, onDone}){
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now(), D = reduce ? 0 : duration;
    let alive = true;
    function frame(t){
      if(!alive) return;
      const k = D ? Math.min(1, (t - t0) / D) : 1;
      const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
      onUpdate(e, k);
      if(k < 1) requestAnimationFrame(frame);
      else if(onDone) onDone();
    }
    requestAnimationFrame(frame);
    return () => { alive = false; };
  };

  let pulseTimer = null;
  function pulseStage(){
    const st = document.querySelector('.stage');
    if(!st) return;
    st.classList.remove('pulse');
    void st.offsetWidth;
    st.classList.add('pulse');
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => st.classList.remove('pulse'), 550);
  }

  // ---- Header chrome (Plate number, Theme & Sound toggles) ----
  function enhanceHeader(idx){
    const top = document.querySelector('header.top');
    if(!top || top.dataset.enhanced) return;
    top.dataset.enhanced = '1';
    const isIndex = idx < 0;
    const children = [...top.children];
    top.innerHTML = '';
    const left = document.createElement('div'); left.className = 'top-left';
    const right = document.createElement('div'); right.className = 'top-right';

    if(children[0]) left.appendChild(children[0]);
    if(!isIndex){
      const plate = document.createElement('span');
      plate.className = 'plate-tag';
      plate.textContent = `Plate ${ROMAN[idx]} · ${CATALOG[idx].fam}`;
      left.appendChild(plate);
    } else if(children[1]){
      right.appendChild(children[1]);
    }

    if(!isIndex){
      const sndBtn = document.createElement('button');
      sndBtn.type = 'button'; sndBtn.className = 'top-btn';
      const syncSnd = () => {
        sndBtn.setAttribute('aria-pressed', String(soundOn));
        sndBtn.textContent = soundOn ? 'Sound: on' : 'Sound: off';
      };
      syncSnd();
      sndBtn.addEventListener('click', () => {
        soundOn = !soundOn;
        try{ localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); }catch(_){}
        syncSnd();
        if(soundOn) Sound.tick(820);
      });
      right.appendChild(sndBtn);
    }

    const thBtn = document.createElement('button');
    thBtn.type = 'button'; thBtn.className = 'top-btn';
    const syncTh = () => { thBtn.textContent = currentIsDark() ? 'Parchment' : 'Observatory'; };
    syncTh();
    thBtn.addEventListener('click', () => {
      const next = currentIsDark() ? 'light' : 'dark';
      applyTheme(next);
      try{ localStorage.setItem(THEME_KEY, next); }catch(_){}
      syncTh();
    });
    right.appendChild(thBtn);

    top.append(left, right);
  }

  // ---- Shared SVG Materiality Kit (single hidden <svg> avoids duplicate IDs across multi-SVG pages) ----
  function ensureSharedMaterialDefs(){
    if(document.getElementById('cab-materials')) return;
    const NS = 'http://www.w3.org/2000/svg';
    const host = document.createElementNS(NS, 'svg');
    host.id = 'cab-materials';
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('width', '0');
    host.setAttribute('height', '0');
    host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    const defs = document.createElementNS(NS, 'defs');
    host.appendChild(defs);
    const mk = (tag, attrs, parent = defs) => {
      const e = document.createElementNS(NS, tag);
      for(const k in attrs) e.setAttribute(k, attrs[k]);
      parent.appendChild(e); return e;
    };

    // Soft physical cast shadow for moving layers
    const flt = mk('filter', {id:'cab-shadow', x:'-18%', y:'-18%', width:'136%', height:'136%'});
    mk('feDropShadow', {dx:'0', dy:'3', stdDeviation:'2.8', 'flood-color':'#140d06', 'flood-opacity':'0.28'}, flt);

    // Turned boxwood / satinwood sheen
    const gWood = mk('linearGradient', {id:'cab-wood', x1:'0%', y1:'0%', x2:'100%', y2:'100%'});
    mk('stop', {offset:'0%',   style:'stop-color:var(--wood-hi)'}, gWood);
    mk('stop', {offset:'52%',  style:'stop-color:var(--wood)'}, gWood);
    mk('stop', {offset:'100%', style:'stop-color:var(--wood-lo)'}, gWood);

    // Burnished antique brass
    const gBrass = mk('linearGradient', {id:'cab-brass', x1:'0%', y1:'0%', x2:'100%', y2:'100%'});
    mk('stop', {offset:'0%',   style:'stop-color:var(--brass-hi)'}, gBrass);
    mk('stop', {offset:'50%',  style:'stop-color:var(--brass)'}, gBrass);
    mk('stop', {offset:'100%', style:'stop-color:var(--brass-lo)'}, gBrass);

    // Engraved silvered-vellum / ivory face
    const gIvory = mk('radialGradient', {id:'cab-ivory', cx:'42%', cy:'38%', r:'68%'});
    mk('stop', {offset:'0%',   style:'stop-color:var(--ivory-hi)'}, gIvory);
    mk('stop', {offset:'100%', style:'stop-color:var(--ivory-lo)'}, gIvory);

    // Lacquered soroban wood bead
    const gBead = mk('linearGradient', {id:'cab-bead', x1:'0%', y1:'0%', x2:'0%', y2:'100%'});
    mk('stop', {offset:'0%',   style:'stop-color:var(--bead-hi)'}, gBead);
    mk('stop', {offset:'55%',  style:'stop-color:var(--bead)'}, gBead);
    mk('stop', {offset:'100%', style:'stop-color:var(--bead-lo)'}, gBead);

    // Beveled glass cursor sheen
    const gGlass = mk('linearGradient', {id:'cab-glass', x1:'0%', y1:'0%', x2:'100%', y2:'100%'});
    mk('stop', {offset:'0%',   style:'stop-color:#ffffff;stop-opacity:0.34'}, gGlass);
    mk('stop', {offset:'45%',  style:'stop-color:var(--glass);stop-opacity:0.14'}, gGlass);
    mk('stop', {offset:'100%', style:'stop-color:#000000;stop-opacity:0.12'}, gGlass);

    document.body.prepend(host);
  }

  function enhanceSVGs(cueText){
    ensureSharedMaterialDefs();
    document.querySelectorAll('.stage svg').forEach(svg => {
      svg.querySelectorAll('.cursor,.rete-g,.alidade,.rule-bar,.arm,.transom').forEach(el => {
        if(!el.closest('defs')) el.classList.add('cab-float');
      });
    });

    const stage = document.querySelector('.stage');
    if(stage && cueText && !stage.querySelector('.stage-cue')){
      const cue = document.createElement('span');
      cue.className = 'stage-cue';
      cue.textContent = cueText;
      stage.appendChild(cue);
      const hide = () => cue.classList.add('gone');
      stage.addEventListener('pointerdown', hide, {once: true});
    }
  }

  // ---- Tabbed learning card helper ----
  let tabsCard = null, tabList = null, walkPane = null, chalPane = null, tabWalkBtn = null, tabChalBtn = null;
  function ensureTabsCard(side){
    if(tabsCard) return;
    tabsCard = document.createElement('div'); tabsCard.className = 'wb-tabs-card';
    tabList = document.createElement('div'); tabList.className = 'wb-tablist'; tabList.setAttribute('role', 'tablist');
    tabList.hidden = true;

    tabWalkBtn = document.createElement('button');
    tabWalkBtn.type = 'button'; tabWalkBtn.className = 'wb-tab'; tabWalkBtn.setAttribute('role', 'tab');
    tabWalkBtn.setAttribute('aria-selected', 'true'); tabWalkBtn.textContent = 'Worked example';

    tabChalBtn = document.createElement('button');
    tabChalBtn.type = 'button'; tabChalBtn.className = 'wb-tab'; tabChalBtn.setAttribute('role', 'tab');
    tabChalBtn.setAttribute('aria-selected', 'false'); tabChalBtn.textContent = 'Try it yourself';

    walkPane = document.createElement('div'); walkPane.className = 'wb-pane'; walkPane.setAttribute('role', 'tabpanel');
    chalPane = document.createElement('div'); chalPane.className = 'wb-pane'; chalPane.setAttribute('role', 'tabpanel');
    chalPane.hidden = true;

    const selectTab = which => {
      const isWalk = which === 'walk';
      tabWalkBtn.setAttribute('aria-selected', String(isWalk));
      tabChalBtn.setAttribute('aria-selected', String(!isWalk));
      walkPane.hidden = !isWalk;
      chalPane.hidden = isWalk;
    };
    tabWalkBtn.addEventListener('click', () => selectTab('walk'));
    tabChalBtn.addEventListener('click', () => selectTab('chal'));

    tabList.append(tabWalkBtn, tabChalBtn);
    tabsCard.append(tabList, walkPane, chalPane);
    side.appendChild(tabsCard);
  }

  // ---- Workbench assembly ----
  let wbInitDone = false;
  function initWorkbench(){
    if(wbInitDone) return;
    wbInitDone = true;
    const file = (location.pathname.split('/').pop() || 'index.html');
    const idx = CATALOG.findIndex(c => c.file === file);
    enhanceHeader(idx);
    if(idx < 0){ enhanceSVGs(null); return; }

    const entry = CATALOG[idx];
    const wrap = document.querySelector('.wrap');
    const stage = wrap && wrap.querySelector('.stage');
    if(!wrap || !stage) return;

    const h1 = wrap.querySelector('h1'), lede = wrap.querySelector('.lede');
    if(h1 && !h1.parentElement.classList.contains('inst-head')){
      const hd = document.createElement('div'); hd.className = 'inst-head';
      h1.before(hd); hd.appendChild(h1);
      if(lede) hd.appendChild(lede);
    }

    const wb = document.createElement('div');
    wb.className = 'workbench ' + (entry.layout === 'wide' ? 'wb-wide' : 'wb-split');
    const main = document.createElement('div'); main.className = 'wb-main';
    const side = document.createElement('div'); side.className = 'wb-side';
    wb.append(main, side);

    const candidates = [...wrap.children].filter(el =>
      el.classList.contains('stage') || el.classList.contains('controls') ||
      el.classList.contains('hint') || el.classList.contains('readout') ||
      el.id === 'walk' || el.id === 'work' || el.id === 'challenge'
    );
    if(candidates.length) candidates[0].before(wb);
    else wrap.appendChild(wb);

    main.appendChild(stage);
    const readout = wrap.querySelector(':scope > .readout');
    if(readout) main.appendChild(readout);

    const ctrls = [...wrap.querySelectorAll(':scope > .controls, :scope > .hint')];
    if(ctrls.length){
      const card = document.createElement('div'); card.className = 'wb-ctrl-card';
      ctrls.forEach(c => card.appendChild(c));
      side.appendChild(card);
    }

    ensureTabsCard(side);
    const walk = wrap.querySelector(':scope > #walk');
    if(walk) walkPane.appendChild(walk);

    const work = wrap.querySelector(':scope > #work');
    if(work) wb.after(work);

    const prevIdx = (idx - 1 + CATALOG.length) % CATALOG.length;
    const nextIdx = (idx + 1) % CATALOG.length;
    const prev = CATALOG[prevIdx], next = CATALOG[nextIdx];
    const nav = document.createElement('nav');
    nav.className = 'cab-nav'; nav.setAttribute('aria-label', 'Browse instruments');
    nav.innerHTML =
      `<a href="${prev.file}"><small>← Plate ${ROMAN[prevIdx]} · ${prev.fam}</small>${prev.name}</a>` +
      `<a class="cab-mid" href="index.html">✦ Index of Plates ✦</a>` +
      `<a class="cab-next" href="${next.file}"><small>Plate ${ROMAN[nextIdx]} · ${next.fam} →</small>${next.name}</a>`;
    wrap.appendChild(nav);

    enhanceSVGs(entry.cue);
  }

  // ---- Worked-example stepper ----
  window.walkthrough = function({mount, title, scenario, steps}){
    initWorkbench();
    const host = document.querySelector(mount);
    if(!host) return;
    host.className = 'walk';
    const dotsHtml = steps.map((_, k) => `<button type="button" class="walk-dot" data-step="${k}" aria-label="Go to step ${k + 1}"></button>`).join('');
    host.innerHTML =
      `<h2>${title}</h2>
       <p class="scenario">${scenario}</p>
       <div class="walk-body" hidden>
         <div class="walk-head">
           <p class="walk-count"></p>
           <div class="walk-dots" role="tablist" aria-label="Example steps">${dotsHtml}</div>
         </div>
         <div class="walk-text" aria-live="polite"></div>
       </div>
       <div class="walk-nav">
         <button type="button" class="w-back" hidden>Back</button>
         <button type="button" class="w-next">Start the example</button>
       </div>`;
    const body = host.querySelector('.walk-body'), count = host.querySelector('.walk-count'),
          text = host.querySelector('.walk-text'), back = host.querySelector('.w-back'),
          next = host.querySelector('.w-next'), dots = [...host.querySelectorAll('.walk-dot')];
    let i = -1;
    function go(n){
      i = n;
      body.hidden = false;
      count.textContent = `Step ${i + 1} of ${steps.length}`;
      text.innerHTML = steps[i].text;
      dots.forEach((d, k) => {
        d.classList.toggle('on', k === i);
        d.classList.toggle('done', k < i);
        d.setAttribute('aria-current', k === i ? 'step' : 'false');
      });
      if(steps[i].apply) steps[i].apply();
      pulseStage();
      Sound.step();
      back.hidden = i === 0;
      next.textContent = i === steps.length - 1 ? 'Start over' : 'Next step';
    }
    next.addEventListener('click', () => go(i === steps.length - 1 ? 0 : i + 1));
    back.addEventListener('click', () => { if(i > 0) go(i - 1); });
    dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.step)));
    host.addEventListener('keydown', e => {
      if(i < 0) return;
      if(e.key === 'ArrowRight' && i < steps.length - 1){ e.preventDefault(); go(i + 1); }
      else if(e.key === 'ArrowLeft' && i > 0){ e.preventDefault(); go(i - 1); }
    });
  };

  // ---- Interactive "Try it yourself" challenge tab ----
  window.cabinetChallenge = function({title = 'Try it yourself', tasks}){
    initWorkbench();
    const side = document.querySelector('.wb-side') || document.querySelector('.wrap');
    if(!side || !tasks || !tasks.length) return;
    ensureTabsCard(side);
    tabList.hidden = false;
    tabChalBtn.textContent = `Try it yourself (${tasks.length})`;

    let host = document.getElementById('challenge');
    if(!host){ host = document.createElement('div'); host.id = 'challenge'; chalPane.appendChild(host); }
    host.className = 'chal';
    host.innerHTML =
      `<div class="chal-head"><h3>${title}</h3><span class="chal-num" style="font-size:.84rem;color:var(--brass);font-family:'IM Fell English SC',serif;letter-spacing:.04em">${tasks.length} ${tasks.length === 1 ? 'problem' : 'problems'}</span></div>
       <div class="chal-body" hidden>
         <p class="chal-prompt"></p>
         <div class="chal-status" aria-live="polite"></div>
       </div>
       <p class="chal-intro" style="color:var(--ink-soft);font-style:italic">Set the instrument yourself to solve a real problem, then check your reading.</p>
       <div class="chal-nav">
         <button type="button" class="c-start">Start challenge</button>
         <button type="button" class="c-check" hidden>Check my setting</button>
         <button type="button" class="c-next" hidden>Another problem</button>
       </div>`;
    const bodyEl = host.querySelector('.chal-body'), introEl = host.querySelector('.chal-intro'),
          numEl = host.querySelector('.chal-num'), promptEl = host.querySelector('.chal-prompt'),
          statEl = host.querySelector('.chal-status'), startBtn = host.querySelector('.c-start'),
          chkBtn = host.querySelector('.c-check'), nxtBtn = host.querySelector('.c-next');
    let cur = 0, solved = false;
    function load(k){
      cur = ((k % tasks.length) + tasks.length) % tasks.length;
      solved = false;
      const t = tasks[cur];
      bodyEl.hidden = false;
      introEl.hidden = true;
      startBtn.hidden = true;
      chkBtn.hidden = false;
      nxtBtn.hidden = tasks.length < 2;
      numEl.textContent = `${cur + 1} / ${tasks.length}`;
      promptEl.innerHTML = t.prompt;
      statEl.textContent = '';
      statEl.classList.remove('ok');
      if(t.setup) t.setup();
      pulseStage();
      Sound.step();
    }
    function verify(){
      const res = tasks[cur].check();
      if(res === true || (res && res.ok)){
        statEl.textContent = (res && res.msg) || 'Spot on ✓';
        statEl.classList.add('ok');
        pulseStage();
        if(!solved){ solved = true; Sound.chime(); }
      } else {
        statEl.textContent = (res && res.msg) || 'Not quite yet—keep adjusting the instrument.';
        statEl.classList.remove('ok');
        Sound.tick(420);
      }
    }
    startBtn.addEventListener('click', () => load(0));
    chkBtn.addEventListener('click', verify);
    nxtBtn.addEventListener('click', () => load(cur + 1));
    return {start: () => load(0), verify, next: () => load(cur + 1)};
  };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initWorkbench());
  else initWorkbench();
})();
