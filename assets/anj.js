/* ANJ151617 Ventures — site script
   1. Field: an original WebGL backdrop with four looks (ribbons, streaks, swirl, burst)
   2. Menu: the centred dropdown
   3. Reveal: one-time fade-up of headings
   4. Forms: the grant eligibility check and the consultation form */

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------------------------------------------------------------- 1. Field */
  const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uMode; uniform float uSeed; uniform float uIntro;
const vec3 GOLD = vec3(0.86,0.69,0.40);
const vec3 SKY  = vec3(0.56,0.71,1.00);
const vec3 INK  = vec3(0.043,0.071,0.133);

float hash(float n){ return fract(sin(n)*43758.5453); }
float noise(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); float n=i.x+i.y*57.;
  return mix(mix(hash(n),hash(n+1.),f.x), mix(hash(n+57.),hash(n+58.),f.x), f.y); }

/* a polished metal band: n is -1..1 across the band, s runs along it */
vec3 chrome(float n, float s, float t){
  float nz = sqrt(max(0., 1. - n*n));
  float e  = n*0.9 + 0.22*sin(s*2.1 + t*0.35);
  vec3 c = mix(vec3(0.40,0.44,0.53), vec3(0.975,0.98,0.995), smoothstep(-0.75, 0.35, e));
  c *= 1. - 0.42*exp(-pow((n + 0.22)*5.2, 2.));
  c += 0.30*pow(nz, 26.);
  float rim = smoothstep(0.70, 0.97, abs(n));
  vec3 iri = mix(GOLD, SKY, 0.5 + 0.5*sin(s*2.6 + n*4. + t*0.25));
  c = mix(c, iri, rim*0.42);
  c *= mix(1., 0.62, smoothstep(0.94, 1., abs(n)));
  c += GOLD*0.40*exp(-pow((s - 1.25 - 0.35*sin(t*0.18))*2.2, 2.))*exp(-pow((n - 0.3)*2.8, 2.));
  c += vec3(1.)*0.22*exp(-pow((fract(s*0.32 - t*0.045) - 0.5)*7., 2.))*pow(nz, 3.);
  c += SKY*0.18*exp(-pow((fract(s*0.21 - t*0.03 + 0.4) - 0.5)*8., 2.))*smoothstep(0.4, 0.9, abs(n));
  return clamp(c, 0., 1.);
}

float ribbonY(float x, float i, float a, float t){
  float spread = (i - 2.) * 0.135;
  float fan = smoothstep(0.08*a, 1.05*a, x);
  return 0.27 + spread*fan*1.9 + 0.38*smoothstep(0.2*a, 1.15*a, x)
       + 0.035*sin(x*2.2 + t*0.22 + i*1.7 + uSeed);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float a = uRes.x / uRes.y;
  vec2 p = vec2(uv.x*a, uv.y);
  float t = uTime;
  vec3 col;

  if (uMode < 0.5) {                     /* ribbons */
    col = vec3(1.);
    for (int k = 0; k < 5; k++) {
      float i = float(k);
      float lift = (1. - uIntro) * (0.16 + 0.03*i);
      float y  = ribbonY(p.x, i, a, t) - lift;
      float y2 = ribbonY(p.x + 0.002, i, a, t) - lift;
      float head = uIntro * (a + 0.9) - 0.35 - i*0.06*(1. - uIntro);
      float vis = 1. - smoothstep(head - 0.32, head, p.x);
      float slope = (y2 - y) / 0.002;
      float w = 0.062 - 0.008*abs(i - 2.);
      float d = (p.y - y) / sqrt(1. + slope*slope) / w;
      float sh = exp(-pow((d + 1.25)*1.1, 2.)) * 0.10;      /* soft shadow under the band */
      col *= 1. - sh*vis;
      float aa = 2.0 / (uRes.y * w);
      float m = (1. - smoothstep(1. - aa, 1., abs(d))) * vis;
      col = mix(col, chrome(clamp(d, -1., 1.), p.x + i*0.8, t), m);
    }
  }
  else if (uMode < 1.5) {                /* streaks: soft light on white */
    col = vec3(1.);
    for (int k = 0; k < 5; k++) {
      float i = float(k);
      float slope = -0.55 + i*0.28 + 0.05*sin(t*0.1 + i);
      float y = 0.48 + (p.x - 0.55*a)*slope + 0.06*sin(p.x*1.6 + t*0.18 + i*2.1 + uSeed);
      float d = (p.y - y) / sqrt(1. + slope*slope);
      float w = 0.025 + 0.05*hash(i + uSeed);
      float g = exp(-d*d/(w*w));
      float core = exp(-d*d/(w*w*0.04));
      vec3 tint = mod(i, 2.) < 0.5 ? SKY : GOLD;
      col = mix(col, tint, g*0.24);
      col = mix(col, vec3(1.), core*0.6);
    }
  }
  else if (uMode < 2.5) {                /* swirl: white silk */
    vec2 c = vec2(0.64*a, 0.46);
    vec2 q = p - c; float r = length(q); float th = atan(q.y, q.x);
    float band = sin(th*6. + log(r + 0.03)*7.5 - t*0.12 + uSeed);
    float silk = 0.5 + 0.5*band;
    float fade = smoothstep(0.03, 0.5, r) * (1. - smoothstep(0.95, 1.7, r));
    col = vec3(1.) - 0.115*pow(silk, 2.6)*fade;
    col += 0.05*pow(1. - silk, 10.)*fade;
    col = mix(col, col*vec3(0.985,0.99,1.0), fade);
  }
  else {                                 /* burst: light on the dark ground */
    col = INK;
    vec2 c = vec2(0.5*a, 0.52);
    vec2 q = p - c; float r = length(q*vec2(0.8,1.)); float th = atan(q.y, q.x);
    float n = noise(vec2(th*3.0 + uSeed, t*0.08));
    float rays = pow(0.5 + 0.5*sin(th*7. + n*5.), 7.);
    float env = smoothstep(0.18, 0.62, r) * exp(-max(0., r - 0.65)*1.6);
    vec3 tint = mix(GOLD, SKY, smoothstep(-0.5, 0.5, q.x));
    col += tint * rays * env * 0.95;
    float ring = exp(-pow((r - 0.62 - 0.02*sin(t*0.3))*16., 2.)) * (0.35 + 0.65*pow(0.5 + 0.5*sin(th*2. + t*0.1), 3.));
    col += mix(GOLD, vec3(1.), 0.4) * ring * 0.55;
    col *= 0.55 + 0.45*smoothstep(0.0, 0.45, r);
  }

  /* fine grain so gradients never band */
  col += (hash(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) - 0.5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`;

  const MODES = { ribbons: 0, streaks: 1, swirl: 2, burst: 3 };

  function makeField(canvas) {
    const mode = MODES[canvas.dataset.field] ?? 0;
    const seed = parseFloat(canvas.dataset.seed || '0');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
    if (!gl) { canvas.parentElement.classList.add('no-gl'); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn('field:', e); canvas.parentElement.classList.add('no-gl'); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime');
    gl.uniform1f(gl.getUniformLocation(prog, 'uMode'), mode);
    gl.uniform1f(gl.getUniformLocation(prog, 'uSeed'), seed);
    const uIntro = gl.getUniformLocation(prog, 'uIntro');
    const waits = mode === 0 && canvas.closest('.sec--hero') && document.documentElement.classList.contains('intro-on');
    let intro = waits ? 0 : 1, introStart = 0;
    gl.uniform1f(uIntro, intro);

    const quality = mode === 0 ? 1 : 0.6;           /* soft looks render at lower resolution */
    let w = 0, h = 0, visible = false, raf = 0, t0 = performance.now() - seed * 4000;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.5) * quality;
      w = Math.max(1, Math.round(r.width * dpr)); h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h);
    };
    const draw = (now) => {
      if (introStart) {
        const k = Math.min(1, (now - introStart) / 2200);
        intro = 1 - Math.pow(1 - k, 3);
        gl.uniform1f(uIntro, intro);
        if (k >= 1) introStart = 0;
      }
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('is-ready');
    };
    const loop = (now) => { draw(now); if ((visible && !reduce) || introStart) raf = requestAnimationFrame(loop); };
    if (waits) document.addEventListener('anj:intro', () => {
      introStart = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }, { once: true });
    size(); draw(performance.now());
    new ResizeObserver(() => { size(); if (!visible || reduce) draw(performance.now()); }).observe(canvas);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    }, { rootMargin: '100px' }).observe(canvas);
  }
  document.querySelectorAll('canvas[data-field]').forEach(makeField);

  /* ---------------------------------------------------------------- 2. Menu */
  const toggle = document.querySelector('.hdr__menu');
  const panel = document.getElementById('menu');
  if (toggle && panel) {
    const set = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('span').textContent = open ? 'Close' : 'Menu';
      document.documentElement.classList.toggle('menu-open', open);
      panel.hidden = !open;
      if (open) panel.querySelector('a')?.focus({ preventScroll: true });
    };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { set(false); toggle.focus(); } });
    document.querySelector('.menu-scrim')?.addEventListener('click', () => set(false));
    panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  }

  /* header: a light veil once scrolled, light text over dark sections */
  const root = document.documentElement;
  const darks = [...document.querySelectorAll('.sec--dark')];
  const onScroll = () => {
    root.classList.toggle('is-scrolled', scrollY > 24);
    const y = 36;
    root.classList.toggle('on-dark', darks.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------- 3. Reveal */
  /* big headings rise word by word from behind a mask; the rest fades up */
  const split = (el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'sw';
          const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    const c = el.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith(' '));
    el.setAttribute('aria-label', c.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    [...el.querySelectorAll('.sw')].forEach(w => w.setAttribute('aria-hidden', 'true'));
    el.setAttribute('data-split', '');
  };
  if (!reduce) document.querySelectorAll('h1[data-reveal], h2.t-display[data-reveal], h2.t-xl[data-reveal]').forEach(split);

  const startReveals = () => {
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { threshold: 0.15 });
      document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
    } else {
      document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));
    }
  };

  /* ---------------------------------------------------------------- 3b. Opening sequence */
  const introEl = document.querySelector('.intro');
  if (root.classList.contains('intro-on') && introEl && !reduce) {
    const mark = introEl.querySelector('.intro__mark');
    const logo = document.querySelector('.hdr .logo');
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      root.classList.add('intro-docked');
      introEl.remove();
      root.classList.remove('intro-on');
      try { sessionStorage.setItem('anj-intro', '1'); } catch (e) {}
    };
    const dock = () => {
      const a = mark.getBoundingClientRect(), b = logo.getBoundingClientRect();
      const s = b.height / a.height * 0.95;
      const dx = (b.left + 34) - a.left, dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      const ease = 'cubic-bezier(.5,0,0,1)';
      mark.style.transformOrigin = 'left center';
      mark.animate([{ transform: 'none', opacity: 1, offset: 0 }, { opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0, offset: 1 }],
        { duration: 800, easing: ease, fill: 'forwards' });
      setTimeout(() => {
        root.classList.add('intro-docked');                 /* header fades in where the mark lands */
        document.dispatchEvent(new Event('anj:intro'));     /* ribbons sweep in */
        introEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' })
          .finished.then(finish);
        startReveals();
      }, 380);
    };
    if (document.readyState === 'complete') setTimeout(dock, 2500);
    else addEventListener('load', () => setTimeout(dock, Math.max(600, 2500 - performance.now())), { once: true });
    setTimeout(() => { if (!done) { document.dispatchEvent(new Event('anj:intro')); startReveals(); finish(); } }, 7000);
  } else {
    introEl?.remove();
    root.classList.add('intro-docked');
    startReveals();
  }

  /* ---------------------------------------------------------------- 4a. Grant check */
  const check = document.getElementById('grant-check');
  if (check) {
    const SCHEMES = {
      seed:   { name: 'Seed and prototype grants', eg: 'Startup India Seed Fund, NIDHI-PRAYAS' },
      sector: { name: 'Sector and deep-tech grants', eg: 'BIRAC, MeitY and DST schemes' },
      state:  { name: 'State startup policies', eg: 'Maharashtra, Karnataka, Delhi' },
      msme:   { name: 'MSME and export schemes', eg: 'CGTMSE, Market Development' },
    };
    const out = document.getElementById('grant-result');
    check.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(check);
      const stage = d.get('stage'), sector = d.get('sector'), dpiit = d.get('dpiit'), need = d.get('need');
      const hits = [];
      if (['idea', 'prototype', 'mvp'].includes(stage) || need === 'prototype')
        hits.push(['seed', 'Your stage fits early grants for a proof of concept, MVP or first trials.']);
      if (['bio', 'energy', 'ai', 'hardware'].includes(sector) || need === 'rnd')
        hits.push(['sector', 'Your sector or R&D need matches the ministry and department schemes for technology.']);
      if (dpiit === 'yes' || need === 'patent')
        hits.push(['state', dpiit === 'yes' ? 'DPIIT recognition opens state policies: patent refunds, cloud credits and sustenance grants.' : 'Patent refunds sit in state startup policies; most need DPIIT recognition first.']);
      if (stage === 'revenue' || need === 'credit' || need === 'export')
        hits.push(['msme', 'With revenue, collateral-free credit and export schemes become worth a look.']);
      if (dpiit !== 'yes' && !hits.some(h => h[0] === 'state'))
        hits.push(['state', 'Getting DPIIT recognition is often the first step; it opens most state policies.']);
      out.innerHTML = '';
      const list = document.createElement('ul');
      list.className = 'result__list';
      hits.forEach(([k, why]) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${SCHEMES[k].name}</strong><span class="result__eg">${SCHEMES[k].eg}</span><span>${why}</span>`;
        list.appendChild(li);
      });
      const head = document.createElement('p');
      head.className = 'result__head';
      head.textContent = `${hits.length} scheme ${hits.length === 1 ? 'type' : 'types'} to ask us about`;
      const note = document.createElement('p');
      note.className = 'result__note';
      note.innerHTML = 'A first pointer, not an eligibility decision. Each scheme sets its own rules. <a class="ulink" href="contact.html">Book a consultation</a>';
      out.append(head, list, note);
      out.hidden = false;
      out.focus({ preventScroll: false });
    });
  }

  /* ---------------------------------------------------------------- 4b. Consultation form */
  const form = document.getElementById('consult');
  if (form) {
    const status = form.querySelector('[data-status]');
    form.addEventListener('submit', (e) => {
      let bad = 0, first = null;
      form.querySelectorAll('[required]').forEach(f => {
        const err = document.getElementById(f.id + '-err');
        const ok = f.type === 'email' ? /.+@.+\..+/.test(f.value) : f.value.trim().length > 1;
        f.setAttribute('aria-invalid', String(!ok));
        if (err) err.hidden = ok;
        if (!ok) { bad++; first = first || f; }
      });
      if (bad) { e.preventDefault(); status.textContent = `${bad} ${bad === 1 ? 'field' : 'fields'} to fix.`; first.focus(); return; }
      /* without a form service the mailto stands in: compose the message into the body */
      e.preventDefault();
      const d = new FormData(form);
      const body = [...d.entries()].map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `${form.getAttribute('action')}?subject=${encodeURIComponent('Consultation request: ' + (d.get('company') || ''))}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app should open with the request filled in.';
    });
  }
})();
