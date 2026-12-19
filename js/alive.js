// Gyvas sodas II: drugeliai tupia ant gėlių, bitės skraido tarp avilių, vėjo gūsiai,
// ratilai vandenyje, linguojančios gėlės, Pūkio dienotvarkė ir vakare įsižiebiantys žibintai.
const Alive = (() => {
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const lite = () => document.documentElement.classList.contains('lite');

  const FLOWERS = ['it_lilies', 'it_sunflowers', 'it_lavender', 'it_poppies', 'it_clover', 'it_orchids', 'it_hanging', 'it_beds',
    'it_citrus', 'it_pumpkins', 'it_monstera', 'it_butterflies', 'it_rows', 'it_harvest', 'it_mushrooms'];
  const SWAY = ['it_lilies', 'it_sunflowers', 'it_lavender', 'it_poppies', 'it_clover', 'it_orchids', 'it_hanging', 'it_monstera',
    'it_citrus', 'it_reeds', 'it_rows', 'it_sheaves', 'it_beds', 'it_leaves'];
  const TREES = ['it_willow', 'it_linden', 'it_tree', 'it_trees', 'it_pine', 'it_palm', 'it_hazel'];
  const HIVES = ['it_beehive', 'it_hives', 'it_honeyhouse'];
  const LAMPS = ['it_lights', 'it_lanterns', 'it_chandelier'];
  const WATER_IT = ['it_pond', 'it_water', 'it_fountain'];
  // Atviro vandens plotai sodo paveiksle (x1,y1,x2,y2 procentais)
  const WATER_ZONE = { tvenkinys: [[22, 56, 72, 74]] };

  let gen = 0, scene = null, layer = null, zoneId = '', per = 'day', lastInput = Date.now();
  let pk = null, pkHome = '', pkLeft = 0, pkState = 'idle';

  const home = () => { const s = document.getElementById('screen-home'); return s && s.classList.contains('active'); };
  // setTimeout, kuris nustoja, kai sodas perpiešiamas, ir palaukia, kol žaidėjas grįš į sodą
  function later(fn, ms) {
    const g = gen;
    setTimeout(function run() {
      if (g !== gen || !scene || !scene.isConnected) return;
      if (document.hidden || !home()) return setTimeout(run, 1500);
      fn();
    }, ms);
  }
  // Daikto vieta sodo paveiksle procentais
  function box(el) {
    const s = scene.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (!s.width) return null;
    return { x: ((b.left - s.left) / s.width) * 100, y: ((b.top - s.top) / s.height) * 100, w: (b.width / s.width) * 100, h: (b.height / s.height) * 100 };
  }
  const items = (keys) => [...scene.querySelectorAll('.gst[data-it]')].filter((e) => keys.includes(e.dataset.it));
  function add(cls, html = '') {
    const e = document.createElement('div');
    e.className = cls;
    e.innerHTML = html;
    layer.appendChild(e);
    return e;
  }
  // Perkelia skraiduolį (centras x,y %) – grąžina kelionės trukmę (ms)
  function fly(e, x, y, speed) {
    const cx = parseFloat(e.dataset.x || x), cy = parseFloat(e.dataset.y || y);
    const dist = Math.hypot(x - cx, (y - cy) * 0.65);
    const ms = Math.max(500, dist * speed);
    e.style.setProperty('--d', ms + 'ms');
    e.style.left = x + '%';
    e.style.top = y + '%';
    e.classList.toggle('lt', x < cx);
    e.dataset.x = x;
    e.dataset.y = y;
    return ms;
  }
  function flowerSpot() {
    const f = items(FLOWERS);
    if (!f.length) return null;
    const b = box(pick(f));
    return b && [b.x + b.w * r(0.25, 0.75), b.y + b.h * r(0.1, 0.35)];
  }

  // 🦋 Drugelis atskrenda, nutupia ant gėlės, pailsi ir skrenda prie kitos
  function lander() {
    const s0 = flowerSpot();
    if (!s0) return;
    const e = add('', Ambient.bfly());
    const b = e.firstElementChild;
    e.remove();
    b.classList.add('lander');
    b.style.animationDelay = '0s';
    layer.appendChild(b);
    const fromL = Math.random() < 0.5;
    b.dataset.x = fromL ? -6 : 106;
    b.dataset.y = r(8, 40);
    b.style.left = b.dataset.x + '%';
    b.style.top = b.dataset.y + '%';
    void b.offsetWidth;
    let hops = 2 + Math.floor(Math.random() * 3);
    const step = () => {
      if (b.classList.contains('shoo')) return;
      const s = hops > 0 ? flowerSpot() : null;
      if (!s) {
        const ms = fly(b, Math.random() < 0.5 ? -8 : 108, r(0, 30), 60);
        later(() => { b.remove(); later(lander, r(4000, 9000)); }, ms + 100);
        return;
      }
      hops--;
      b.classList.remove('sit');
      const ms = fly(b, s[0], s[1], 70);
      later(() => { if (b.classList.contains('shoo')) return; b.classList.add('sit'); later(step, r(2600, 5200)); }, ms);
    };
    // Paspaustas drugelis nuskrenda
    b.onclick = (ev) => {
      ev.stopPropagation();
      if (b.classList.contains('shoo')) return;
      b.classList.add('shoo');
      b.classList.remove('sit');
      Sfx.sparkle();
      const ms = fly(b, parseFloat(b.dataset.x) < 50 ? -10 : 110, -8, 25);
      later(() => { b.remove(); later(lander, r(3000, 6000)); }, ms + 100);
    };
    later(step, 60);
  }

  // 🐝 Bitės skraido tarp avilių ir gėlių
  const BEE = '<svg viewBox="0 0 24 18"><ellipse class="bw" cx="9" cy="4.5" rx="4.2" ry="3.4" fill="rgba(235,245,255,.85)" stroke="rgba(120,140,160,.5)" stroke-width=".6"/><ellipse class="bw" cx="14" cy="4" rx="3.6" ry="3" fill="rgba(235,245,255,.8)" stroke="rgba(120,140,160,.5)" stroke-width=".6"/><ellipse cx="12" cy="11" rx="8" ry="5.6" fill="#f3c23a"/><path d="M9 6 V16 M13 5.6 V16.4" stroke="#3a2a1a" stroke-width="2.2"/><circle cx="19" cy="10" r="3.4" fill="#3a2a1a"/><circle cx="20" cy="9.2" r=".9" fill="#fff"/></svg>';
  function bees() {
    const hv = items(HIVES);
    if (!hv.length) return;
    const n = Math.min(lite() ? 2 : 4, hv.length * 2);
    const hiveSpot = () => { const b = box(pick(hv)); return b && [b.x + b.w * r(0.3, 0.7), b.y + b.h * r(0.3, 0.6)]; };
    for (let i = 0; i < n; i++) {
      const e = add('alive-bee', `<i>${BEE}</i>`);
      const s = hiveSpot();
      if (!s) return;
      e.dataset.x = s[0];
      e.dataset.y = s[1];
      e.style.left = s[0] + '%';
      e.style.top = s[1] + '%';
      const step = () => {
        const toFlower = Math.random() < 0.55;
        const t = (toFlower && flowerSpot()) || (Math.random() < 0.5 ? hiveSpot() : [r(10, 90), r(15, 70)]);
        if (!t) return;
        const ms = fly(e, t[0], t[1], 35);
        later(step, ms + r(700, 2200));
      };
      e.onclick = (ev) => {
        ev.stopPropagation();
        Sfx.buzz();
        layer.querySelectorAll('.alive-bee').forEach((o) => fly(o, Math.max(2, Math.min(98, parseFloat(o.dataset.x) + r(-25, 25))), Math.max(4, parseFloat(o.dataset.y) - r(8, 25)), 12));
      };
      later(step, r(200, 2500));
    }
  }

  // 🌻 Gėlės ir medžiai švelniai linguoja
  function sway() {
    for (const e of items(SWAY.concat(TREES))) {
      e.classList.add('sw');
      e.style.setProperty('--sd', r(2.8, 4.6).toFixed(2) + 's');
      e.style.setProperty('--sa', (TREES.includes(e.dataset.it) ? r(0.35, 0.6) : r(0.9, 1.6)).toFixed(2) + 'deg');
      e.style.animationDelay = '-' + r(0, 4).toFixed(2) + 's';
    }
  }

  // 🍂 Vėjo gūsis: augalai pasilenkia, per sodą perlekia lapai
  const LEAF = ['#e9c25a', '#d9a640', '#c98a3a', '#b9c46a', '#9fb75a'];
  let snowy = false;
  function gust() {
    scene.classList.add('gust');
    setTimeout(() => scene && scene.classList.remove('gust'), 2700);
    const n = (snowy ? 10 : 4) + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const l = snowy ? add('alive-gleaf flake', '<i></i>') : add('alive-gleaf', `<i style="animation-duration:${r(0.5, 0.9).toFixed(2)}s"><svg viewBox="0 0 12 8"><ellipse cx="6" cy="4" rx="5.5" ry="2.6" fill="${pick(LEAF)}"/><path d="M1 4 H11" stroke="rgba(80,50,20,.4)" stroke-width=".6"/></svg></i>`);
      l.style.top = r(10, 75) + '%';
      l.style.setProperty('--wy', r(-40, 40).toFixed(0) + 'px');
      l.style.animationDuration = r(2.2, 3.4).toFixed(2) + 's';
      l.style.animationDelay = r(0, 0.6).toFixed(2) + 's';
      setTimeout(() => l.remove(), 4300);
    }
    later(gust, r(16000, 30000));
  }

  // 💧 Ratilai vandenyje
  function waterSpots() {
    const out = (WATER_ZONE[zoneId] || []).slice();
    for (const e of items(WATER_IT)) {
      const b = box(e);
      if (b) out.push([b.x + b.w * 0.25, b.y + b.h * 0.6, b.x + b.w * 0.75, b.y + b.h * 0.85]);
    }
    return out;
  }
  function ripple(x, y, big) {
    if (!layer) return;
    const e = add('alive-ripple' + (big ? ' big' : ''));
    e.style.left = x + '%';
    e.style.top = y + '%';
    setTimeout(() => e.remove(), 2600);
  }
  function ripples() {
    const w = waterSpots();
    if (!w.length) return;
    const loop = () => {
      const [x1, y1, x2, y2] = pick(w);
      ripple(r(x1, x2), r(y1, y2));
      later(loop, r(1200, 3200));
    };
    later(loop, 800);
  }

  // ✨ Vakare įsižiebia žibintai
  function lamps() {
    if (per !== 'evening' && per !== 'night') return;
    const amb = scene.parentElement && scene.parentElement.querySelector('.ambient');
    if (!amb) return;
    items(LAMPS).forEach((el, i) => {
      // Paveikslėlis dar nepasikrovęs – palaukiam
      if (!el.complete || !el.naturalWidth) { el.addEventListener('load', () => scene && scene.contains(el) && glow(el, i, amb), { once: true }); return; }
      glow(el, i, amb);
    });
  }
  function glow(el, i, amb) {
    {
      const a = amb.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const wide = el.dataset.it === 'it_lights';
      const g = document.createElement('div');
      g.className = 'lamp-glow' + (wide ? ' wide' : '');
      const cx = ((b.left + b.width / 2 - a.left) / a.width) * 100;
      const cy = ((b.top + b.height * (wide ? 0.45 : 0.35) - a.top) / a.height) * 100;
      const w = ((b.width * (wide ? 1.05 : 2.2)) / a.width) * 100;
      g.style.cssText = `left:${cx - w / 2}%;top:${cy}%;width:${w}%;animation-delay:${0.4 + i * 0.5}s,${r(0, 2).toFixed(2)}s`;
      amb.appendChild(g);
    }
  }

  // 🐶 Pūkis vaikštinėja, žiovauja ir užmiega
  function face(expr) {
    if (!pk) return;
    pk.innerHTML = expr ? ART.pukis(expr) : pkHome;
  }
  function zzz(on) {
    if (!pk) return;
    clearInterval(pk._z);
    if (!on) return;
    const el = pk;
    const puff = () => {
      if (!el.isConnected || el !== pk) return clearInterval(el._z);
      const b = box(el);
      if (!b) return;
      const z = add('alive-z', 'z');
      z.style.left = b.x + b.w * 0.68 + '%';
      z.style.top = b.y + b.h * 0.12 + '%';
      setTimeout(() => z.remove(), 2600);
    };
    puff();
    el._z = setInterval(puff, 1300);
  }
  function sleep() {
    pkState = 'sleep';
    face('sleep');
    zzz(true);
  }
  function wake() {
    zzz(false);
    pkState = 'busy';
    face('surprised');
    Sfx.boing();
    setTimeout(() => {
      if (!pk || !pk.isConnected) return;
      if (per === 'night') return sleep();
      face(null);
      pkState = 'idle';
    }, 1100);
  }
  function walk() {
    pkState = 'busy';
    const b = box(pk);
    if (!b) { pkState = 'idle'; return; }
    let dx = r(4, 9) * (Math.random() < 0.5 ? -1 : 1);
    if (pkLeft + dx < 1 || pkLeft + b.w + dx > 99) dx = -dx;
    pk.classList.add('walker', 'walking');
    pk.style.left = pkLeft + dx + '%';
    later(() => {
      pk.classList.remove('walking');
      later(() => {
        pk.classList.add('walking');
        pk.style.left = pkLeft + '%';
        later(() => { pk.classList.remove('walking'); pkState = 'idle'; }, 2300);
      }, r(1500, 3500));
    }, 2300);
  }
  function yawn() {
    pkState = 'busy';
    face('surprised');
    pk.classList.add('yawn');
    const b = box(pk);
    if (b) {
      const y = add('alive-yawn', '🥱');
      y.style.left = b.x + b.w * 0.72 + '%';
      y.style.top = b.y + '%';
      setTimeout(() => y.remove(), 1800);
    }
    later(() => { pk.classList.remove('yawn'); face(null); pkState = 'idle'; }, 1500);
  }
  function pukisLife() {
    const tick = () => {
      if (pkState === 'idle') {
        const idle = Date.now() - lastInput;
        if (idle > 45000) sleep();
        else if (idle > 7000) (Math.random() < 0.6 ? walk : yawn)();
      }
      later(tick, r(5000, 9000));
    };
    later(tick, r(6000, 9000));
  }

  function start(garden, zid) {
    gen++;
    if (pk) clearInterval(pk._z);
    zoneId = zid;
    per = Ambient.period();
    scene = garden.querySelector('.gscene');
    if (!scene) { scene = null; return; }
    layer = document.createElement('div');
    layer.className = 'alive';
    scene.appendChild(layer);
    if (!garden._alive) {
      garden._alive = true;
      // Bet koks prisilietimas prie sodo – Pūkis pabunda
      garden.addEventListener('pointerdown', (e) => {
        lastInput = Date.now();
        if (pk && pkState === 'sleep' && e.target.closest && e.target.closest('.gchar') === pk) wake();
      }, true);
    }
    lastInput = Date.now();
    // Sodas dar nematomas (pvz., titulinis ekranas) – pradedam, kai bus parodytas
    if (!scene.getBoundingClientRect().width) later(setup, 400);
    else setup();
  }
  function setup() {
    if (!scene.getBoundingClientRect().width) return later(setup, 400);
    pk = scene.querySelector('.gchar[data-who=""]');
    pkState = 'idle';
    if (pk) {
      pkHome = pk.innerHTML;
      pkLeft = parseFloat(pk.style.left) || 0;
      if (per === 'night') sleep();
      else pukisLife();
    }
    const wild = !scene.querySelector('.gst[data-it]');
    if (!lite()) sway();
    lamps();
    // Žiemą (sniegas) bitės, drugeliai ir ratilai ilsisi, o vėjas neša snaiges
    snowy = !!(Events.season() && Events.season().snow);
    if (!lite() && per !== 'night') later(gust, r(8000, 15000));
    if (snowy) return;
    ripples();
    if (per !== 'night') {
      bees();
      if (!wild) later(lander, r(1500, 4000));
    }
  }

  return { start, ripple: (x, y) => ripple(x, y, true) };
})();
