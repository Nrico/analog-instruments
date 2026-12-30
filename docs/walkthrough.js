/* Shared cabinet chrome, workbench layout, tactile Web Audio, SVG depth,
   worked-example stepper, and interactive practice challenges. */
(function(){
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

  // ---- Theme persistence ----
  const THEME_KEY = 'analog-theme';
  const SOUND_KEY = 'analog-sound';
  function applyTheme(mode){
    if(mode === 'light' || mode === 'dark') document.documentElement.setAttribute('data-theme', mode);
    else document.documentElement.removeAttribute('data-theme');
  }
  const savedTheme = (() => { try{ return localStorage.getItem(THEME_KEY); }catch(_){ return null; } })();
  if(savedTheme) applyTheme(savedTheme);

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
  window.cabinetTween = function({from, to, duration = 650, onUpdate, onDone}){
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

  // ---- Header chrome (Theme & Sound toggles) ----
  function enhanceHeader(isIndex){
    const top = document.querySelector('header.top');
    if(!top || top.dataset.enhanced) return;
    top.dataset.enhanced = '1';
    const children = [...top.children];
    top.innerHTML = '';
    const left = document.createElement('div'); left.className = 'top-left';
    const right = document.createElement('div'); right.className = 'top-right';
    if(children[0]) left.appendChild(children[0]);
    if(children[1]) right.appendChild(children[1]);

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
    const syncTh = () => { thBtn.textContent = currentIsDark() ? 'Paper theme' : 'Night theme'; };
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

  // ---- Subtle SVG shadow defs & floating-part cues ----
  function enhanceSVGs(cueText){
    const NS = 'http://www.w3.org/2000/svg';
    document.querySelectorAll('.stage svg').forEach(svg => {
      if(svg.querySelector('#cab-shadow')) return;
      let defs = svg.querySelector('defs');
      if(!defs){ defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
      const flt = document.createElementNS(NS, 'filter');
      flt.setAttribute('id', 'cab-shadow');
      flt.setAttribute('x', '-15%'); flt.setAttribute('y', '-15%');
      flt.setAttribute('width', '130%'); flt.setAttribute('height', '130%');
      const fe = document.createElementNS(NS, 'feDropShadow');
      fe.setAttribute('dx', '0'); fe.setAttribute('dy', '2.5');
      fe.setAttribute('stdDeviation', '2.4');
      fe.setAttribute('flood-color', '#0c151a');
      fe.setAttribute('flood-opacity', '0.24');
      flt.appendChild(fe);
      defs.appendChild(flt);

      // Apply subtle depth to movable layers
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

  // ---- Workbench assembly (keeps instrument + controls + readout + walkthrough in one viewport!) ----
  let wbInitDone = false;
  function initWorkbench(){
    if(wbInitDone) return;
    wbInitDone = true;
    const file = (location.pathname.split('/').pop() || 'index.html');
    const idx = CATALOG.findIndex(c => c.file === file);
    enhanceHeader(idx < 0);
    if(idx < 0) return; // index.html

    const entry = CATALOG[idx];
    const wrap = document.querySelector('.wrap');
    const stage = wrap && wrap.querySelector('.stage');
    if(!wrap || !stage) return;

    // Compact heading block
    const h1 = wrap.querySelector('h1'), lede = wrap.querySelector('.lede');
    if(h1 && !h1.parentElement.classList.contains('inst-head')){
      const hd = document.createElement('div'); hd.className = 'inst-head';
      h1.before(hd); hd.appendChild(h1);
      if(lede) hd.appendChild(lede);
    }

    // Build .workbench container right before the first interactive block
    const wb = document.createElement('div');
    wb.className = 'workbench ' + (entry.layout === 'wide' ? 'wb-wide' : 'wb-split');
    const main = document.createElement('div'); main.className = 'wb-main';
    const side = document.createElement('div'); side.className = 'wb-side';
    wb.append(main, side);

    // Insert workbench where the earliest of stage/controls/hint sits
    const candidates = [...wrap.children].filter(el =>
      el.classList.contains('stage') || el.classList.contains('controls') ||
      el.classList.contains('hint') || el.classList.contains('readout') ||
      el.id === 'walk' || el.id === 'work' || el.id === 'challenge'
    );
    if(candidates.length) candidates[0].before(wb);
    else wrap.appendChild(wb);

    // Main column: stage + readout (or Napier #work)
    main.appendChild(stage);
    const readout = wrap.querySelector(':scope > .readout');
    if(readout) main.appendChild(readout);
    const work = wrap.querySelector(':scope > #work');
    if(work && entry.file === 'napiers-bones.html') main.appendChild(work);

    // Side column: controls + hints in a neat card, then walkthrough & challenge
    const ctrls = [...wrap.querySelectorAll(':scope > .controls, :scope > .hint')];
    if(ctrls.length){
      const card = document.createElement('div'); card.className = 'wb-ctrl-card';
      ctrls.forEach(c => card.appendChild(c));
      side.appendChild(card);
    }
    const walk = wrap.querySelector(':scope > #walk');
    if(walk) side.appendChild(walk);
    const chal = wrap.querySelector(':scope > #challenge');
    if(chal) side.appendChild(chal);

    // Prev / Next cabinet navigation at bottom
    const prev = CATALOG[(idx - 1 + CATALOG.length) % CATALOG.length];
    const next = CATALOG[(idx + 1) % CATALOG.length];
    const nav = document.createElement('nav');
    nav.className = 'cab-nav'; nav.setAttribute('aria-label', 'Browse instruments');
    nav.innerHTML =
      `<a href="${prev.file}"><small>← Previous · ${prev.fam}</small>${prev.name}</a>` +
      `<a class="cab-mid" href="index.html">All 14 instruments</a>` +
      `<a class="cab-next" href="${next.file}"><small>Next · ${next.fam} →</small>${next.name}</a>`;
    wrap.appendChild(nav);

    enhanceSVGs(entry.cue);
  }

  // ---- Worked-example stepper (upgraded with clickable step dots + keyboard arrows) ----
  window.walkthrough = function({mount, title, scenario, steps}){
    initWorkbench();
    const host = document.querySelector(mount);
    if(!host) return;
    host.className = 'walk';
    const dotsHtml = steps.map((_, k) => `<button type="button" class="walk-dot" data-step="${k}" aria-label="Go to step ${k + 1}"></button>`).join('');
    host.innerHTML =
      `<h2>Worked example: ${title}</h2>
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

  // ---- Interactive "Try a challenge" widget ----
  window.cabinetChallenge = function({title = 'Try it yourself', tasks}){
    initWorkbench();
    const side = document.querySelector('.wb-side') || document.querySelector('.wrap');
    if(!side || !tasks || !tasks.length) return;
    let host = document.getElementById('challenge');
    if(!host){ host = document.createElement('div'); host.id = 'challenge'; side.appendChild(host); }
    host.className = 'chal';
    host.innerHTML =
      `<div class="chal-head"><h3>${title}</h3><span class="chal-num" style="font-size:.85rem;color:var(--ink-soft);font-style:italic">${tasks.length} ${tasks.length === 1 ? 'problem' : 'problems'}</span></div>
       <div class="chal-body" hidden>
         <p class="chal-prompt"></p>
         <div class="chal-status" aria-live="polite"></div>
       </div>
       <div class="chal-nav">
         <button type="button" class="c-start">Try a challenge</button>
         <button type="button" class="c-check" hidden>Check my setting</button>
         <button type="button" class="c-next" hidden>Another problem</button>
       </div>`;
    const bodyEl = host.querySelector('.chal-body'), numEl = host.querySelector('.chal-num'),
          promptEl = host.querySelector('.chal-prompt'), statEl = host.querySelector('.chal-status'),
          startBtn = host.querySelector('.c-start'), chkBtn = host.querySelector('.c-check'),
          nxtBtn = host.querySelector('.c-next');
    let cur = 0, solved = false;
    function load(k){
      cur = ((k % tasks.length) + tasks.length) % tasks.length;
      solved = false;
      const t = tasks[cur];
      bodyEl.hidden = false;
      startBtn.hidden = true;
      chkBtn.hidden = false;
      nxtBtn.hidden = tasks.length < 2;
      numEl.textContent = `${cur + 1} / ${tasks.length}`;
      promptEl.innerHTML = t.prompt;
      statEl.textContent = '';
      statEl.classList.remove('ok');
      if(t.setup) t.setup();
      Sound.step();
    }
    function verify(){
      const res = tasks[cur].check();
      if(res === true || (res && res.ok)){
        statEl.textContent = (res && res.msg) || 'Spot on ✓';
        statEl.classList.add('ok');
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

  // Run header enhancement even on index.html where walkthrough() isn't called
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initWorkbench());
  else initWorkbench();
})();
