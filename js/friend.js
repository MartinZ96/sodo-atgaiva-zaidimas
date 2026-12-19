// Draugystė su Pūkiu: glostymas, maitinimas, žaidimas ir draugystės lygiai.
// Be jokio spaudimo: draugystė niekada nemažėja, praleistos dienos nebaudžiamos.
const Friend = (() => {
  const MAX_LVL = 20, MAX_TREATS = 5;
  const CAP = { pet: 3, play: 2, feed: 3 };   // kiek kartų per dieną veiksmas duoda draugystės
  const XP = { pet: 1, play: 2, feed: 3 };
  const need = (l) => 10 + 2 * (l - 1);        // kiek reikia nuo lygio l iki l+1
  const UNLOCKS = [
    { lvl: 1, id: 'pet', ico: '🤲', name: 'Glostymas' },
    { lvl: 3, id: 'emotion', ico: '😉', name: 'Nauja emocija', desc: 'Paglostytas Pūkis mirkteli ir siunčia širdeles' },
    { lvl: 5, id: 'hat', ico: '👒', name: 'Speciali kepurė', reward: { slot: 'hat', id: 'friend' } },
    { lvl: 10, id: 'house', ico: '🏠', name: 'Pūkio būdelė' },
    { lvl: 15, id: 'dance', ico: '💃', name: 'Nauja animacija', desc: 'Pūkis išmoksta šokti' },
    { lvl: 20, id: 'scarf', ico: '🧣', name: 'Auksinė skarelė', reward: { slot: 'scarf', id: 'friend_gold' } },
  ];
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };

  function st() {
    const d = Store.data;
    if (!d.friend) d.friend = { xp: 0, lvl: 1, treats: 2, day: '', pet: 0, play: 0, feed: 0, last: 0 };
    const f = d.friend;
    if (f.day !== today()) { f.day = today(); f.pet = 0; f.play = 0; f.feed = 0; }
    return f;
  }
  const has = (id) => st().lvl >= UNLOCKS.find((u) => u.id === id).lvl;
  // Ar Pūkis seniai matė žaidėją (bent 2 dienos) – tik pasidžiaugia, nieko neatima
  function missed() {
    const f = st();
    return f.last > 0 && Date.now() - f.last > 2 * 864e5;
  }

  // Veiksmas: grąžina { ok, xp, ups:[atrakinimai], full } arba { ok:false, why }
  function act(kind) {
    const f = st();
    if (kind === 'feed') {
      if (f.feed >= CAP.feed) return { ok: false, why: 'full' };
      if (f.treats <= 0) return { ok: false, why: 'none' };
      f.treats--;
    }
    const gain = f[kind] < CAP[kind] && f.lvl < MAX_LVL ? XP[kind] : 0;
    f[kind]++;
    f.last = Date.now();
    f.xp += gain;
    const ups = [];
    while (f.lvl < MAX_LVL && f.xp >= need(f.lvl)) {
      f.xp -= need(f.lvl);
      f.lvl++;
      const u = UNLOCKS.find((x) => x.lvl === f.lvl);
      ups.push({ lvl: f.lvl, unlock: u || null });
      if (u && u.reward) {
        const o = Store.data.owned[u.reward.slot];
        if (!o.includes(u.reward.id)) o.push(u.reward.id);
        Store.data.outfit[u.reward.slot] = u.reward.id;
        ART.setOutfit(Store.data.outfit);
      }
    }
    if (f.lvl >= MAX_LVL) f.xp = 0;
    Store.save();
    return { ok: true, xp: gain, ups, full: f[kind] >= CAP[kind] };
  }
  function earnTreat() {
    const f = st();
    f.treats = Math.min(MAX_TREATS, f.treats + 1);
  }
  // Ženkliukas skiltyje: šiandien dar neužsukta arba laukia skanėstas
  function attention() {
    const f = st();
    return (f.pet === 0 && f.play === 0 && f.feed === 0) || (f.treats > 0 && f.feed < CAP.feed && f.feed === 0);
  }
  const progress = () => { const f = st(); return f.lvl >= MAX_LVL ? 1 : f.xp / need(f.lvl); };
  const nextUnlock = () => UNLOCKS.find((u) => u.lvl > st().lvl) || null;

  return { st, has, act, earnTreat, attention, missed, progress, nextUnlock, need, UNLOCKS, CAP, MAX_LVL, MAX_TREATS };
})();
