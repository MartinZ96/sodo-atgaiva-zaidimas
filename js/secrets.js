// Slapti radiniai: kiekvienoje zonoje po 3 mažus daiktus, kyšančius iš už atgaivintų objektų.
// Retkarčiais jie sublizga; radus – į Albumo kolekciją, o surinkus visus zonos – dovana.
const Secrets = (() => {
  // host – už kurio sodo objekto slepiasi; side – kurioje pusėje; y – aukštis objekte (0 viršus, 1 apačia)
  const LIST = [
    { id: 'key', zone: 'terasa', ico: '🗝️', name: 'Auksinis raktelis', host: 'bench', side: 'r', y: 0.78 },
    { id: 'letter', zone: 'terasa', ico: '✉️', name: 'Senas laiškas', host: 'greenhouse', side: 'l', y: 0.86 },
    { id: 'yarn', zone: 'terasa', ico: '🧶', name: 'Siūlų kamuoliukas', host: 'shelf', side: 'l', y: 0.8 },
    { id: 'spoon', zone: 'kiemas', ico: '🥄', name: 'Sidabrinis šaukštelis', host: 'well', side: 'r', y: 0.86 },
    { id: 'bell', zone: 'kiemas', ico: '🔔', name: 'Varpelis', host: 'gazebo', side: 'l', y: 0.82 },
    { id: 'teddy', zone: 'kiemas', ico: '🧸', name: 'Meškiukas', host: 'beds', side: 'l', y: 0.55 },
    { id: 'glasses', zone: 'darzas', ico: '👓', name: 'Dygliuko akiniai', host: 'shed', side: 'r', y: 0.88 },
    { id: 'carrot', zone: 'darzas', ico: '🥕', name: 'Auksinė morka', host: 'pumpkins', side: 'r', y: 0.6, gold: true },
    { id: 'glove', zone: 'darzas', ico: '🧤', name: 'Sodininko pirštinė', host: 'cart', side: 'r', y: 0.82 },
    { id: 'crown', zone: 'bitynas', ico: '👑', name: 'Bičių karalienės karūnėlė', host: 'hives', side: 'l', y: 0.82 },
    { id: 'honeypot', zone: 'bitynas', ico: '🍯', name: 'Medaus puodynėlė', host: 'honeyhouse', side: 'r', y: 0.88 },
    { id: 'ribbon', zone: 'bitynas', ico: '🎀', name: 'Zuzės kaspinėlis', host: 'table', side: 'r', y: 0.6 },
    { id: 'notes', zone: 'oranzerija', ico: '🎼', name: 'Kvaksės natos', host: 'shelves', side: 'l', y: 0.72 },
    { id: 'shell', zone: 'oranzerija', ico: '🐚', name: 'Jūros kriauklė', host: 'fountain', side: 'r', y: 0.88 },
    { id: 'cup', zone: 'oranzerija', ico: '☕', name: 'Arbatos puodelis', host: 'palm', side: 'r', y: 0.88 },
    { id: 'recipe', zone: 'malunas', ico: '📜', name: 'Senas pyrago receptas', host: 'oven', side: 'l', y: 0.82 },
    { id: 'candle', zone: 'malunas', ico: '🕯️', name: 'Agotos žvakė', host: 'haystacks', side: 'r', y: 0.82 },
    { id: 'compass', zone: 'malunas', ico: '🧭', name: 'Kompasas', host: 'gate', side: 'r', y: 0.86 },
    { id: 'hook', zone: 'tvenkinys', ico: '🎣', name: 'Auksinis kabliukas', host: 'rods', side: 'r', y: 0.5 },
    { id: 'ring', zone: 'tvenkinys', ico: '💍', name: 'Pamestas žiedas', host: 'jetty', side: 'l', y: 0.86 },
    { id: 'paperboat', zone: 'tvenkinys', ico: '⛵', name: 'Popierinis laivelis', host: 'lilies', side: 'r', y: 0.62 },
    { id: 'goldnut', zone: 'riesutynas', ico: '🌰', name: 'Auksinis riešutas', host: 'hazel', side: 'r', y: 0.86, gold: true },
    { id: 'magicshroom', zone: 'riesutynas', ico: '🍄', name: 'Stebuklingas grybas', host: 'stumptable', side: 'l', y: 0.8 },
    { id: 'map', zone: 'riesutynas', ico: '🗺️', name: 'Lobio žemėlapis', host: 'nutstore', side: 'r', y: 0.82 },
  ];
  const found = (id) => !!(Store.data.secrets && Store.data.secrets[id]);
  const ofZone = (zid) => LIST.filter((s) => s.zone === zid);
  const zoneCount = (zid) => ofZone(zid).filter((s) => found(s.id)).length;

  let gen = 0;
  // Paslepia zonos radinius sode. onFound(secret, n, total) – kai žaidėjas randa
  function place(garden, zi, onFound) {
    const g = ++gen;
    const zid = Garden.ZONES[zi].id;
    const todo = ofZone(zid).filter((s) => !found(s.id));
    if (!todo.length) return;
    const tryPlace = (left = 40) => {
      if (g !== gen) return;
      const scene = garden.querySelector('.gscene');
      if (!scene || !scene.isConnected) return;
      const sr = scene.getBoundingClientRect();
      if (!sr.width) return left > 0 && setTimeout(() => tryPlace(left - 1), 500);
      const els = [];
      for (const s of todo) {
        const host = scene.querySelector(`.gst[data-it="it_${s.host}"]`);
        if (!host) continue;                      // objektas dar neatgaivintas
        if (!host.complete || !host.naturalWidth) { host.addEventListener('load', () => tryPlace(0), { once: true }); continue; }
        const b = host.getBoundingClientRect();
        const x = ((b.left - sr.left + b.width * (s.side === 'r' ? 0.9 : 0.1)) / sr.width) * 100;
        const y = ((b.top - sr.top + b.height * s.y) / sr.height) * 100;
        if (scene.querySelector(`.secret[data-s="${s.id}"]`)) continue;
        const e = document.createElement('button');
        e.className = 'secret' + (s.gold ? ' gold' : '') + (s.side === 'r' ? ' r' : '');
        e.dataset.s = s.id;
        e.setAttribute('aria-label', '?');
        e.innerHTML = `<span>${s.ico}</span>`;
        e.style.left = x + '%';
        e.style.top = y + '%';
        e.style.zIndex = (parseInt(host.style.zIndex, 10) || 1) + 1;
        e.style.fontSize = Math.max(13, sr.width * 0.034) + 'px';
        e.onclick = (ev) => {
          ev.stopPropagation();
          if (e.classList.contains('got')) return;
          Store.data.secrets = Store.data.secrets || {};
          Store.data.secrets[s.id] = Date.now();
          Store.save();
          e.classList.add('got');
          e.style.zIndex = 30;
          setTimeout(() => e.remove(), 1300);
          onFound(s, zoneCount(zid), ofZone(zid).length, e);
        };
        scene.appendChild(e);
        els.push(e);
      }
      // Retkarčiais vienas iš paslėptų sublizga
      const glint = () => {
        if (g !== gen || !scene.isConnected) return;
        const left = els.filter((e) => e.isConnected && !e.classList.contains('got'));
        if (!left.length) return;
        const e = left[Math.floor(Math.random() * left.length)];
        e.classList.remove('glint'); void e.offsetWidth; e.classList.add('glint');
        setTimeout(glint, 7000 + Math.random() * 8000);
      };
      if (els.length) setTimeout(glint, 3000 + Math.random() * 4000);
    };
    tryPlace();
  }

  return { LIST, found, ofZone, zoneCount, place };
})();
