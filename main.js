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
  document.querySelectorAll('.bio-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var person = btn.closest('.person');
      dialog.querySelector('#bio-name').textContent = person.querySelector('h4').textContent;
      dialog.querySelector('.role').textContent = person.querySelector('.role').textContent;
      dialog.querySelector('.bio-avatar').innerHTML = person.querySelector('.avatar').outerHTML;
      dialog.querySelector('.bio-body').innerHTML = person.querySelector('.bio').innerHTML;
      lastBtn = btn;
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    });
  });
  if (dialog) {
    dialog.querySelector('.bio-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { if (lastBtn) lastBtn.focus(); });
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
