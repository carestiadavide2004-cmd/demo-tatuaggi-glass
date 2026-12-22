/* =====================================================================
   OSSIDIANA — main.js
   Tutto il contenuto arriva da config.js. Animazioni solo con transform,
   opacity e clip-path. Lo scorrimento resta quello naturale.
   ===================================================================== */
(() => {
  'use strict';
  const C = window.CONFIG;
  const D = document, H = D.documentElement;
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const PAGINA = D.body.dataset.pagina || '';
  const S = C.studio;
  if (RIDOTTO) H.classList.add('ridotto');
  // filo d'inchiostro (dichiarato qui: lo usano anche le sezioni disegnate prima)
  const filoBox = $('[data-filo-svg]');
  let filo = null, filoTimer = 0;

  /* ---------- Utilità ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // proporzioni delle foto (larghezza / altezza), dalle uscite di _strumenti/foto.py
  const RAPPORTO = {
    realistico: .632, 'black-grey': 1.506, 'black-grey-2': .667, 'fine-line': .566, 'fine-line-2': 1.5, micro: .667,
    giapponese: 1.5, 'giapponese-2': 1.503, 'giapponese-3': .665, 'old-school': .667, 'old-school-2': 1.5, 'old-school-3': 1.498,
    'neo-traditional': .665, lettering: 1.5, geometrico: .566, blackwork: .667, 'cover-up': .667, acquerello: .667, colore: 1.5,
    'fine-line-3': .667, manifesto: .668, schiena: 1.5, studio: 1.5, 'studio-2': .667, flash: .668, 'flash-2': 1.498, macchina: 1.5,
    nora: .668, elia: .667, irene: .665, bruno: .667
  };
  const SRC = (n) => `assets/img/${n}-640.webp 640w, assets/img/${n}-1280.webp 1280w, assets/img/${n}-1920.webp 1920w`;
  const dim = (n) => { const r = RAPPORTO[n] || 1; return r >= 1 ? { w: 1920, h: Math.round(1920 / r) } : { w: Math.round(1920 * r), h: 1920 }; };
  function foto(n, { sizes = '100vw', alt = '', cls = '', lazy = true, pos = '', extra = '' } = {}) {
    const d = dim(n);
    return `<img${cls ? ` class="${cls}"` : ''} src="assets/img/${n}-1280.webp" srcset="${SRC(n)}" sizes="${sizes}" width="${d.w}" height="${d.h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async"${pos ? ` style="object-position:${pos}"` : ''}${extra}>`;
  }
  const tatuatore = (id) => C.tatuatori.find((t) => t.id === id);
  const stile = (id) => C.stili.find((s) => s.id === id);
  const soloCifre = (n) => String(n || '').replace(/\D/g, '');
  const waLink = (num, testo) => `https://wa.me/${soloCifre(num)}${testo ? `?text=${encodeURIComponent(testo)}` : ''}`;
  const telLink = (num) => `tel:${String(num || '').replace(/[^\d+]/g, '')}`;
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const GIORNI_BREVI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const ICONE = {
    tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M7 2.8h10A4.2 4.2 0 0 1 21.2 7v10a4.2 4.2 0 0 1-4.2 4.2H7A4.2 4.2 0 0 1 2.8 17V7A4.2 4.2 0 0 1 7 2.8Z"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>'
  };

  /* ---------- Ora di Roma ---------- */
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function adesso(d = new Date()) {
    const p = {}; for (const { type, value } of fmt.formatToParts(d)) p[type] = value;
    const chiave = `${p.year}-${p.month}-${p.day}`;
    return { chiave, minuti: +p.hour * 60 + +p.minute, gs: giornoSettimana(chiave) };
  }
  const parti = (k) => k.split('-').map(Number);
  const giornoSettimana = (k) => { const [y, m, d] = parti(k); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const piuGiorni = (k, n) => { const [y, m, d] = parti(k); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const traGiorni = (a, b) => { const [y1, m1, d1] = parti(a), [y2, m2, d2] = parti(b); return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5); };
  const minuti = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dataLunga = (k) => { const [y, m, d] = parti(k); return `${GIORNI[giornoSettimana(k)]} ${d} ${MESI[m - 1]} ${y}`; };

  function apertoOra() {
    const n = adesso();
    if ((C.chiusure || []).includes(n.chiave)) return false;
    return (C.orari[n.gs] || []).some(([a, b]) => n.minuti >= minuti(a) && n.minuti < minuti(b));
  }
  function aggiornaStato() {
    const a = apertoOra();
    $$('[data-stato]').forEach((el) => { el.classList.add('stato'); el.classList.toggle('is-aperto', a); el.textContent = a ? 'Aperto ora' : 'Chiuso ora'; });
  }

  // Funzioni condivise con prenota.js
  window.OS = { C, $, $$, esc, foto, tatuatore, stile, waLink, telLink, soloCifre, adesso, giornoSettimana, piuGiorni, traGiorni, minuti, hhmm, dataLunga, GIORNI, GIORNI_BREVI, MESI, ICONE, RIDOTTO, FINE };

  /* ---------- Testi semplici ---------- */
  $$('[data-t]').forEach((el) => {
    const k = el.dataset.t;
    const v = k === 'studio' ? C.testi.studio : S[k];
    if (v) el.textContent = v;
  });
  $$('[data-citta]').forEach((el) => (el.textContent = S.citta));
  // dati presi da config.js con un percorso, es. data-l="legale.piva" (pagine privacy e crediti)
  $$('[data-l]').forEach((el) => { const v = el.dataset.l.split('.').reduce((o, k) => (o == null ? o : o[k]), C); if (v != null && v !== '') el.textContent = v; });
  $$('[data-l-mail]').forEach((el) => { const v = el.dataset.lMail.split('.').reduce((o, k) => (o == null ? o : o[k]), C); if (v) { el.href = 'mailto:' + v; el.textContent = v; } });
  if (!C.demo) $$('[data-demo]').forEach((el) => el.remove());

  /* ---------- Logo (SVG in linea, così prende il colore del testo) ---------- */
  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M44 7C27 1 8 13 8 33c0 15 10 25 24 25s24-11 24-26S46 9 33 9C22 9 16 19 16 31"/></svg><span>Ossidiana</span>';
  $$('[data-logo]').forEach((el) => (el.innerHTML = LOGO));

  /* ---------- Header, menu e barra del telefono ---------- */
  const testata = $('[data-testata]');
  const menu = $('[data-menu]'), menuBtn = $('[data-menu-apri]');
  function chiudiMenu() {
    if (!menu || menu.hidden) return;
    menu.classList.remove('is-aperto'); menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!menu.classList.contains('is-aperto')) menu.hidden = true; }, RIDOTTO ? 0 : 600);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      if (menu.classList.contains('is-aperto')) return chiudiMenu();
      menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-aperto'));
      menuBtn.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) chiudiMenu(); });
    D.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudiMenu(); });
  }
  const barra = $('[data-barra]');
  if (barra) {
    barra.innerHTML = `<a href="${telLink(S.telefonoLink)}">${ICONE.tel}Chiama</a><a href="${waLink(S.whatsapp, `Ciao ${S.nome}! Vi scrivo dal sito.`)}" target="_blank" rel="noopener">${ICONE.wa}WhatsApp</a><a href="${PAGINA === 'home' ? '#prenota' : 'index.html#prenota'}">${ICONE.cal}Prenota</a>`;
  }
  aggiornaStato(); setInterval(aggiornaStato, 60000);

  /* =====================================================================
     NOME GIGANTE DA BORDO A BORDO (tecnica di Zeta Catering)
     Misura con un canvas i bordi veri della prima e dell'ultima lettera.
     ===================================================================== */
  const tela = D.createElement('canvas').getContext('2d');
  function preparaGigante(g, entrata) {
    const p = $('.gigante__parola', g); if (!p) return;
    const testo = p.textContent.trim();
    p.innerHTML = [...testo].map((c, i) => `<span class="ch" style="--cx:${[30, 70, 45, 60, 35, 55, 65, 40][i % 8]}%;--cy:${[70, 30, 55, 80, 40, 65, 35, 75][i % 8]}%;--d:${entrata ? (.15 + [0, .28, .1, .4, .2, .5, .06, .34][i % 8]).toFixed(2) : 0}s">${esc(c)}</span>`).join('');
    p.setAttribute('aria-hidden', 'true');
  }
  function adatta(g) {
    const p = $('.gigante__parola', g), lettere = p ? $$('.ch', p) : [];
    if (!lettere.length) return;
    const cs = getComputedStyle(g);
    const disp = g.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const st = getComputedStyle(p);
    const misura = (fs) => {
      p.style.fontSize = fs + 'px';
      tela.font = `${st.fontStyle} ${st.fontWeight} ${fs}px ${st.fontFamily}`;
      lettere.forEach((l, i) => {
        const a = l.textContent, b = lettere[i + 1]?.textContent;
        l.style.marginRight = b ? ((tela.measureText(a + b).width - tela.measureText(a).width - tela.measureText(b).width) / fs).toFixed(4) + 'em' : '';
      });
      const pr = lettere[0], ul = lettere[lettere.length - 1];
      const sx = pr.offsetLeft - tela.measureText(pr.textContent).actualBoundingBoxLeft;
      const dx = ul.offsetLeft + tela.measureText(ul.textContent).actualBoundingBoxRight;
      return { sx, w: dx - sx };
    };
    let fs = 100, m = misura(fs);
    fs = fs * disp / m.w; m = misura(fs);
    fs = fs * disp / m.w;
    fs = Math.min(fs, innerHeight * (+g.dataset.max || 0.42));
    m = misura(fs);
    const base = lettere[0].offsetParent === p ? 0 : p.offsetLeft; // offsetLeft delle lettere: rispetto alla parola o al suo contenitore
    p.style.setProperty('--sposta', (-(m.sx - base) + Math.max(0, (disp - m.w) / 2)).toFixed(2) + 'px');
    g.classList.add('is-pronto');
  }
  function fontPronti() {
    if (!D.fonts?.load) return Promise.resolve();
    return Promise.race([
      Promise.all([D.fonts.load('400 100px "Newsreader"', 'OSIDAN'), D.fonts.load('500 17px "Instrument Sans"')]).catch(() => {}),
      new Promise((r) => setTimeout(r, 1800))
    ]);
  }

  /* =====================================================================
     HERO: foto a tutta pagina, parallasse leggera
     ===================================================================== */
  const hero = $('[data-hero]'), apertura = $('[data-apertura]'), cielo = $('[data-cielo]');
  // chi si dissolve scorrendo. L'opacità va sui singoli pezzi: su un contenitore spegnerebbe il vetro dei pulsanti
  const svaniscono = $$('[data-svan]');
  const schegge = $$('.scheggia').map((el) => ({ el, su: +el.dataset.su, mouse: +el.dataset.mouse }));
  const mira = { x: 0, y: 0 }, qui = { x: 0, y: 0 };
  let seguo = false;
  function muoviSchegge() {
    const y = Math.max(0, scrollY);
    schegge.forEach((s) => { s.el.style.transform = `translate3d(${(qui.x * s.mouse).toFixed(1)}px, ${(qui.y * s.mouse - y * s.su).toFixed(1)}px, 0)`; });
  }
  function insegui() {
    qui.x += (mira.x - qui.x) * .06; qui.y += (mira.y - qui.y) * .06;
    muoviSchegge();
    if (Math.abs(mira.x - qui.x) + Math.abs(mira.y - qui.y) > .002) requestAnimationFrame(insegui); else seguo = false;
  }
  if (hero) {
    fontPronti().then(() => { requestAnimationFrame(() => hero.classList.add('is-pronta')); ricalcolaFilo(); });
    if (FINE && !RIDOTTO) apertura.addEventListener('pointermove', (e) => {
      mira.x = .5 - e.clientX / innerWidth; mira.y = .5 - e.clientY / innerHeight;
      if (!seguo) { seguo = true; requestAnimationFrame(insegui); }
    }, { passive: true });
    // fuori dallo schermo luci e schegge si fermano
    new IntersectionObserver(([e]) => cielo.classList.toggle('is-fermo', !e.isIntersecting)).observe(apertura);
  }

  /* ---------- Entrata "a onda": i figli .onda entrano in sequenza quando il box appare ---------- */
  function onda(box) {
    if (RIDOTTO || !('IntersectionObserver' in window)) { box.classList.add('is-in'); return; }
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { box.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.08 }).observe(box);
  }
  const due = (n) => String(n).padStart(2, '0');

  /* =====================================================================
     MANIFESTO: una lastra sola, le parole si accendono scorrendo
     ===================================================================== */
  const manifesto = $('[data-manifesto]');
  let parole = [], accese = -1;
  if (manifesto) {
    const righe = C.testi.manifesto;
    manifesto.innerHTML = righe.map((r, i) => r.split(' ').map((p) => `<span class="parola${i === righe.length - 1 ? ' parola--fine' : ''}">${esc(p)}</span>`).join(' ')).join(' ');
    parole = $$('.parola', manifesto);
  }
  function aggiornaManifesto() {
    if (!parole.length || RIDOTTO) return;
    // comincia quando la lastra entra, finisce quando è al centro dello schermo
    const r = manifesto.getBoundingClientRect(), da = innerHeight * .86, a = Math.max(innerHeight * .1, (innerHeight - r.height) / 2);
    const n = Math.round(Math.min(1, Math.max(0, (da - r.top) / (da - a))) * parole.length);
    if (n === accese) return; accese = n;
    parole.forEach((p, i) => p.classList.toggle('is-on', i < n));
  }

  /* =====================================================================
     STILI: tutti gli 11 in una griglia; un clic apre la galleria filtrata
     ===================================================================== */
  const griStili = $('[data-stili]');
  if (griStili) {
    griStili.innerHTML = C.stili.map((s, i) => {
      const chi = s.tatuatori.map(tatuatore).filter(Boolean).map((t) => t.nome);
      const mano = `${chi.length > 1 ? 'Lo fanno' : 'Lo fa'} ${chi.join(' · ')}`;
      return `<li><button class="tessera onda" type="button" data-stile="${s.id}" style="--o:${i * 45}ms" aria-label="${esc(s.nome)}: vedi i lavori. ${esc(s.perChi[0])} ${esc(mano)}.">
        ${foto(s.foto, { sizes: '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw', alt: '', pos: s.pos })}
        <span class="tessera__n" aria-hidden="true">${due(i + 1)}</span>
        <span class="tessera__vai" aria-hidden="true">Vedi i lavori →</span>
        <span class="tessera__nome tessera__grande" aria-hidden="true">${esc(s.nome)}</span>
        <span class="tessera__corpo" aria-hidden="true"><span class="tessera__nome">${esc(s.nome)}</span><span class="tessera__piu"><span class="tessera__per">${esc(s.perChi[0])}</span><span class="tessera__chi">${esc(mano)}</span></span></span>
      </button></li>`;
    }).join('') + `<li><a class="tessera tessera--invito onda" href="#prenota" style="--o:${C.stili.length * 45}ms">
        <span class="tessera__n" aria-hidden="true">?</span>
        <span class="tessera__corpo"><span class="tessera__nome">Non sai quale?</span><span class="tessera__chi">Ne parliamo in consulenza, gratis →</span></span></a></li>`;
    griStili.addEventListener('click', (e) => { const b = e.target.closest('[data-stile]'); if (b) filtraLavori({ stile: b.dataset.stile }); });
    // quanto spingere giù il blocco a riposo: altezza di frase + "Lo fa" (+ lo spazio tra le righe).
    // Se a mouse sopra non ci starebbe sotto "Vedi i lavori", il riquadro diventa "stretto" (nome più piccolo, frase su una riga).
    const misuraTessere = () => $$('.tessera[data-stile]', griStili).forEach((t) => {
      const corpo = $('.tessera__corpo', t), piu = $('.tessera__piu', t);
      t.classList.remove('stretta', 'strettissima');
      if (!piu.offsetHeight) { t.style.removeProperty('--giu'); return; }
      const posto = t.clientHeight - 46; // 8 px di margine sotto + 38 px in alto per numero e "Vedi i lavori"
      if (corpo.offsetHeight > posto) t.classList.add('stretta');
      if (corpo.offsetHeight > posto) t.classList.add('strettissima');
      t.style.setProperty('--giu', `${piu.offsetHeight + 6}px`);
    });
    misuraTessere(); D.fonts?.ready.then(misuraTessere);
    let largTessere = innerWidth;
    let altTessere = innerHeight; const conMouse = matchMedia('(hover: hover)').matches;
    addEventListener('resize', () => { if (innerWidth !== largTessere || (conMouse && innerHeight !== altTessere)) { largTessere = innerWidth; altTessere = innerHeight; misuraTessere(); } });
    onda(griStili);
  }

  /* ---------- Immagini con data-src (sfondi delle scene) ---------- */
  // si osserva il contenitore: un clip-path che copre tutta l'immagine la renderebbe "invisibile"
  const ioBox = new IntersectionObserver((es, o) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$('img[data-src]', e.target).forEach((im) => { if (!im.src) { im.sizes = im.dataset.sizes || '100vw'; im.srcset = SRC(im.dataset.src); im.src = `assets/img/${im.dataset.src}-1280.webp`; } });
    o.unobserve(e.target);
  }), { rootMargin: '120% 0px' });
  function osservaImg() { $$('img[data-src]').forEach((im) => { if (!im.src) ioBox.observe(im.parentElement); }); }

  /* =====================================================================
     LAVORI: mosaico fitto a righe (come la galleria di Villa Anna) + filtri
     ===================================================================== */
  const dida = (l) => { const s = stile(l.stile), t = tatuatore(l.tatuatore); return `${s ? s.nome : ''} · ${t ? t.nome : ''} · ${l.sedute} ${l.sedute === 1 ? 'seduta' : 'sedute'}`; };
  const breve = (l) => `${stile(l.stile)?.nome || ''} · ${tatuatore(l.tatuatore)?.nome || ''}`;
  const mosaico = $('[data-griglia]');
  const LB = { lista: [], i: 0 };
  let filtraLavori = () => {}, rifaiMosaico = () => {};
  if (mosaico) {
    const filtro = { stile: 'tutti', tatuatore: 'tutti' };
    let tutti = false, schemaUsato = '', listaMosaico = []; // lista SOLO della galleria: le schede dei tatuatori usano la loro
    const chipsStile = $('[data-filtro="stile"]'), chipsTat = $('[data-filtro="tatuatore"]');
    const usati = C.stili.filter((s) => C.lavori.some((l) => l.stile === s.id));
    chipsStile.innerHTML = `<button class="chip" type="button" data-v="tutti" aria-pressed="true">Tutti</button>` + usati.map((s) => `<button class="chip" type="button" data-v="${s.id}" aria-pressed="false">${esc(s.nome)}</button>`).join('');
    chipsTat.innerHTML = `<button class="chip" type="button" data-v="tutti" aria-pressed="true">Tutti</button>` + C.tatuatori.map((t) => `<button class="chip" type="button" data-v="${t.id}" aria-pressed="false">${esc(t.nome)}</button>`).join('');
    const vedi = $('[data-vedi-tutto]'), conta = $('[data-conta]');
    const filtrati = () => C.lavori.filter((l) => (filtro.stile === 'tutti' || l.stile === filtro.stile) && (filtro.tatuatore === 'tutti' || l.tatuatore === filtro.tatuatore));
    // foto per riga: computer 7/6, tablet 5/4; sul telefono due colonne (CSS)
    const schema = () => (innerWidth >= 1200 ? [7, 6] : innerWidth >= 768 ? [5, 4] : [4]);
    const limite = () => (innerWidth < 768 && !tutti ? 8 : 999);
    function disegna(nuovi) {
      const lista = filtrati(); listaMosaico = lista;
      const mostra = lista.slice(0, limite()), sch = schema();
      schemaUsato = sch.join() + '|' + limite();
      const righe = []; for (let k = 0, r = 0; k < mostra.length; r++) { const n = sch[r % sch.length]; righe.push(mostra.slice(k, k + n)); k += n; }
      const media = mostra.reduce((a, l) => a + (RAPPORTO[l.foto] || 1), 0) / (mostra.length || 1);
      let idx = 0;
      mosaico.innerHTML = righe.map((riga, r) => {
        const n = sch[r % sch.length], manca = n - riga.length; // ultima riga corta: uno spazio vuoto tiene le foto della stessa altezza
        return `<div class="mosaico__riga">${riga.map((l) => { const i = idx++; return `<button class="foto onda" type="button" data-apri="${i}" style="--r:${(RAPPORTO[l.foto] || 1).toFixed(3)};--o:${Math.min(i, 18) * 40}ms" aria-label="Apri: ${esc(dida(l))}">${foto(l.foto, { sizes: '(min-width: 1200px) 16vw, (min-width: 768px) 22vw, 50vw', alt: l.alt })}<span class="foto__dida" aria-hidden="true">${esc(breve(l))}</span></button>`; }).join('')}${manca > 0 && righe.length > 1 ? `<span class="mosaico__spazio" style="flex:${(manca * media).toFixed(2)} 1 0%"></span>` : ''}</div>`;
      }).join('') || '<p class="mosaico__vuoto">Nessun lavoro con questi filtri: prova a toglierne uno.</p>';
      conta.textContent = `${lista.length} ${lista.length === 1 ? 'lavoro' : 'lavori'}`;
      vedi.hidden = lista.length <= mostra.length;
      vedi.textContent = `Vedi tutti i lavori (${lista.length})`;
      if (nuovi && !RIDOTTO) { mosaico.classList.remove('is-in'); requestAnimationFrame(() => requestAnimationFrame(() => mosaico.classList.add('is-in'))); }
      ricalcolaFiloPresto();
    }
    const premi = (gruppo, v) => $$('.chip', $(`[data-filtro="${gruppo}"]`)).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === v)));
    $('[data-filtri]').addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      const gruppo = b.parentElement.dataset.filtro;
      filtro[gruppo] = b.dataset.v; premi(gruppo, b.dataset.v);
      disegna(true);
    });
    vedi.addEventListener('click', () => { tutti = true; disegna(true); });
    mosaico.addEventListener('click', (e) => { const b = e.target.closest('[data-apri]'); if (b) apriLB(listaMosaico, +b.dataset.apri); });
    filtraLavori = ({ stile: st = 'tutti', tatuatore: ta = 'tutti' }) => {
      filtro.stile = st; filtro.tatuatore = ta; premi('stile', st); premi('tatuatore', ta);
      disegna(true);
      $('#lavori').scrollIntoView({ behavior: RIDOTTO ? 'auto' : 'smooth' });
    };
    rifaiMosaico = () => { if (schema().join() + '|' + limite() !== schemaUsato) disegna(false); };
    disegna(false);
    onda(mosaico);
  }

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lb]');
  let lbDa = null;
  function mostraLB() {
    const l = LB.lista[LB.i]; if (!l) return;
    let im = $('[data-lb-img]');
    if (!im) { im = D.createElement('img'); im.setAttribute('data-lb-img', ''); im.width = 1280; im.height = 1920; $('.lb__figura', lb).prepend(im); }
    im.srcset = SRC(l.foto); im.sizes = '100vw'; im.src = `assets/img/${l.foto}-1280.webp`; im.alt = l.alt;
    $('[data-lb-dida]').textContent = `${dida(l)} · ${l.zona} — ${LB.i + 1} / ${LB.lista.length}${C.demo ? ' · Foto di esempio' : ''}`;
  }
  function apriLB(lista, i) {
    LB.lista = lista.slice(); LB.i = Math.min(Math.max(0, i), LB.lista.length - 1); lbDa = D.activeElement;
    lb.hidden = false; lb.classList.add('is-aperta'); D.body.style.overflow = 'hidden';
    mostraLB(); $('[data-lb-chiudi]').focus({ preventScroll: true });
  }
  function chiudiLB() { lb.hidden = true; lb.classList.remove('is-aperta'); D.body.style.overflow = ''; lbDa?.focus?.({ preventScroll: true }); }
  const passaLB = (d) => { LB.i = (LB.i + d + LB.lista.length) % LB.lista.length; mostraLB(); };
  if (lb) {
    $('[data-lb-chiudi]').addEventListener('click', chiudiLB);
    $('[data-lb-prec]').addEventListener('click', () => passaLB(-1));
    $('[data-lb-succ]').addEventListener('click', () => passaLB(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) chiudiLB(); });
    D.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') chiudiLB();
      else if (e.key === 'ArrowLeft') passaLB(-1);
      else if (e.key === 'ArrowRight') passaLB(1);
      else if (e.key === 'Tab') { const f = $$('button', lb); const i = f.indexOf(D.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    let x0 = null, y0 = 0;
    lb.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
    lb.addEventListener('pointerup', (e) => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) passaLB(dx < 0 ? 1 : -1);
    });
  }

  /* =====================================================================
     TATUATORI: quattro schede in una schermata
     ===================================================================== */
  const squadra = $('[data-squadra]');
  const lavoriDi = (t) => { const suoi = C.lavori.filter((l) => l.tatuatore === t.id); const primi = t.lavori.map((n) => suoi.find((l) => l.foto === n)).filter(Boolean); return [...primi, ...suoi.filter((l) => !primi.includes(l))]; };
  if (squadra) {
    squadra.innerHTML = C.tatuatori.map((t, i) => {
      const ordine = [1, 2, 3, 4, 5, 6, 0];
      const giorni = ordine.map((g) => `<span class="${(t.giorni[g] || []).length ? 'is-on' : ''}">${GIORNI_BREVI[g].slice(0, 1)}</span>`).join('');
      const nomiGiorni = ordine.filter((g) => (t.giorni[g] || []).length).map((g) => GIORNI[g]).join(', ');
      const lav = lavoriDi(t).slice(0, 4);
      return `<article class="tat onda" id="tatuatore-${t.id}" aria-labelledby="nome-${t.id}" style="--o:${i * 90}ms">
        <div class="tat__foto">${foto(t.foto, { sizes: '(min-width: 1100px) 25vw, (min-width: 700px) 20vw, 82vw', alt: `Ritratto in bianco e nero di ${t.nome} (foto di esempio)`, pos: t.fotoPos })}
          <span class="tat__n" aria-hidden="true">N. ${due(i + 1)}</span><h3 class="tat__nome" id="nome-${t.id}">${esc(t.nome)}</h3></div>
        <div class="tat__corpo">
          <div class="tat__stili">${t.stili.map((s) => `<span>${esc(stile(s)?.nome || s)}</span>`).join('')}</div>
          <div><p class="giorni__nota">In studio<span class="sr">: ${nomiGiorni}</span></p><div class="giorni" aria-hidden="true">${giorni}</div></div>
          <div class="tat__mini">${lav.map((l, k) => `<button type="button" data-tat-lav="${t.id}" data-k="${k}" aria-label="Apri il lavoro di ${esc(t.nome)}: ${esc(dida(l))}">${foto(l.foto, { sizes: '96px', alt: '' })}</button>`).join('')}</div>
          <a class="btn btn--bronzo btn--piccolo tat__btn" href="#prenota" data-scegli="${t.id}">Vedi quando è disponibile →</a>
        </div>
      </article>`;
    }).join('');
    squadra.addEventListener('click', (e) => { const b = e.target.closest('[data-tat-lav]'); if (b) apriLB(lavoriDi(tatuatore(b.dataset.tatLav)), +b.dataset.k); });
    onda(squadra);
  }
  D.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scegli]'); if (!a) return;
    D.dispatchEvent(new CustomEvent('os:scegli', { detail: { id: a.dataset.scegli } }));
  });

  /* =====================================================================
     DALL'IDEA ALLA PELLE
     ===================================================================== */
  const passi = $('[data-passi]');
  if (passi) {
    const FOTO_PASSI = [['flash-2', 'Riferimenti e schizzi'], ['studio-2', 'La consulenza in studio'], ['flash', 'Il disegno su misura'], ['macchina', 'Il giorno della seduta']];
    const NUM = ['I', 'II', 'III', 'IV'];
    passi.innerHTML = C.testi.processo.map((p, i) => `<li class="passo">
      <span class="passo__segno" aria-hidden="true">${NUM[i] || i + 1}</span>
      <div class="passo__testo"><p class="passo__etichetta">Passo ${String(i + 1).padStart(2, '0')}</p><h3>${esc(p.titolo)}</h3><p>${esc(p.testo)}</p></div>
      ${FOTO_PASSI[i] ? `<figure class="passo__foto" style="--r:${['-2.5deg', '2deg', '-1.5deg', '2.5deg'][i]}">${foto(FOTO_PASSI[i][0], { sizes: '360px', alt: FOTO_PASSI[i][1] })}<figcaption>${esc(FOTO_PASSI[i][1])}${C.demo ? ' · esempio' : ''}</figcaption></figure>` : ''}
    </li>`).join('');
  }

  /* =====================================================================
     PRIMA E DOPO L'AGO (fisarmonica)
     ===================================================================== */
  const faq = $('[data-faq]');
  if (faq) {
    faq.innerHTML = C.faq.map((f, i) => `<details><summary><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(f.d)}</span><i aria-hidden="true"></i></summary><div class="fisarmonica__r"><p>${esc(f.r)}</p></div></details>`).join('');
    faq.addEventListener('toggle', () => ricalcolaFiloPresto(), true);
  }

  /* =====================================================================
     LO STUDIO: orari, indirizzo, mappa SOLO al clic (Leaflet locale + OSM)
     ===================================================================== */
  const studio = $('[data-studio]');
  if (studio) {
    const oggi = adesso().gs;
    const righe = [1, 2, 3, 4, 5, 6, 0].map((g) => {
      const f = C.orari[g] || [];
      return `<tr class="${g === oggi ? 'is-oggi' : ''}"><th scope="row">${GIORNI[g][0].toUpperCase() + GIORNI[g].slice(1)}</th><td>${f.length ? f.map(([a, b]) => `${a}–${b}`).join(', ') : 'Chiuso'}</td></tr>`;
    }).join('');
    const ind = S.indirizzo;
    const indTesto = `${ind.via}, ${ind.cap} ${ind.citta} (${ind.provincia})`;
    const gmaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ind.indicativo ? `${ind.citta} ${ind.provincia}` : indTesto)}`;
    studio.innerHTML = `
      <div class="scheda"><h3>Orari</h3><p style="margin-bottom:12px"><span data-stato></span></p><table class="tab-orari"><tbody>${righe}</tbody></table>
        <p style="margin-top:16px;font-size:14.5px;color:var(--osso-2)">Si lavora su appuntamento: prima di passare, scrivici.</p></div>
      <div class="scheda"><h3>Dove siamo</h3>
        <p class="indirizzo">${esc(indTesto)}</p>
        ${ind.indicativo ? '<p class="indirizzo-nota">Indirizzo segnaposto · la mappa mostra il centro di Pescara</p>' : ''}
        <div class="mappa" data-mappa>
          <div class="mappa__finta"><span class="spillo" aria-hidden="true"></span>
            <button class="btn btn--linea btn--piccolo" type="button" data-mostra-mappa>Mostra la mappa</button>
            <p>Caricando la mappa, OpenStreetMap riceverà alcuni dati di navigazione.</p>
            <a href="${gmaps}" target="_blank" rel="noopener" style="font-size:14px;color:var(--osso-2)">Apri in Google Maps ↗</a></div>
        </div>
        <div class="studio__azioni">
          <a class="btn btn--bronzo" href="${waLink(S.whatsapp, `Ciao ${S.nome}! Vi scrivo dal sito.`)}" target="_blank" rel="noopener" data-magnetico>${ICONE.wa}WhatsApp</a>
          <a class="btn btn--linea" href="${telLink(S.telefonoLink)}" data-magnetico>${ICONE.tel}Chiama</a>
          ${S.instagram ? `<a class="btn btn--linea" href="${esc(S.instagram)}" target="_blank" rel="noopener" data-magnetico>${ICONE.ig}Instagram</a>` : (C.demo ? '<span class="chip-vuoto">Instagram · da collegare</span>' : '')}
        </div></div>`;
    aggiornaStato();
    $('[data-mostra-mappa]').addEventListener('click', function () {
      const box = $('[data-mappa]'); this.disabled = true; this.textContent = 'Carico la mappa…';
      const css = D.createElement('link'); css.rel = 'stylesheet'; css.href = 'js/vendor/leaflet/leaflet.css';
      D.head.appendChild(css);
      const js = D.createElement('script'); js.src = 'js/vendor/leaflet/leaflet.js';
      js.onload = () => {
        const div = D.createElement('div'); div.className = 'mappa__leaflet'; box.innerHTML = ''; box.appendChild(div);
        const L = window.L, m = L.map(div, { scrollWheelZoom: false }).setView([ind.lat, ind.lng], 16);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
        L.circleMarker([ind.lat, ind.lng], { radius: 9, color: '#EFE8DC', weight: 2, fillColor: '#C99A68', fillOpacity: 1 }).addTo(m).bindPopup(esc(S.nome));
      };
      js.onerror = () => { this.textContent = 'Mappa non disponibile'; };
      D.body.appendChild(js);
    });
  }

  /* =====================================================================
     FOOTER
     ===================================================================== */
  const piede = $('[data-piede]');
  if (piede) {
    const L = C.legale, segnaposto = /S\.r\.l\.$/.test(L.ragioneSociale) && /^0+$/.test(L.piva);
    const casa = PAGINA === 'home' ? '' : 'index.html';
    piede.innerHTML = `
      <div class="piede__griglia">
        <div><a class="piede__logo" href="${casa || '#top'}" aria-label="Ossidiana, torna all'inizio" style="display:block">${LOGO}</a>
          <p>${esc(S.tipo)} · ${esc(S.citta)}<br>${esc(S.frase)}</p></div>
        <div><h3>Il sito</h3><ul>
          <li><a href="${casa}#stili">Stili</a></li><li><a href="${casa}#lavori">Lavori</a></li><li><a href="${casa}#tatuatori">Tatuatori</a></li>
          <li><a href="${casa}#prenota">Prenota</a></li><li><a href="${casa}#appuntamento">Gestisci un appuntamento</a></li><li><a href="per-tatuatori.html">Per gli studi di tatuaggio</a></li></ul></div>
        <div><h3>Contatti</h3><ul>
          <li><a href="${telLink(S.telefonoLink)}">${esc(S.telefono)}</a></li>
          <li><a href="${waLink(S.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
          <li>${esc(S.indirizzo.via)}, ${esc(S.indirizzo.citta)}</li></ul></div>
        <div><h3>Informazioni</h3><ul>
          <li><a href="privacy.html">Privacy</a></li><li><a href="crediti.html">Crediti foto</a></li>
          <li>Nessun cookie, nessun tracciamento</li></ul></div>
      </div>
      <div class="piede__legale">
        <span>${segnaposto ? `Dati legali dello studio: da inserire (${esc(L.ragioneSociale)} – P.IVA ${esc(L.piva)} – ${esc(L.sede)})` : `${esc(L.ragioneSociale)} – P.IVA ${esc(L.piva)} – ${esc(L.sede)}`}</span>
        ${C.demo ? '<span>Progetto dimostrativo · dati di esempio</span>' : ''}
      </div>
      <div class="gigante piede__gigante" data-gigante-piede data-max="0.5" aria-hidden="true"><span class="gigante__parola">OSSIDIANA</span></div>`;
    const gp = $('[data-gigante-piede]');
    preparaGigante(gp, false);
    fontPronti().then(() => adatta(gp));
  }

  /* =====================================================================
     RIVELAZIONI (IntersectionObserver; con movimento ridotto tutto visibile)
     ===================================================================== */
  osservaImg();
  const daRivelare = $$('.passo, .pt-riv');
  if (RIDOTTO || !('IntersectionObserver' in window)) daRivelare.forEach((el) => el.classList.add('is-on'));
  else {
    const ioRiv = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-on'); ioRiv.unobserve(e.target); }
    }), { rootMargin: '-12% 0px -12% 0px', threshold: 0.12 });
    daRivelare.forEach((el) => ioRiv.observe(el));
  }

  /* =====================================================================
     FILO D'INCHIOSTRO: un percorso che passa per le etichette delle sezioni
     e si disegna scorrendo (clip-path sul livello del filo).
     ===================================================================== */
  function ricalcolaFiloPresto() { clearTimeout(filoTimer); filoTimer = setTimeout(ricalcolaFilo, 160); }
  function ricalcolaFilo() {
    if (!filoBox || !hero) return;
    const W = D.documentElement.clientWidth;
    const main = $('main');
    const fine = main.offsetTop + main.offsetHeight;
    const lato = W < 640 ? 9 : Math.max(16, parseFloat(getComputedStyle(H).getPropertyValue('--margine')) * 0.42 || 24);
    const sy = scrollY;
    const punti = [];
    $$('[data-filo]').forEach((el) => {
      let r = el.getBoundingClientRect();
      let y = r.top + sy, x = r.left + r.width / 2;
      punti.push({ x, y: y - 10, salta: el.dataset.filo === 'salta', h: r.height + 20 });
    });
    punti.sort((a, b) => a.y - b.y);
    const inizio = apertura.offsetTop + apertura.offsetHeight - 20;
    let d = `M${(W / 2).toFixed(1)} ${inizio}`;
    let px = W / 2, py = inizio, verso = 1;
    punti.forEach((p, i) => {
      const dy = p.y - py;
      if (dy < 6) return;
      const prevSalta = i > 0 && punti[i - 1].salta, ora = p.salta;
      if ((prevSalta && ora) || dy < innerHeight * 0.55) {
        d += ` C${px.toFixed(1)} ${(py + dy * 0.5).toFixed(1)} ${p.x.toFixed(1)} ${(p.y - dy * 0.5).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      } else {
        const sx = verso > 0 ? lato : W - lato; verso *= -1;
        const giu = Math.min(140, dy * 0.2);
        d += ` C${(px + (sx - px) * 0.7).toFixed(1)} ${py.toFixed(1)} ${sx.toFixed(1)} ${(py + giu * 0.3).toFixed(1)} ${sx.toFixed(1)} ${(py + giu).toFixed(1)}`;
        d += ` L${sx.toFixed(1)} ${(p.y - giu * 1.4).toFixed(1)}`;
        d += ` C${sx.toFixed(1)} ${(p.y - giu * 0.4).toFixed(1)} ${p.x.toFixed(1)} ${(p.y - giu * 0.9).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }
      px = p.x; py = p.y;
      if (p.salta) { py = p.y + p.h; d += ` M${p.x.toFixed(1)} ${py.toFixed(1)}`; }
    });
    // ultimo tratto: scende fino al piè di pagina
    d += ` L${px.toFixed(1)} ${(py + 46).toFixed(1)}`; // una breve coda sotto l'ultima etichetta
    filoBox.style.height = fine + 'px';
    filoBox.innerHTML = `<div class="filo__tela"><svg width="${W}" height="${fine}" viewBox="0 0 ${W} ${fine}"><path d="${d}"/></svg></div>${RIDOTTO ? '' : '<span class="filo__punta"></span>'}`;
    const path = $('path', filoBox);
    const L = path.getTotalLength(), passo = 10, campioni = [];
    for (let s = 0; s <= L; s += passo) { const q = path.getPointAtLength(s); campioni.push([q.x, q.y]); }
    filo = { h: fine, campioni, tela: $('.filo__tela', filoBox), punta: $('.filo__punta', filoBox), inizio, ultimoY: -1 };
    aggiornaScroll(true);
  }
  function aggiornaFilo() {
    if (!filo) return;
    const punta = RIDOTTO ? filo.h : Math.min(filo.h, scrollY + innerHeight * 0.72);
    if (Math.abs(punta - filo.ultimoY) < 1) return;
    filo.ultimoY = punta;
    filo.tela.style.clipPath = `inset(0 0 ${Math.max(0, filo.h - punta).toFixed(0)}px 0)`;
    if (filo.punta) {
      // punto del filo più avanzato che sta sopra la punta (campioni in ordine di lunghezza)
      const c = filo.campioni; let best = null;
      for (let k = c.length - 1; k >= 0; k--) { if (c[k][1] <= punta) { best = c[k]; break; } }
      if (best) { filo.punta.style.transform = `translate3d(${best[0].toFixed(1)}px, ${best[1].toFixed(1)}px, 0)`; filo.punta.style.opacity = punta > filo.inizio + 4 ? 1 : 0; }
    }
  }

  /* =====================================================================
     SCORRIMENTO: un solo ciclo rAF per hero, header e filo
     ===================================================================== */
  let ultimoScroll = scrollY, inCoda = false, luceCielo = -1;
  function aggiornaScroll(forza) {
    inCoda = false;
    const y = scrollY;
    if (testata) {
      testata.classList.toggle('is-pieno', y > 40);
      if (!menu || menu.hidden) testata.classList.toggle('is-via', y > innerHeight * 1.2 && y > ultimoScroll + 4);
      if (y < ultimoScroll - 4) testata.classList.remove('is-via');
    }
    ultimoScroll = y;
    if (hero) {
      const vh = innerHeight, fine = apertura.offsetTop + apertura.offsetHeight;
      // luci e schegge si spengono piano mentre arrivano gli stili (vale anche se si salta giù da un link)
      const luce = Math.min(1, Math.max(0, (fine - y - vh * .28) / (vh * .5)));
      if (luce !== luceCielo || forza) { luceCielo = luce; cielo.style.opacity = luce.toFixed(3); cielo.style.visibility = luce ? '' : 'hidden'; }
      if (!RIDOTTO && (luce || forza)) {
        const p = Math.min(1, y / (vh * .62));
        svaniscono.forEach((el) => { el.style.opacity = p ? (1 - p).toFixed(3) : ''; });
        muoviSchegge();
      }
    }
    aggiornaManifesto();
    aggiornaFilo();
  }
  addEventListener('scroll', () => { if (!inCoda) { inCoda = true; requestAnimationFrame(() => aggiornaScroll(false)); } }, { passive: true });
  let larghezza = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === larghezza) return; // la tastiera del telefono cambia solo l'altezza: niente ricalcoli
    larghezza = innerWidth;
    $$('[data-gigante], [data-gigante-piede]').forEach(adatta);
    rifaiMosaico();
    ricalcolaFiloPresto();
  });
  addEventListener('load', ricalcolaFiloPresto);
  if ('ResizeObserver' in window && $('main')) {
    let hMain = 0;
    new ResizeObserver(([e]) => { const h = Math.round(e.contentRect.height); if (Math.abs(h - hMain) > 40) { hMain = h; ricalcolaFiloPresto(); } }).observe($('main'));
  }
  window.OS.ricalcolaFilo = ricalcolaFiloPresto;

  /* ---------- Pulsanti magnetici (solo mouse, niente con movimento ridotto) ---------- */
  if (FINE && !RIDOTTO) {
    D.addEventListener('pointermove', (e) => {
      const b = e.target instanceof Element && e.target.closest('[data-magnetico]');
      $$('[data-magnetico].is-mag').forEach((x) => { if (x !== b) { x.classList.remove('is-mag'); x.style.transform = ''; } });
      if (!b) return;
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      b.classList.add('is-mag');
      b.style.transform = `translate3d(${(dx * 10).toFixed(1)}px, ${(dy * 8).toFixed(1)}px, 0)`;
    }, { passive: true });
  }

  /* ---------- Avvio ---------- */
  if (!hero) {
    const gg = $$('[data-gigante]');
    gg.forEach((g) => preparaGigante(g, !RIDOTTO));
    fontPronti().then(() => gg.forEach((g) => { adatta(g); requestAnimationFrame(() => g.classList.add('is-entrato')); }));
  }
})();
