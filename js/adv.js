// Kasdieniai nuotykiai: trumpi (15–30 s) žaidimai su sodo draugais atgaivintose zonose.
// Be pralaimėjimų ir laikmačių – tik jaukus užsiėmimas ir mažas prizas kartą per dieną.
const Adv = (() => {
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  const LIST = [
    { id: 'pukis', who: '', zone: 0, kind: 'find', target: 'puppy', title: 'Pasislėpęs šuniukas',
      intro: 'Kažkur terasoje slepiasi mažas šuniukas. Padėk jį surasti!', reward: { type: 'life', n: 1 } },
    { id: 'karolis', who: 'Karolis', zone: 1, kind: 'find', target: 'shiny', title: 'Blizgutis',
      intro: 'Paslėpiau savo blizgutį… ir pamiršau kur! Surask jį!', reward: { type: 'shovel', n: 1 } },
    { id: 'dygliukas', who: 'Dygliukas', zone: 2, kind: 'collect', target: 'mushroom', title: 'Grybų rinkimas',
      intro: 'Po lietaus visur dygsta grybai. Surink dešimt!', reward: { type: 'rake', n: 1 } },
    { id: 'zuze', who: 'Zuzė', zone: 3, kind: 'collect', target: 'honey', title: 'Medaus lašeliai',
      intro: 'Bzz! Padėk surinkti dešimt medaus lašelių!', reward: { type: 'can', n: 1 } },
    { id: 'kvakse', who: 'Kvaksė', zone: 4, kind: 'melody', title: 'Kvaksės daina',
      intro: 'Klausyk mano melodijos ir pakartok ją!', reward: { type: 'moves', n: 1 } },
    { id: 'agota', who: 'Agota', zone: 5, kind: 'count', title: 'Žvaigždžių skaičiavimas',
      intro: 'Uhu! Kai sutems, suskaičiuok, kiek žvaigždžių sužibo danguje.', reward: { type: 'shovel', n: 1 } },
    { id: 'ula', who: 'Ula', zone: 6, kind: 'collect', target: 'lily', title: 'Lelijų žiedai',
      intro: 'Vėjas nuplukdė mano lelijų žiedus! Pagauk aštuonis.', reward: { type: 'can', n: 1 } },
    { id: 'rude', who: 'Rudė', zone: 7, kind: 'dig', title: 'Pamesti riešutai',
      intro: 'Vakar paslėpiau riešutus po lapais… Bet po kuriais?', reward: { type: 'bomb', n: 1 } },
  ];
  const SAY = {
    found: ['Radai!', 'Štai jis!', 'Puiku!'],
    miss: ['Ne čia…', 'Hmm, ieškok toliau.'],
    hint: ['Pažiūrėk atidžiau – kažkas sujudėjo!'],
    warm: ['Šilta! Visai šalia!'],
    cold: ['Šalta… ne čia.'],
    nut: ['Riešutai! Radai!'],
    wrong: ['Oi, ne ta natelė. Paklausyk dar kartą!'],
    listen: ['Klausyk…'],
    yours: ['Dabar tu!'],
    bravo: ['Bravo!'],
    half: ['Jau pusė!'],
    count: ['Kiek žvaigždžių sužibo?'],
    look: ['Žiūrėk į dangų…'],
    almost: ['Beveik! Pažiūrėk dar kartą.'],
  };
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
  function state() {
    const d = Store.data;
    if (!d.adv || d.adv.day !== today()) d.adv = { day: today(), done: [] };
    return d.adv;
  }
  const doneToday = (id) => state().done.includes(id);

  // ---------- Paveiksliukai ----------
  const MUSH = '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="37" rx="11" ry="2.5" fill="rgba(60,35,15,.25)"/><path d="M15 22 Q14 34 16 36 H24 Q26 34 25 22Z" fill="#fbf1dc" stroke="#c9ae86" stroke-width="1"/><path d="M3 23 Q4 6 20 5 Q36 6 37 23 Q20 27 3 23Z" fill="#d94a3a"/><circle cx="12" cy="15" r="2.6" fill="#fff"/><circle cx="22" cy="10" r="2.2" fill="#fff"/><circle cx="29" cy="17" r="2.8" fill="#fff"/><circle cx="19" cy="19" r="1.8" fill="#fff"/></svg>';
  const SHINY = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#f3c64a" stroke="#b8862a" stroke-width="2"/><circle cx="20" cy="20" r="9" fill="none" stroke="#fbe39a" stroke-width="1.5"/><circle cx="16" cy="17" r="1.8" fill="#8a5a1a"/><circle cx="24" cy="17" r="1.8" fill="#8a5a1a"/><circle cx="16" cy="24" r="1.8" fill="#8a5a1a"/><circle cx="24" cy="24" r="1.8" fill="#8a5a1a"/><path d="M11 12 l3 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  const HONEY = () => (Img.has('honey') ? Img.tag('honey') : '<svg viewBox="0 0 40 40"><path d="M20 4 Q31 20 31 26 a11 11 0 0 1 -22 0 Q9 20 20 4Z" fill="#f2b630" stroke="#b97a14" stroke-width="1.5"/><ellipse cx="16" cy="24" rx="3" ry="5" fill="#ffe28a" opacity=".8"/></svg>');
  const LILY = '<svg viewBox="0 0 48 34"><ellipse cx="24" cy="26" rx="22" ry="7" fill="#5f9a4a"/><path d="M24 26 L44 22" stroke="#4a7d38" stroke-width="1.5"/><g fill="#f7b6c8" stroke="#e48aa4" stroke-width=".8"><path d="M24 24 Q12 18 10 8 Q20 12 24 24Z"/><path d="M24 24 Q36 18 38 8 Q28 12 24 24Z"/><path d="M24 24 Q16 10 24 2 Q32 10 24 24Z"/></g><g fill="#fde3ea" stroke="#e48aa4" stroke-width=".7"><path d="M24 24 Q15 20 16 13 Q22 17 24 24Z"/><path d="M24 24 Q33 20 32 13 Q26 17 24 24Z"/></g><circle cx="24" cy="21" r="2.6" fill="#f6cf4a"/></svg>';
  const STAR = '<svg viewBox="0 0 40 40"><path d="M20 3 L24.5 15 L37 15.5 L27 23.5 L30.5 36 L20 28.5 L9.5 36 L13 23.5 L3 15.5 L15.5 15Z" fill="#fff3b0" stroke="#f3c64a" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const NUT = () => (Img.has('nut') ? Img.tag('nut') : '🌰');
  const LEAVES = () => (Img.has('it_leaves') ? Img.tag('it_leaves') : '<span class="adv-emo">🍂</span>');
  const PUPPY = () => `<span class="adv-puppy">${ART.pukis('happy')}</span>`;

  // ---------- Langas ----------
  let ov, field, scene, layer, sayEl, progEl, cur, alive = 0;
  function say(key, text) {
    if (!sayEl) return;
    sayEl.textContent = text || T(pick(SAY[key]));
    sayEl.classList.remove('pop');
    void sayEl.offsetWidth;
    sayEl.classList.add('pop');
  }
  function face(expr) {
    const p = ov && ov.querySelector('.adv-por');
    if (p) p.innerHTML = ART.portrait(cur.who, expr);
  }
  const prog = (n, of) => { if (progEl) progEl.innerHTML = Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); };
  // Vieta lauke procentais
  function box(el) {
    const s = scene.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: ((b.left - s.left) / s.width) * 100, y: ((b.top - s.top) / s.height) * 100, w: (b.width / s.width) * 100, h: (b.height / s.height) * 100 };
  }
  function put(html, cls, x, y, parent = layer) {
    const e = document.createElement('div');
    e.className = 'adv-t ' + cls;
    e.innerHTML = html;
    e.style.left = x + '%';
    e.style.top = y + '%';
    parent.appendChild(e);
    return e;
  }
  function poof(x, y, txt = '?') {
    const p = put(txt, 'adv-poof', x, y);
    setTimeout(() => p.remove(), 800);
  }

  function open(id, onClose) {
    cur = LIST.find((a) => a.id === id);
    const run = ++alive;
    ov = document.createElement('div');
    ov.className = 'adv';
    ov.innerHTML = `<div class="adv-card"><div class="adv-head"><div class="adv-por">${ART.portrait(cur.who, 'happy')}</div>
      <div class="adv-txt"><b>${T(cur.title)}</b><span class="adv-say">${T(cur.intro)}</span></div><button class="adv-x" aria-label="Uždaryti">✕</button></div>
      <div class="adv-field">${Garden.svg(cur.zone, Store.data.garden, null, 'happy')}<div class="adv-layer"></div></div>
      <div class="adv-prog"></div></div>`;
    document.body.appendChild(ov);
    field = ov.querySelector('.adv-field');
    scene = field.querySelector('.gscene') || field.firstElementChild;
    layer = field.querySelector('.adv-layer');
    sayEl = ov.querySelector('.adv-say');
    progEl = ov.querySelector('.adv-prog');
    const close = () => { alive++; ov.remove(); ov = null; if (onClose) onClose(); };
    ov.querySelector('.adv-x').onclick = () => { Sfx.click(); close(); };
    requestAnimationFrame(() => ov && ov.classList.add('in'));
    const live = () => run === alive;
    const game = { find, collect, melody, dig, count }[cur.kind];
    wait(1200).then(() => live() && game(live)).then((ok) => { if (ok && live()) finish(close); });
  }

  async function finish(close) {
    const first = !doneToday(cur.id);
    if (first) {
      state().done.push(cur.id);
      Friend.earnTreat();
      Progress.give(cur.reward);
      Store.save();
    }
    Sfx.win();
    face('happy');
    await wait(500);
    if (!ov) return;
    const card = ov.querySelector('.adv-card');
    const end = document.createElement('div');
    end.className = 'adv-end';
    end.innerHTML = `<div class="adv-end-in"><div class="adv-end-por">${ART.portrait(cur.who, 'happy')}</div><h2>${T('Ačiū, kad padėjai!')}</h2>
      ${first ? `<div class="adv-prize"><span>🦴</span><b>+1</b><span class="adv-pz">${Adv.rewardIcon(cur.reward)}</span><b>+${cur.reward.n}</b></div><p class="muted">${T('Skanėstas Pūkiui ir dovanėlė tau.')}</p>`
        : `<p class="muted">${T('Šiandien prizą jau gavai – bet žaisti vis tiek smagu!')}</p>`}
      <button class="btn primary">${T('Grįžti į sodą')}</button></div>`;
    card.appendChild(end);
    end.querySelector('.btn').onclick = () => { Sfx.click(); close(); };
  }

  // 🔍 Surask pasislėpusį (šuniukas / blizgutis): 3 kartus
  async function find(live) {
    const N = 3;
    prog(0, N);
    for (let k = 0; k < N; k++) {
      if (!live()) return false;
      const hosts = [...scene.querySelectorAll('.gst:not(.tuft):not(.murky)')].filter((e) => { const b = box(e); return b.w > 6 && b.w < 60 && b.y + b.h > 35; });
      const tw = cur.target === 'puppy' ? 8 : 4.5;
      let x, y, z = 6, flip = false;
      if (hosts.length) {
        const h = pick(hosts), b = box(h);
        const side = Math.random() < 0.5;
        flip = !side;
        x = Math.max(3, Math.min(97 - tw, b.x + (side ? b.w * 0.02 - tw * 0.35 : b.w * 0.98 - tw * 0.65)));
        y = Math.min(92, b.y + b.h * r(0.55, 0.8));
        z = Math.max(0, (parseInt(h.style.zIndex, 10) || 1) - 1);
      } else { x = r(5, 90); y = r(45, 85); }
      const t = put(cur.target === 'puppy' ? PUPPY() : SHINY, 'adv-hide ' + cur.target + (flip ? ' flip' : ''), x, y, scene);
      t.style.width = tw + '%';
      t.style.zIndex = z;
      t.style.translate = '0 -60%';
      await new Promise((res) => {
        let hintT = setTimeout(function hint() {
          if (!t.isConnected) return;
          t.classList.remove('peek'); void t.offsetWidth; t.classList.add('peek');
          if (cur.target === 'shiny') Sfx.blip();
          say('hint');
          hintT = setTimeout(hint, 4500);
        }, 7000);
        field.onclick = (e) => {
          if (!live()) return res();
          const hit = e.target.closest && e.target.closest('.adv-hide');
          const sr = scene.getBoundingClientRect();
          if (hit) {
            clearTimeout(hintT);
            field.onclick = null;
            Sfx.sparkle(); Sfx.vibe(15);
            t.classList.add('got');
            t.style.zIndex = 30;
            face('happy');
            say('found');
            prog(k + 1, N);
            setTimeout(() => { t.remove(); res(); }, 1000);
          } else {
            Sfx.click();
            poof(((e.clientX - sr.left) / sr.width) * 100, ((e.clientY - sr.top) / sr.height) * 100);
            if (Math.random() < 0.3) say('miss');
          }
        };
      });
    }
    return live();
  }

  // 🍄🍯 Surink 10 iššokančių daiktų
  async function collect(live) {
    const lily = cur.target === 'lily';
    const N = lily ? 8 : 10;
    let got = 0;
    prog(0, N);
    const html = cur.target === 'honey' ? HONEY : lily ? () => LILY : () => MUSH;
    // Medus – prie avilių ir gėlių; grybai – žemėje
    const spots = cur.target === 'honey'
      ? [...scene.querySelectorAll('.gst[data-it]')].filter((e) => ['it_hives', 'it_beehive', 'it_honeyhouse', 'it_lavender', 'it_clover', 'it_linden'].includes(e.dataset.it)).map(box)
      : [];
    const where = () => {
      if (spots.length) { const b = pick(spots); return [b.x + b.w * r(0.15, 0.85), b.y + b.h * r(0.2, 0.8)]; }
      if (lily) return [r(22, 50), r(58, 72)];   // tvenkinio vanduo
      return [r(6, 92), r(52, 92)];
    };
    return new Promise((res) => {
      const spawn = () => {
        if (!live()) return res(false);
        if (got >= N) return;
        if (layer.querySelectorAll('.adv-pick:not(.got)').length < 4) {
          const [x, y] = where();
          const t = put(html(), 'adv-pick ' + cur.target + (lily ? ' drift' : ''), x, y);
          if (lily) t.style.setProperty('--dx', (Math.random() < 0.5 ? -1 : 1) * r(60, 110) + '%');
          t.onclick = (e) => {
            e.stopPropagation();
            if (t.classList.contains('got') || got >= N) return;
            if (lily) t.style.transform = getComputedStyle(t).transform;
            t.classList.add('got');
            got++;
            Sfx.pop(Math.min(9, 1 + (got % 7)));
            prog(got, N);
            if (got === Math.round(N / 2)) say('half');
            setTimeout(() => t.remove(), 500);
            if (got >= N) { say('found'); setTimeout(() => res(true), 600); }
          };
          setTimeout(() => { if (!t.classList.contains('got')) { t.classList.add('bye'); setTimeout(() => t.remove(), 400); } }, 2800);
        }
        setTimeout(spawn, r(450, 800));
      };
      spawn();
    });
  }

  // 🎵 Pakartok melodiją (3 raundai: 3, 4, 5 natos)
  async function melody(live) {
    const NOTES = [1, 3, 5, 7];
    const pads = document.createElement('div');
    pads.className = 'adv-pads';
    pads.innerHTML = ['#f08aa0', '#f3c64a', '#7cc4e8', '#9ccf6a'].map((c, i) => `<button class="adv-pad" data-i="${i}" style="--c:${c}"><span>♪</span></button>`).join('');
    layer.appendChild(pads);
    const btns = [...pads.children];
    const light = async (i, ms = 420) => { btns[i].classList.add('on'); Sfx.pop(NOTES[i]); await wait(ms); btns[i].classList.remove('on'); };
    const R = 3;
    prog(0, R);
    for (let round = 0; round < R; round++) {
      const seq = Array.from({ length: 3 + round }, () => Math.floor(Math.random() * 4));
      let ok = false;
      while (!ok) {
        if (!live()) return false;
        pads.classList.add('lock');
        say('listen');
        face('wink');
        await wait(700);
        for (const i of seq) { if (!live()) return false; await light(i); await wait(160); }
        pads.classList.remove('lock');
        say('yours');
        face('happy');
        ok = await new Promise((res) => {
          let pos = 0;
          btns.forEach((b) => (b.onclick = () => {
            const i = +b.dataset.i;
            light(i, 260);
            if (i !== seq[pos]) { btns.forEach((x) => (x.onclick = null)); Sfx.bad(); face('surprised'); say('wrong'); return setTimeout(() => res(false), 900); }
            pos++;
            if (pos === seq.length) { btns.forEach((x) => (x.onclick = null)); setTimeout(() => res(true), 350); }
          }));
        });
      }
      prog(round + 1, R);
      say('bravo');
      face('happy');
      Sfx.sparkle();
      await wait(900);
    }
    return live();
  }

  // ⭐ Suskaičiuok žvaigždes naktiniame danguje (3 raundai)
  async function count(live) {
    const R = 3;
    prog(0, R);
    const night = put('', 'adv-night', 0, 0);
    await wait(900);
    for (let round = 0; round < R; round++) {
      const n = 3 + round * 2 + Math.floor(Math.random() * 2);
      let ok = false;
      while (!ok) {
        if (!live()) return false;
        say('look');
        face('normal');
        const stars = [];
        const used = [];
        for (let i = 0; i < n; i++) {
          let x, y, tries = 0;
          do { x = r(6, 94); y = r(6, 42); tries++; } while (tries < 30 && used.some(([a, b]) => Math.abs(a - x) < 9 && Math.abs(b - y) < 12));
          used.push([x, y]);
          const st = put(STAR, 'adv-star', x, y);
          st.style.animationDelay = '0s,' + r(0, 1).toFixed(2) + 's';
          stars.push(st);
          Sfx.pop(1 + (i % 8));
          await wait(520);
          if (!live()) return false;
        }
        await wait(1100);
        stars.forEach((st) => st.classList.add('bye'));
        await wait(450);
        stars.forEach((st) => st.remove());
        say('count');
        face('thinking');
        const opts = [n - 1, n, n + 1].sort(() => Math.random() - 0.5);
        const row = document.createElement('div');
        row.className = 'adv-pads adv-count';
        row.innerHTML = opts.map((v) => `<button class="adv-pad" data-v="${v}" style="--c:#6c7bd0"><span>${v}</span></button>`).join('');
        layer.appendChild(row);
        ok = await new Promise((res) => row.querySelectorAll('.adv-pad').forEach((b) => (b.onclick = () => {
          row.querySelectorAll('.adv-pad').forEach((x) => (x.onclick = null));
          b.classList.add('on');
          if (+b.dataset.v === n) { Sfx.sparkle(); setTimeout(() => res(true), 500); }
          else { Sfx.bad(); face('surprised'); say('almost'); setTimeout(() => res(false), 1100); }
        })));
        row.remove();
      }
      prog(round + 1, R);
      say('bravo');
      face('happy');
      await wait(900);
    }
    night.classList.add('bye');
    return live();
  }

  // 🍂 Rask riešutus po lapais (3 kartus, „šilta/šalta“ užuominos)
  async function dig(live) {
    const N = 3;
    prog(0, N);
    for (let k = 0; k < N; k++) {
      if (!live()) return false;
      const xs = [12, 31, 50, 69, 88];
      const piles = xs.map((x, i) => put(LEAVES(), 'adv-pile', x + r(-3, 3), r(64, 88)));
      const nut = Math.floor(Math.random() * piles.length);
      await new Promise((res) => {
        piles.forEach((p, i) => (p.onclick = (e) => {
          e.stopPropagation();
          if (p.classList.contains('dug')) return;
          p.classList.add('dug');
          Sfx.rustle();
          if (i === nut) {
            piles.forEach((q) => (q.onclick = null));
            const n = put(NUT(), 'adv-nut', parseFloat(p.style.left), parseFloat(p.style.top));
            Sfx.sparkle();
            face('happy');
            say('nut');
            prog(k + 1, N);
            setTimeout(() => { piles.forEach((q) => q.remove()); n.remove(); res(); }, 1200);
          } else say(Math.abs(i - nut) === 1 ? 'warm' : 'cold');
        }));
      });
    }
    return live();
  }

  // Ar nuotykis atrakintas: veikėjo zona atgaivinta iki galo
  function unlocked(a) {
    const start = Garden.zoneStart(a.zone);
    return Store.data.garden - start >= Garden.ZONES[a.zone].items.length;
  }

  return { LIST, open, unlocked, doneToday, rewardIcon: (r) => '' };
})();
