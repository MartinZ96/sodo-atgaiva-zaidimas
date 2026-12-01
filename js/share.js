// Dalijimasis: nupiešiam gražią kortelę (PNG, 1080×1350) ir atidarom telefono „Dalintis“ langą.
// Android programėlėje – per Capacitor Share + Filesystem; naršyklėje – Web Share arba paveikslėlio atsisiuntimas.
const ShareCard = (() => {
  const STORE_URL = 'https://play.google.com/store/apps/details?id=lt.sodoatgaiva.zaidimas';
  const WEB_URL = 'https://martinz96.github.io/sodo-atgaiva-zaidimas/';
  const SERIF = 'Georgia, "Noto Serif", "Times New Roman", serif';
  const isApp = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  const load = (src) => new Promise((res) => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const imgUrl = (key) => (typeof Img !== 'undefined' && Img.has(key) ? Img.url(key) : null);

  function roundRect(x, X, Y, W, H, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r);
    x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath();
  }
  // Tekstas sumažinamas, kad tilptų į plotį
  function fit(x, text, cx, y, maxW, size, style = 'bold') {
    let s = size;
    do { x.font = `${style} ${s}px ${SERIF}`; s -= 2; } while (x.measureText(text).width > maxW && s > 18);
    x.fillText(text, cx, y);
  }

  // card: { zone (terasa|kiemas|…), title, big, stars (0–3 ar null), line, face (pukis nuotaika) }
  async function draw(card) {
    const W = 1080, H = 1350;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    // Fonas – sodo zonos paveikslas
    const bg = await load(imgUrl('bg_' + (card.zone || 'terasa')));
    if (bg) { const k = Math.max(W / bg.width, H / bg.height); x.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); }
    else { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6d9a8'); g.addColorStop(1, '#a9c98a'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    // Švelnus šviesus rūkas viršuje, kad tekstas būtų įskaitomas
    const fog = x.createLinearGradient(0, 0, 0, H);
    fog.addColorStop(0, 'rgba(255,246,228,.85)'); fog.addColorStop(0.55, 'rgba(255,246,228,.55)'); fog.addColorStop(1, 'rgba(255,246,228,0)');
    x.fillStyle = fog; x.fillRect(0, 0, W, H);
    // Žaidimo pavadinimas
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#7a3f22';
    x.shadowColor = 'rgba(255,243,220,1)'; x.shadowOffsetY = 4;
    fit(x, T('Sodo atgaiva'), W / 2, 150, W - 160, 96);
    x.shadowColor = 'transparent'; x.shadowOffsetY = 0;
    // Kortelė
    x.save();
    x.shadowColor = 'rgba(70,40,15,.3)'; x.shadowBlur = 50; x.shadowOffsetY = 16;
    roundRect(x, 110, 210, W - 220, card.stars != null ? 560 : 470, 60); x.fillStyle = 'rgba(255,250,240,.95)'; x.fill();
    x.restore();
    x.fillStyle = '#4b3424';
    fit(x, card.title, W / 2, 320, W - 300, 64);
    let y = 320;
    if (card.big) { x.fillStyle = '#a3532c'; fit(x, card.big, W / 2, (y += 140), W - 300, 120); }
    if (card.stars != null) {
      x.font = `bold 140px ${SERIF}`;
      [0, 1, 2].forEach((i) => {
        x.fillStyle = i < card.stars ? '#f2b632' : '#e3d6c0';
        x.fillText('★', W / 2 + (i - 1) * 165, y + 160 + (i === 1 ? 0 : 20));
      });
      y += 160;
    }
    if (card.line) { x.fillStyle = '#6b5440'; fit(x, card.line, W / 2, y + 110, W - 300, 46, 'italic'); }
    // Pūkis apačioje
    const pk = await load(imgUrl('pk_' + (card.face || 'happy')) || `img/pukis_${card.face || 'happy'}.webp`);
    if (pk) { const ph = 470, pw = pk.width * ph / pk.height; x.drawImage(pk, (W - pw) / 2 - 150, H - ph - 140, pw, ph); }
    // Kvietimas
    roundRect(x, 520, 1060, 470, 120, 60); x.fillStyle = '#a3532c'; x.fill();
    x.fillStyle = '#fff';
    fit(x, T('Ar pralenksi mane? 🌸'), 755, 1138, 420, 46);
    return cv;
  }

  async function share(card, text) {
    try {
      const cv = await draw(card);
      const msg = `${text}\n${T('Žaisk nemokamai:')} ${STORE_URL}\n${T('iPhone – naršyklėje:')} ${WEB_URL}`;
      if (isApp()) {
        const { Filesystem, Share } = window.Capacitor.Plugins;
        const data = cv.toDataURL('image/png').split(',')[1];
        const f = await Filesystem.writeFile({ path: 'sodo_atgaiva.png', data, directory: 'CACHE' });
        await Share.share({ title: T('Sodo atgaiva'), text: msg, files: [f.uri], dialogTitle: T('Pasidalink') });
        return true;
      }
      const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
      const file = new File([blob], 'sodo-atgaiva.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: msg, title: T('Sodo atgaiva') });
        return true;
      }
      // Kompiuteryje – atsisiunčiam paveikslėlį
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'sodo-atgaiva.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      return true;
    } catch (e) {
      // Žaidėjas uždarė „Dalintis“ langą – tai ne klaida
      return false;
    }
  }

  return { draw, share };
})();
