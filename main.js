(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header border on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  function closeMenu() {
    if (!nav.classList.contains('open')) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target) && !toggle.contains(e.target)) closeMenu(); });
  window.addEventListener('hashchange', closeMenu);
  window.addEventListener('popstate', closeMenu);
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'Menu';
    }
  });

  /* Explainer video: show native controls once the visitor chooses to play */
  var video = document.getElementById('explainer');
  var playBtn = document.querySelector('.video-play');
  if (video && playBtn) {
    playBtn.addEventListener('click', function () {
      video.controls = true;
      playBtn.hidden = true;
      video.play();
      video.focus();
    });
  }

  /* Cubosome loop: plays while visible, with a pause control; never autoplays with reduced motion */
  var cubo = document.querySelector('.cubo video');
  var cuboBtn = document.querySelector('.cubo-toggle');
  if (cubo && cuboBtn) {
    var cuboWanted = !reduceMotion, cuboVisible = false;
    function cuboSync() {
      if (cuboWanted && cuboVisible) cubo.play().catch(function () {}); else cubo.pause();
      cuboBtn.classList.toggle('paused', !cuboWanted);
      cuboBtn.setAttribute('aria-label', cuboWanted ? 'Pause animation' : 'Play animation');
    }
    cuboBtn.addEventListener('click', function () { cuboWanted = !cuboWanted; cuboSync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { cuboVisible = en[0].isIntersecting; cuboSync(); }, { threshold: 0.2 }).observe(cubo);
    } else { cuboVisible = true; }
    cuboSync();
  }

  /* Team bios in a dialog, so the grid itself stays perfectly regular */
  var dialog = document.querySelector('.bio-dialog');
  var lastBtn = null;
  var openedAt = 0;
  document.querySelectorAll('.bio-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var person = btn.closest('.person');
      dialog.querySelector('#bio-name').textContent = person.querySelector('h4').textContent;
      dialog.querySelector('.role').textContent = person.querySelector('.role').textContent;
      dialog.querySelector('.bio-avatar').innerHTML = person.querySelector('.avatar').outerHTML;
      dialog.querySelector('.bio-body').innerHTML = person.querySelector('.bio').innerHTML;
      lastBtn = btn;
      openedAt = Date.now();
      document.documentElement.classList.add('dialog-open');
      try { history.pushState({ nmBio: true }, ''); } catch (e) {}
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    });
  });
  if (dialog) {
    dialog.querySelector('.bio-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog && Date.now() - openedAt > 400) dialog.close(); });
    var closingFromBack = false;
    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('dialog-open');
      if (!closingFromBack && history.state && history.state.nmBio) history.back();
      closingFromBack = false;
      if (lastBtn) lastBtn.focus({ preventScroll: true });
    });
    window.addEventListener('popstate', function () {
      if (dialog.open) { closingFromBack = true; dialog.close(); }
    });
  }

  /* ---------- Tumour targeting animation ---------- */
  var svg = document.getElementById('epr');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function ease(t) { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function mix(c1, c2, t) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(lerp(a >> 16, b >> 16, t)), g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  var C = {
    tissueBg: '#fbf5e8', cell: '#f3e6cc', cellStroke: '#e2cfa8', cellNuc: '#a39a86',
    lumen: '#f9e4e6', endo: '#eca7ad', endoStroke: '#d0848b', endoNuc: '#fbe3ad',
    tumourBg: '#e4ece6', tumour: '#93b39a', tumourStroke: '#72967b', tumourNuc: '#4b6851', dead: '#d3dbd5',
    np: '#2e2c9a', drug: '#d1353b', rbc: '#c9474f', rbcIn: '#a8323a'
  };
  var VESSEL_TOP = 166, VESSEL_BOT = 234, WALL = 18, BR_L = 462, BR_R = 518;
  var GAPS = [292, 338, 384, 430, 476, 522];

  var gBack = el('g', {}, svg);
  el('rect', { x: 0, y: 0, width: 1000, height: 150, fill: C.tissueBg }, gBack);
  el('path', { d: 'M40 262 C200 252 380 258 444 262 L536 262 C650 256 830 252 962 268 C988 380 976 480 958 560 L46 560 C24 470 18 360 40 262 Z', fill: C.tumourBg }, gBack);

  // Healthy tissue cells
  var gTissue = el('g', {}, svg);
  for (var row = 0; row < 4; row++) {
    for (var col = 0; col < 26; col++) {
      var cx = col * 40 + (row % 2 ? 20 : 0) + (rnd() - .5) * 6;
      var cy = 20 + row * 36 + (rnd() - .5) * 5;
      var r = 15 + rnd() * 3;
      if (cy + r > 147) r = 147 - cy;
      el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: r.toFixed(1), fill: C.cell, stroke: C.cellStroke, 'stroke-width': 1.5 }, gTissue);
      el('circle', { cx: (cx + (rnd() - .5) * 4).toFixed(1), cy: cy.toFixed(1), r: 5, fill: C.cellNuc }, gTissue);
    }
  }

  // Tumour cells
  var gTumour = el('g', {}, svg);
  var tumourCells = [];
  for (var ty = 292; ty < 560; ty += 44) {
    for (var tx = 72; tx < 950; tx += 50) {
      var x = tx + ((ty / 44) % 2 ? 25 : 0) + (rnd() - .5) * 12;
      var y = ty + (rnd() - .5) * 10;
      if (x > 414 && x < 566) continue;
      if (x < 60 || x > 945) continue;
      var g = el('g', {}, gTumour);
      var rot = Math.round(rnd() * 180);
      var body = el('ellipse', { cx: 0, cy: 0, rx: (18 + rnd() * 5).toFixed(1), ry: (14 + rnd() * 4).toFixed(1), fill: C.tumour, stroke: C.tumourStroke, 'stroke-width': 1.5 }, g);
      var nuc = el('ellipse', { cx: (rnd() * 4 - 2).toFixed(1), cy: 0, rx: 6.5, ry: 5, fill: C.tumourNuc }, g);
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot + ')');
      tumourCells.push({ g: g, body: body, nuc: nuc, x: x, y: y, rot: rot });
    }
  }

  // Vessel lumens
  var gLumen = el('g', {}, svg);
  el('rect', { x: 0, y: VESSEL_TOP, width: 1000, height: VESSEL_BOT - VESSEL_TOP, fill: C.lumen }, gLumen);
  el('rect', { x: BR_L, y: VESSEL_BOT, width: BR_R - BR_L, height: 330, fill: C.lumen }, gLumen);

  var gMoving = el('g', {}, svg);
  var gRelease = el('g', {}, svg);

  // Endothelial walls (drawn above particles so particles can only leave through gaps)
  var gWall = el('g', {}, svg);
  function endoH(x, y) {
    el('rect', { x: x, y: y, width: 36, height: WALL, rx: 7, fill: C.endo, stroke: C.endoStroke, 'stroke-width': 1.3 }, gWall);
    el('ellipse', { cx: x + 18, cy: y + WALL / 2, rx: 6, ry: 3.2, fill: C.endoNuc }, gWall);
  }
  function endoV(x, y) {
    el('rect', { x: x, y: y, width: WALL, height: 34, rx: 7, fill: C.endo, stroke: C.endoStroke, 'stroke-width': 1.3 }, gWall);
    el('ellipse', { cx: x + WALL / 2, cy: y + 17, rx: 3.2, ry: 6, fill: C.endoNuc }, gWall);
  }
  for (var wx = -10; wx < 1000; wx += 38) {
    endoH(wx, VESSEL_TOP - WALL);
    if (wx + 36 < BR_L - WALL - 2 || wx > BR_R + WALL + 2) endoH(wx, VESSEL_BOT);
  }
  for (var wy = 252; wy < 560; wy += 46) { endoV(BR_L - WALL, wy); endoV(BR_R, wy); }

  // Labels (hidden on small screens; the legend below covers them)
  var gL = el('g', { 'class': 'lbls' }, svg);
  function label(text, tx, ty, px, py) {
    var w = text.length * 9.2 + 22;
    if (px !== undefined) {
      el('path', { 'class': 'lbl-line', d: 'M' + (tx + w / 2) + ' ' + (ty + (py > ty ? 30 : 0)) + ' L' + px + ' ' + py }, gL);
      el('circle', { 'class': 'lbl-dot', cx: px, cy: py, r: 3.5 }, gL);
    }
    el('rect', { x: tx, y: ty, width: w, height: 30, rx: 15, fill: '#fff', stroke: '#15143a', 'stroke-opacity': .15 }, gL);
    el('text', { 'class': 'lbl', x: tx + 11, y: ty + 20.5 }, gL).textContent = text;
  }
  label('Healthy tissue', 24, 14);
  label('Tight vessel wall', 640, 104, 700, 157);
  label('Leaky tumour vessel', 596, 286, 538, 338);
  label('Tumour tissue', 770, 516);
  var flow = el('g', {}, gL);
  el('rect', { x: 846, y: 185, width: 132, height: 30, rx: 15, fill: '#fff', stroke: '#15143a', 'stroke-opacity': .15 }, flow);
  el('text', { 'class': 'lbl', x: 858, y: 205.5 }, flow).textContent = 'Blood flow';
  el('path', { d: 'M950 200 l14 0 m-6 -6 l6 6 l-6 6', stroke: '#15143a', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, flow);

  function nanoparticle(parent) {
    var g = el('g', {}, parent);
    el('circle', { r: 7.5, fill: C.np }, g);
    el('circle', { r: 3, fill: '#fff' }, g);
    return g;
  }
  function rbc(parent) {
    var g = el('g', {}, parent);
    el('ellipse', { rx: 11.5, ry: 6.5, fill: C.rbc }, g);
    el('ellipse', { rx: 5, ry: 2.4, fill: C.rbcIn }, g);
    return g;
  }

  // Free-flowing traffic in the main vessel
  var LANES = [184, 200, 216];
  var traffic = [];
  for (var i = 0; i < 15; i++) {
    var isRbc = i % 5 === 1 || i % 5 === 3;
    traffic.push({
      g: isRbc ? rbc(gMoving) : nanoparticle(gMoving),
      lane: LANES[i % 3] + (rnd() - .5) * 6,
      offset: rnd() * 1080,
      speed: isRbc ? 120 + rnd() * 30 : 140 + rnd() * 30,
      phase: rnd() * 6
    });
  }

  // Particles that take the tumour branch, each to a target tumour cell
  function nearest(px, py) {
    var best = null, bd = 1e9;
    tumourCells.forEach(function (c) {
      if (c.taken) return;
      var d = (c.x - px) * (c.x - px) + (c.y - py) * (c.y - py);
      if (d < bd) { bd = d; best = c; }
    });
    best.taken = true;
    return best;
  }
  var aims = [[398, 300], [600, 318], [392, 392], [612, 430], [340, 342], [668, 372], [400, 486], [604, 520]];
  var hidden = el('g', { visibility: 'hidden' }, svg);
  var targets = aims.map(function (a, k) {
    var cell = nearest(a[0], a[1]);
    var left = cell.x < 490;
    var gy = GAPS.reduce(function (p, c) { return Math.abs(c - cell.y) < Math.abs(p - cell.y) ? c : p; });
    var exitX = left ? BR_L - WALL - 10 : BR_R + WALL + 10;
    var laneX = left ? 482 : 498;
    var d = 'M -30 200 L 430 200 C 488 200 ' + laneX + ' 214 ' + laneX + ' 262 L ' + laneX + ' ' + gy +
            ' L ' + exitX + ' ' + gy + ' Q ' + ((exitX + cell.x) / 2) + ' ' + gy + ' ' + cell.x.toFixed(1) + ' ' + cell.y.toFixed(1);
    var path = el('path', { d: d }, hidden);
    var len = path.getTotalLength();
    var start = 0.4 + k * 1.15;
    var travel = len / 165;
    var np = nanoparticle(gMoving);
    np.setAttribute('opacity', 0);
    var dots = [];
    for (var j = 0; j < 7; j++) dots.push(el('circle', { r: 3.2, fill: C.drug, opacity: 0 }, gRelease));
    return { cell: cell, path: path, len: len, start: start, arrive: start + travel, np: np, dots: dots };
  });
  var lastEvent = Math.max.apply(null, targets.map(function (t) { return t.arrive; })) + 2.4;
  var RESET = 1.4;
  var T = lastEvent + RESET;

  function render(t) {
    var i, tr;
    for (i = 0; i < traffic.length; i++) {
      tr = traffic[i];
      var x = ((t * tr.speed + tr.offset) % 1080) - 40;
      var y = tr.lane + Math.sin(t * 1.3 + tr.phase) * 3;
      tr.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
    }
    var lt = t % T;
    var resetK = lt > lastEvent ? ease((lt - lastEvent) / RESET) : 0;
    targets.forEach(function (tg) {
      var c = tg.cell;
      // travelling particle
      if (lt >= tg.start && lt < tg.arrive + 0.45) {
        var p = clamp((lt - tg.start) / (tg.arrive - tg.start));
        var pt = tg.path.getPointAtLength(p * tg.len);
        var s = lt > tg.arrive ? 1 - (lt - tg.arrive) / 0.45 : 1;
        tg.np.setAttribute('opacity', 1);
        tg.np.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(' + Math.max(s, 0).toFixed(3) + ')');
      } else {
        tg.np.setAttribute('opacity', 0);
      }
      // drug release burst
      var rk = (lt - tg.arrive - 0.3) / 1.3;
      tg.dots.forEach(function (dot, j) {
        if (rk > 0 && rk < 1) {
          var ang = (j / tg.dots.length) * Math.PI * 2 + c.rot / 50;
          var rr = 4 + ease(rk) * 22;
          dot.setAttribute('cx', (c.x + Math.cos(ang) * rr).toFixed(1));
          dot.setAttribute('cy', (c.y + Math.sin(ang) * rr * 0.8).toFixed(1));
          dot.setAttribute('opacity', (rk < .2 ? rk / .2 : 1 - (rk - .2) / .8).toFixed(2));
        } else dot.setAttribute('opacity', 0);
      });
      // cell response
      var dk = ease((lt - tg.arrive - 0.6) / 1.6) * (1 - resetK);
      var sc = 1 - dk * 0.42;
      c.g.setAttribute('transform', 'translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') rotate(' + c.rot + ') scale(' + sc.toFixed(3) + ')');
      c.body.setAttribute('fill', mix(C.tumour, C.dead, dk));
      c.body.setAttribute('stroke', mix(C.tumourStroke, '#b9c4bc', dk));
      c.nuc.setAttribute('opacity', (1 - dk * 0.75).toFixed(2));
      c.g.setAttribute('opacity', (1 - dk * 0.25).toFixed(2));
    });
  }

  var btn = document.querySelector('.epr-toggle');
  var label = btn.querySelector('.epr-label');
  var CYCLES = 2;                       // play the story twice, then rest on the final frame
  var END = T * (CYCLES - 1) + lastEvent;
  var playing = !reduceMotion, visible = false, raf = null, clock = 0, last = null, finished = false;
  function frame(ts) {
    if (last !== null) clock += Math.min((ts - last) / 1000, 0.1);
    last = ts;
    if (clock >= END) { clock = END; render(clock); finished = true; playing = false; raf = null; ui(); return; }
    render(clock);
    raf = requestAnimationFrame(frame);
  }
  function ui() {
    btn.classList.toggle('paused', !playing);
    label.textContent = playing ? 'Pause' : (finished ? 'Replay' : 'Play');
    btn.setAttribute('aria-label', playing ? 'Pause animation' : (finished ? 'Replay animation' : 'Play animation'));
  }
  function sync() {
    if (playing && visible) { if (!raf) { last = null; raf = requestAnimationFrame(frame); } }
    else if (raf) { cancelAnimationFrame(raf); raf = null; }
    ui();
  }
  function toggleEpr() {
    if (finished) { finished = false; clock = 0; playing = true; }
    else playing = !playing;
    sync();
  }
  btn.addEventListener('click', toggleEpr);
  svg.addEventListener('click', toggleEpr);
  clock = reduceMotion ? lastEvent - 0.5 : 0;
  if (reduceMotion) { finished = false; }
  render(clock);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(svg);
  } else { visible = true; sync(); }
  sync();
})();

/* Enquiry form: tailors fields to the enquiry type, names who will reply, and sends via Web3Forms */
(function () {
  'use strict';
  var form = document.getElementById('enquiry');
  if (!form) return;
  var sent = document.getElementById('enq-sent');
  var errBox = document.getElementById('enq-error');
  var submitBtn = form.querySelector('button[type="submit"]');
  var readers = document.querySelectorAll('.reader-list li');
  var orgInput = document.getElementById('f-org');
  var orgLabel = form.querySelector('.org-label');
  var orgOpt = form.querySelector('.org-opt');
  var msg = document.getElementById('f-msg');
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var DRAFT_KEY = 'nanomed-enquiry-draft';
  var emailInput = document.getElementById('f-email');
  var emailHint = document.getElementById('email-hint');
  var orgErr = document.getElementById('err-org');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  form.noValidate = true;

  var TYPES = {
    partnering: { subject: 'Partnering enquiry', owner: 'Dr Minoo Moghaddam', first: 'Minoo', org: 'Organisation', orgRequired: true,
      prompt: 'Tell us about your interest, for example the therapeutic area, your stage of development and the kind of arrangement you have in mind.' },
    research: { subject: 'Research collaboration enquiry', owner: 'Professor Ross Smith', first: 'Ross', org: 'Institution', orgRequired: true,
      prompt: 'Briefly describe the research question and what you would like to explore together.' },
    investment: { subject: 'Investment enquiry', owner: 'Ariya Iwato', first: 'Ariya', org: 'Fund or organisation', orgRequired: false,
      prompt: 'Tell us a little about yourself and what you would like to discuss.' },
    media: { subject: 'Media enquiry', owner: 'Dr Minoo Moghaddam', first: 'Minoo', org: 'Publication or outlet', orgRequired: true,
      prompt: 'What is the story, and when is your deadline?' },
    other: { subject: 'General enquiry', owner: 'Dr Minoo Moghaddam', first: 'Minoo', org: 'Organisation', orgRequired: false,
      prompt: 'How can we help?' }
  };

  Object.keys(TYPES).forEach(function (k) { TYPES[k].key = k; });

  function currentType() {
    var r = form.querySelector('input[name="Enquiry type"]:checked');
    return r ? r.getAttribute('data-type') : null;
  }

  function applyType() {
    var key = currentType();
    var cfg = key ? TYPES[key] : null;
    form.querySelectorAll('[data-show]').forEach(function (el) {
      el.hidden = !key || el.getAttribute('data-show').split(' ').indexOf(key) === -1;
    });
    orgLabel.textContent = cfg ? cfg.org : 'Organisation';
    orgOpt.hidden = !!(cfg && cfg.orgRequired);
    orgInput.required = !!(cfg && cfg.orgRequired);
    if (!orgInput.required) showError('err-org', false);
    orgErr.textContent = 'Enter your ' + (cfg ? cfg.org.toLowerCase() : 'organisation') + '.';
    msg.placeholder = cfg ? cfg.prompt : 'How can we help?';
    readers.forEach(function (li) {
      li.classList.toggle('owner', !!key && li.getAttribute('data-owns').split(' ').indexOf(key) !== -1);
    });
    if (key) showError('err-type', false);
  }

  function selectType(key) {
    var r = form.querySelector('input[data-type="' + key + '"]');
    if (r) { r.checked = true; applyType(); }
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'Enquiry type') applyType();
  });
  document.querySelectorAll('[data-enquiry]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!sent.hidden) reset();
      selectType(a.getAttribute('data-enquiry'));
    });
  });

  function showError(id, on) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = !on;
    var field = form.querySelector('[data-err="' + id + '"]');
    if (!field) return;
    if (on) { field.setAttribute('aria-describedby', id); field.setAttribute('aria-invalid', 'true'); }
    else { field.removeAttribute('aria-describedby'); field.removeAttribute('aria-invalid'); }
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
  function fieldOk(input) {
    var v = input.value.trim();
    if (input.required && v === '') return false;
    if (input.type === 'email' && v !== '' && !EMAIL_RE.test(v)) return false;
    return input.checkValidity();
  }

  var COMMON = ['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'bigpond.com', 'optusnet.com.au', 'protonmail.com'];
  var REAL = ['ymail.com', 'mail.com', 'gmx.com', 'gmx.net', 'aol.com', 'msn.com', 'live.com', 'me.com', 'fastmail.com', 'zoho.com', 'yandex.com', 'hey.com', 'outlook.com.au', 'hotmail.com.au', 'yahoo.com.au', 'bigpond.net.au'];
  function distance(a, b) {
    var d = [], i, k;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (k = 0; k <= b.length; k++) d[0][k] = k;
    for (i = 1; i <= a.length; i++) for (k = 1; k <= b.length; k++)
      d[i][k] = Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function suggestEmail() {
    var v = emailInput.value.trim(), at = v.lastIndexOf('@');
    emailHint.hidden = true;
    if (at < 1) return;
    var domain = v.slice(at + 1).toLowerCase();
    if (!domain || COMMON.indexOf(domain) !== -1 || REAL.indexOf(domain) !== -1 || domain.split('.')[0].length < 5) return;
    var best = null;
    COMMON.forEach(function (c) { var dd = distance(domain, c); if (dd > 0 && dd <= 2 && (!best || dd < best.d)) best = { c: c, d: dd }; });
    if (!best) return;
    var fixed = v.slice(0, at + 1) + best.c;
    emailHint.innerHTML = '';
    emailHint.appendChild(document.createTextNode('Did you mean ' + fixed + '? '));
    var use = document.createElement('button');
    use.type = 'button'; use.className = 'text-btn'; use.textContent = 'Use this';
    use.addEventListener('click', function () { emailInput.value = fixed; emailHint.hidden = true; saveDraft(); emailInput.focus(); });
    emailHint.appendChild(use);
    emailHint.hidden = false;
  }
  emailInput.addEventListener('blur', suggestEmail);

  /* Keep a draft through a refresh or an accidental reload (this tab only) */
  function saveDraft() {
    try {
      var d = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'hidden' || el.name === 'botcheck' || el.type === 'submit') return;
        if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
        else if (el.type === 'checkbox') { if (el.checked) (d[el.name] = d[el.name] || []).push(el.value); }
        else d[el.name] = el.value;
      });
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (e) {}
  }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function restoreDraft() {
    var d;
    try { d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) { d = null; }
    if (!d) return;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !(el.name in d) || el.type === 'hidden' || el.name === 'botcheck') return;
      if (el.type === 'radio') el.checked = el.value === d[el.name];
      else if (el.type === 'checkbox') el.checked = d[el.name].indexOf(el.value) !== -1;
      else el.value = d[el.name];
    });
  }
  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);

  function validate() {
    var first = null;
    var typeOk = !!currentType();
    showError('err-type', !typeOk);
    if (!typeOk) first = form.querySelector('input[name="Enquiry type"]');
    [['f-name', 'err-name'], ['f-email', 'err-email'], ['f-org', 'err-org'], ['f-msg', 'err-msg']].forEach(function (pair) {
      var input = document.getElementById(pair[0]);
      if (input.type === 'email') input.value = input.value.trim();
      var bad = !fieldOk(input);
      showError(pair[1], bad);
      if (bad && !first) first = input;
    });
    if (first) {
      first.focus({ preventScroll: true });
      var target = first.type === 'radio' ? document.getElementById('enq-types') : first.closest('.field');
      var msgEl = first.type === 'radio' ? document.getElementById('err-type') : target.querySelector('.err:not([hidden])') || target;
      var y = target.getBoundingClientRect().top + window.scrollY - 96;
      var msgBottom = msgEl.getBoundingClientRect().bottom + window.scrollY;
      if (msgBottom - y > window.innerHeight - 24) y = msgBottom - window.innerHeight + 24;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    return !first;
  }

  // Clear a field's error as soon as it is fixed
  form.addEventListener('input', function (e) {
    var id = e.target.getAttribute('data-err');
    if (id && e.target.getAttribute('aria-invalid') === 'true' && fieldOk(e.target)) showError(id, false);
  });

  function makeRef() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
    var buf = new Uint8Array(4);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < 4; i++) out += chars[buf[i] % chars.length];
    var d = new Date();
    return 'NM-' + String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + out;
  }

  function val(name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }

  var SENT_KEY = 'nanomed-enquiry-sent';
  function showSent(data, cfg, quiet) {
    if (!quiet) { try { sessionStorage.setItem(SENT_KEY, JSON.stringify({ at: Date.now(), data: data, type: cfg.key })); } catch (e) {} }
    sent.querySelector('.ref').textContent = data.Reference;
    sent.querySelector('.owner-line').textContent = cfg.first + ' will reply to ' + data.email + '. We aim to reply within two business days.';
    var dl = sent.querySelector('.enq-summary');
    dl.innerHTML = '';
    [['Enquiry', data['Enquiry type']], ['Programmes', data['Programmes of interest']], [cfg.org, data[cfg.org]], ['Message', data.message]].forEach(function (row) {
      if (!row[1]) return;
      var div = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = row[0];
      var dd = document.createElement('dd'); dd.textContent = row[1];
      div.appendChild(dt); div.appendChild(dd); dl.appendChild(div);
    });
    readers.forEach(function (li) { li.classList.toggle('owner', li.getAttribute('data-owns').split(' ').indexOf(cfg.key) !== -1); });
    form.hidden = true;
    sent.hidden = false;
    if (quiet) return;
    sent.focus({ preventScroll: true });
    var top = sent.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function reset() {
    clearDraft();
    try { sessionStorage.removeItem(SENT_KEY); } catch (e) {}
    form.reset();
    emailHint.hidden = true;
    applyType();
    sent.hidden = true;
    form.hidden = false;
  }
  sent.querySelector('.enq-again').addEventListener('click', function () {
    reset();
    var first = form.querySelector('input[name="Enquiry type"]');
    if (first) first.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.hidden = true;
    if (!validate()) return;
    var key = currentType();
    var cfg = TYPES[key];
    var ref = makeRef();
    var programmes = Array.prototype.map.call(form.querySelectorAll('input[name="Programmes of interest"]:checked'), function (c) { return c.value; }).join('; ');
    var org = val('Organisation');
    var name = val('name');
    var data = {
      access_key: val('access_key'),
      subject: cfg.subject + ' ' + ref + ': ' + name + (org ? ', ' + org : ''),
      from_name: 'NanoMed website',
      replyto: val('email'),
      'Reply owner': cfg.owner,
      'Reference': ref,
      'Enquiry type': form.querySelector('input[name="Enquiry type"]:checked').value,
      'name': name,
      'email': val('email')
    };
    if (org) data[cfg.org] = org;
    if (val('Role')) data['Role'] = val('Role');
    if (key === 'partnering' && programmes) data['Programmes of interest'] = programmes;
    data['message'] = val('message');

    // Spam trap: bots tick the hidden box. Pretend it worked and send nothing.
    if (form.elements.botcheck.checked) { clearDraft(); form.reset(); applyType(); showSent(data, cfg); return; }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending\u2026';
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().then(function (j) { return r.ok && j && j.success; });
    }).then(function (ok) {
      if (ok) { clearDraft(); form.reset(); applyType(); emailHint.hidden = true; showSent(data, cfg); } else throw new Error('not sent');
    }).catch(function (err) {
      errBox.innerHTML = '';
      var msgText = (err && err.name === 'AbortError')
        ? 'We couldn\u2019t confirm your enquiry was sent. Please email '
        : 'Your enquiry couldn\u2019t be sent. Check your connection and try again, or email ';
      errBox.appendChild(document.createTextNode(msgText));
      var a = document.createElement('a'); a.href = 'mailto:info@nanomed.com.au'; a.textContent = 'info@nanomed.com.au';
      errBox.appendChild(a); errBox.appendChild(document.createTextNode('.'));
      errBox.hidden = false;
    }).then(function () {
      clearTimeout(timer);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send enquiry';
      if (!errBox.hidden) {
        submitBtn.focus({ preventScroll: true });
        var r = errBox.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 16 || r.top < 80) window.scrollBy({ top: r.bottom - window.innerHeight + 32, behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });

  restoreDraft();
  applyType();
  (function restoreSent() {
    var s;
    try { s = JSON.parse(sessionStorage.getItem(SENT_KEY) || 'null'); } catch (e) { s = null; }
    if (!s || !TYPES[s.type] || Date.now() - s.at > 30 * 60 * 1000) return;
    showSent(s.data, TYPES[s.type], true);
  })();
  window.addEventListener('pageshow', function () { applyType(); });
  window.addEventListener('load', function () { applyType(); });
})();
