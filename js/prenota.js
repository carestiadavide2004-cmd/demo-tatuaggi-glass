/* =====================================================================
   OSSIDIANA — prenota.js
   Prenotazione in 5 passi + "Hai già un appuntamento?".
   Disponibilità: dimostrativa (demo), dagli orari (cliente senza Agendo)
   oppure da Agendo (config.js → agendo.attivo), con ripiego su WhatsApp.
   ===================================================================== */
(() => {
  'use strict';
  const OS = window.OS; if (!OS) return;
  const { C, $, $$, esc, foto, tatuatore, stile, waLink, telLink, adesso, giornoSettimana, piuGiorni, traGiorni, minuti, hhmm, dataLunga, GIORNI, MESI, ICONE } = OS;
  const F = $('[data-prenota]');
  const P = C.prenotazione, S = C.studio;
  const PRIMO = 'primo';
  const TITOLI = ['Tatuatore', 'Appuntamento', 'Giorno', 'Progetto', 'Riepilogo'];

  /* ---------- Stato della prenotazione ---------- */
  const B = { passo: 1, tat: null, tipo: null, giorno: null, ora: null, assegnato: null,
    pr: { stile: '', zona: '', misura: '', colore: '', primo: '', idea: '', nome: '' } };
  const tipo = (id) => C.appuntamenti.find((a) => a.id === id);
  const durata = (t) => (AG.durate[t.id] || t.durata);

  /* ---------- Agendo ---------- */
  const AGC = C.agendo || {};
  // stato: off (spento) · idle · loading · ready · failed (si torna agli orari settimanali + WhatsApp)
  const AG = { stato: AGC.attivo === true && (AGC.slug || C.tatuatori.some((t) => t.agendoSlug)) ? 'idle' : 'off', occ: {}, chiusi: {}, durate: {}, stop: [] };
  const DEMO = () => C.demo && AG.stato === 'off';

  /* ---------- Calcolo delle disponibilità ---------- */
  const oggi = () => adesso().chiave;
  const inizioCal = () => piuGiorni(oggi(), -((giornoSettimana(oggi()) + 6) % 7)); // lunedì di questa settimana
  const fineCal = () => piuGiorni(inizioCal(), P.settimane * 7 - 1);
  function lavora(t, k) {
    const g = giornoSettimana(k);
    if (!(t.giorni[g] || []).length || !(C.orari[g] || []).length) return false;
    if ((C.chiusure || []).includes(k)) return false;
    if (AG.stato === 'ready' && AG.chiusi[t.id]?.has(k)) return false;
    return true;
  }
  const fasce = (t, k) => (t.giorni[giornoSettimana(k)] || []).map(([a, b]) => [minuti(a), minuti(b)]);
  // numero pseudo-casuale fisso per (tatuatore, giorno): la demo è uguale a ogni visita
  function caso(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function occupati(t, k) {
    if (AG.stato === 'ready') { const o = AG.occ[t.id]; return o ? (o[k] || []) : []; }
    if (!DEMO()) return [];
    const [a, b] = fasce(t, k)[0] || [0, 0];
    if ((P.esempi?.[t.id] || []).includes(traGiorni(oggi(), k))) return [[a, b]];
    const r = caso(t.id + '|' + k);
    if (r < 0.14) return [[a, b]];
    if (r < 0.34) return [[a, a + 240]];
    if (r < 0.50) return [[a + 240, b]];
    if (r < 0.66) return [[a + 60, a + 90], [a + 300, a + 330]];
    if (r < 0.78) return [[a + 120, a + 180]];
    return [];
  }
  function inizi(t, k, ap, occ) {
    const now = adesso(), dur = durata(ap);
    const limite = traGiorni(now.chiave, k) * 1440 - now.minuti - (P.anticipoOre || 0) * 60; // minuti da adesso a mezzanotte di k, meno l'anticipo
    const out = [];
    for (const [a, b] of fasce(t, k)) {
      const cand = ap.inizi ? ap.inizi.map(minuti) : Array.from({ length: Math.max(0, Math.floor((b - a) / P.intervallo) + 1) }, (_, i) => a + i * P.intervallo);
      for (const s of cand) {
        if (s < a || s + dur > b) continue;
        if (s < -limite) continue; // troppo vicino: serve l'anticipo
        if (occ && occ.some(([x, y]) => s < y && s + dur > x)) continue;
        out.push(s);
      }
    }
    return out;
  }
  function statoGiorno(t, k, ap) {
    if (k < oggi() || !lavora(t, k)) return { stato: 'off' };
    const max = inizi(t, k, ap, null);
    if (!max.length) return { stato: 'off' };
    const lib = inizi(t, k, ap, occupati(t, k));
    if (!lib.length) return { stato: 'pieno', liberi: [] };
    return { stato: lib.length / max.length < (P.quasiPieno || 0.4) ? 'quasi' : 'libero', liberi: lib };
  }
  // per "Il primo disponibile": unione degli orari di tutti i tatuatori
  function giornoPer(k, ap) {
    if (B.tat !== PRIMO) { const t = tatuatore(B.tat); const s = statoGiorno(t, k, ap); return { ...s, orari: (s.liberi || []).map((m) => ({ m, t: t.id })) }; }
    const ord = ['libero', 'quasi', 'pieno', 'off']; let best = 'off'; const mappa = new Map();
    C.tatuatori.forEach((t) => {
      const s = statoGiorno(t, k, ap);
      if (ord.indexOf(s.stato) < ord.indexOf(best)) best = s.stato;
      (s.liberi || []).forEach((m) => { if (!mappa.has(m)) mappa.set(m, t.id); });
    });
    return { stato: best, orari: [...mappa.entries()].sort((a, b) => a[0] - b[0]).map(([m, t]) => ({ m, t })) };
  }

  /* ---------- Contatti del tatuatore scelto ---------- */
  const contatto = () => {
    const t = B.tat && B.tat !== PRIMO ? tatuatore(B.tat) : null;
    return t ? { nome: t.nome, tel: t.telefono || S.telefono, telLink: t.telefonoLink || S.telefonoLink, wa: t.whatsapp || S.whatsapp, chi: t.nome }
             : { nome: 'lo studio', tel: S.telefono, telLink: S.telefonoLink, wa: S.whatsapp, chi: S.nome };
  };
  const nomeScelto = () => (B.tat === PRIMO ? 'Il primo disponibile' : tatuatore(B.tat)?.nome || '');

  /* ---------- Disegno dei passi ---------- */
  const passi = $$('[data-passo]', F);
  const avanti = $('[data-avanti]', F), indietro = $('[data-indietro]', F);
  function disegnaPassaggi() {
    $('[data-passaggi]', F).innerHTML = TITOLI.map((t, i) => `<li class="${i + 1 < B.passo ? 'is-fatto' : ''}${i + 1 === B.passo ? ' is-qui' : ''}"${i + 1 === B.passo ? ' aria-current="step"' : ''}>${i + 1}<span> · ${t}</span></li>`).join('');
  }
  function p1() {
    const opz = C.tatuatori.map((t) => `<label class="scelta"><input type="radio" name="tat" value="${t.id}"${B.tat === t.id ? ' checked' : ''}>
      <span class="scelta__box"><span class="scelta__foto">${foto(t.foto, { sizes: '56px', alt: '', pos: t.fotoPos })}</span>
      <span><span class="scelta__nome">${esc(t.nome)}</span><span class="scelta__info">${esc(t.specialita)}</span></span><span class="scelta__dx" aria-hidden="true">→</span></span></label>`).join('');
    return `<h3 class="domanda">Con chi vuoi tatuarti?</h3><p class="domanda__sotto">Ogni tatuatore ha i suoi giorni in studio.</p>
      <div class="scelte scelte--tat" role="radiogroup" aria-label="Tatuatore">${opz}
      <label class="scelta"><input type="radio" name="tat" value="${PRIMO}"${B.tat === PRIMO ? ' checked' : ''}><span class="scelta__box"><span class="scelta__foto" aria-hidden="true">O</span>
      <span><span class="scelta__nome">Il primo disponibile</span><span class="scelta__info">Ti proponiamo noi chi è libero prima, in base allo stile.</span></span><span class="scelta__dx" aria-hidden="true">→</span></span></label></div>`;
  }
  function p2() {
    return `<h3 class="domanda">Che tipo di appuntamento?</h3><p class="domanda__sotto">Se è la prima volta, parti dalla consulenza: è gratuita.</p>
      <div class="scelte" role="radiogroup" aria-label="Tipo di appuntamento">${C.appuntamenti.map((a) => `<label class="scelta"><input type="radio" name="tipo" value="${a.id}"${B.tipo === a.id ? ' checked' : ''}>
      <span class="scelta__box"><span class="scelta__foto" aria-hidden="true" style="font-size:15px;font-family:var(--f-mono)">${durataTesto(a.durata)}</span><span><span class="scelta__nome">${esc(a.nome)}</span><span class="scelta__info">${esc(a.nota)}</span></span><span class="scelta__dx" aria-hidden="true">→</span></span></label>`).join('')}</div>`;
  }
  const durataTesto = (m) => (m < 60 ? `${m}′` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`);
  function p3() {
    const ap = tipo(B.tipo), k0 = inizioCal(), oggiK = oggi();
    const celle = []; let meseCorr = '';
    const mesi = new Set();
    for (let i = 0; i < P.settimane * 7; i++) {
      const k = piuGiorni(k0, i), [y, m, d] = k.split('-').map(Number);
      const g = k < oggiK ? { stato: 'off', passato: true } : giornoPer(k, ap);
      const etich = { libero: 'libero', quasi: 'quasi pieno', pieno: 'pieno', off: g.passato ? 'passato' : 'non disponibile' }[g.stato];
      const nuovoMese = MESI[m - 1] !== meseCorr; meseCorr = MESI[m - 1];
      if (k >= oggiK) mesi.add(`${MESI[m - 1]} ${y}`);
      const pren = g.stato === 'libero' || g.stato === 'quasi';
      celle.push(`<button type="button" class="giorno giorno--${g.stato}${k === oggiK ? ' is-oggi' : ''}" data-giorno="${k}" ${pren ? '' : 'disabled'} aria-pressed="${B.giorno === k}" aria-label="${dataLunga(k)}, ${etich}">${nuovoMese || d === 1 ? `<small>${MESI[m - 1].slice(0, 3)}</small>` : ''}<span>${d}</span></button>`);
    }
    const c = contatto();
    const avvisoAg = AG.stato === 'loading' ? '<p class="cal__demo">Leggo l\'agenda…</p>' : AG.stato === 'failed' ? '<p class="cal__demo">Giorni indicativi: ti conferma il tatuatore</p>' : DEMO() ? '<p class="cal__demo">Disponibilità dimostrativa</p>' : C.demo ? '' : (AG.stato === 'off' ? '<p class="cal__demo">Orari indicativi: ti conferma il tatuatore</p>' : '');
    return `<h3 class="domanda">Scegli il giorno</h3><p class="domanda__sotto">${esc(nomeScelto())} · ${esc(ap.nome)} (${durataTesto(durata(ap))}). I giorni pieni non si possono scegliere.</p>
      <div class="cal__testa"><p class="cal__mese">${[...mesi].join(' — ')}</p>${avvisoAg}</div>
      <div class="cal__grid" role="group" aria-label="Calendario delle prossime ${P.settimane} settimane">${['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map((g) => `<span class="cal__gs" aria-hidden="true">${g}</span>`).join('')}${celle.join('')}</div>
      <div class="legenda" aria-label="Legenda"><span><i class="l-libero"></i>Libero</span><span><i class="l-quasi"></i>Quasi pieno</span><span><i class="l-pieno"></i>Pieno</span><span><i class="l-off"></i>Non lavora o chiuso</span></div>
      <div class="orari" data-orari>${orariHtml()}</div>
      <div class="lato__box lato--telefono" style="margin-top:26px"><p class="lato__titolo">Preferisci parlarne?</p><p class="lato__testo">Chiama ${esc(c.nome)}: trovate insieme il giorno giusto.</p>
        <div class="lato__azioni" style="grid-template-columns:1fr 1fr"><a class="btn btn--linea btn--piccolo" href="${telLink(c.telLink)}">${ICONE.tel}${esc(c.tel)}</a><a class="btn btn--linea btn--piccolo" href="${waLink(c.wa, `Ciao ${c.chi}! Vorrei capire che giorni hai liberi per un tatuaggio.`)}" target="_blank" rel="noopener">${ICONE.wa}WhatsApp</a></div></div>`;
  }
  function orariHtml() {
    if (!B.giorno) return '<p class="orari__vuoto">Tocca un giorno libero per vedere gli orari.</p>';
    const g = giornoPer(B.giorno, tipo(B.tipo));
    if (!g.orari.length) return '<p class="orari__vuoto">Nessun orario libero in questo giorno.</p>';
    return `<p class="orari__titolo">${esc(dataLunga(B.giorno))}</p><div class="orari__lista" role="group" aria-label="Orari liberi">${g.orari.map((o) => `<button type="button" class="orario" data-ora="${o.m}" data-tat="${o.t}" aria-pressed="${B.ora === o.m}">${hhmm(o.m)}${B.tat === PRIMO ? `<small>con ${esc(tatuatore(o.t).nome)}</small>` : ''}</button>`).join('')}</div>`;
  }
  function p4() {
    const pr = B.pr, maxI = C.progetto.maxIdea || 500;
    const opzStili = C.stili.map((s) => `<option value="${esc(s.nome)}"${pr.stile === s.nome ? ' selected' : ''}>${esc(s.nome)}</option>`).join('');
    const seg = (nome, voci) => voci.map(([v, l, s]) => `<label class="segmento"><input type="radio" name="${nome}" value="${esc(v)}"${pr[nome] === v ? ' checked' : ''}><span>${esc(l)}${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('');
    return `<h3 class="domanda">Il tuo progetto</h3><p class="domanda__sotto">Bastano poche righe: le foto di riferimento le mandi poi su WhatsApp.</p>
      <div class="campi">
        <div class="campo"><label for="pr-stile">Stile</label><select id="pr-stile" name="stile"><option value="">Non so ancora</option>${opzStili}</select></div>
        <div class="campo"><label for="pr-zona">Zona del corpo *</label><select id="pr-zona" name="zona" required><option value="">Scegli…</option>${C.progetto.zone.map((z) => `<option${pr.zona === z ? ' selected' : ''}>${esc(z)}</option>`).join('')}</select></div>
        <fieldset class="campo campo--largo"><legend>Misura indicativa *</legend><div class="segmenti">${seg('misura', C.progetto.misure.map((m) => [`${m.id} (${m.cm})`, m.id, m.cm]))}</div></fieldset>
        <fieldset class="campo"><legend>Colore</legend><div class="segmenti">${seg('colore', [['Bianco e nero', 'Bianco e nero'], ['Colore', 'Colore'], ['Da decidere insieme', 'Da decidere']])}</div></fieldset>
        <fieldset class="campo"><legend>È il tuo primo tatuaggio?</legend><div class="segmenti">${seg('primo', [['Sì', 'Sì'], ['No', 'No']])}</div></fieldset>
        <div class="campo campo--largo"><label for="pr-idea">La tua idea, in breve</label><textarea id="pr-idea" name="idea" maxlength="${maxI}" rows="4" placeholder="Es. una peonia sottile sull'avambraccio, con il nome di mia nonna">${esc(pr.idea)}</textarea><span class="campo__conta" data-conta-idea>${pr.idea.length} / ${maxI}</span></div>
        <div class="campo campo--largo"><label for="pr-nome">Il tuo nome *</label><input id="pr-nome" name="nome" type="text" autocomplete="given-name" maxlength="60" value="${esc(pr.nome)}" required></div>
        <p class="nota-salute">Non ti chiediamo informazioni sulla salute. Se hai dubbi (allergie, farmaci, condizioni della pelle), ne parli di persona con il tatuatore prima della seduta.</p>
      </div>`;
  }
  function messaggio() {
    const ap = tipo(B.tipo), pr = B.pr;
    const tatNome = B.tat === PRIMO ? `il primo disponibile (proposta: ${tatuatore(B.assegnato)?.nome || '—'})` : tatuatore(B.tat).nome;
    const saluto = B.tat === PRIMO ? `Ciao ${S.nome}!` : `Ciao ${tatuatore(B.tat).nome}!`;
    return [
      `${saluto} Vorrei prenotare dal sito di ${S.nome}.`,
      '',
      '*Appuntamento*',
      `Tatuatore: ${tatNome}`,
      `Tipo: ${ap.nome} (${durataTesto(durata(ap))})`,
      `Giorno: ${dataLunga(B.giorno)}`,
      `Orario: ${hhmm(B.ora)}`,
      '',
      '*Il mio progetto*',
      `Stile: ${pr.stile || 'non so ancora'}`,
      `Zona: ${pr.zona}`,
      `Misura: ${pr.misura}`,
      `Colore: ${pr.colore || 'da decidere'}`,
      `Primo tatuaggio: ${pr.primo || '—'}`,
      `Idea: ${pr.idea.trim() || '—'}`,
      '',
      `Nome: ${pr.nome.trim()}`,
      '',
      'Ti mando qui sotto le foto di riferimento. Aspetto la tua conferma, grazie!'
    ].join('\n');
  }
  function p5() {
    const ap = tipo(B.tipo), pr = B.pr, c = contatto();
    const chi = B.tat === PRIMO ? `Il primo disponibile · proposta: ${tatuatore(B.assegnato)?.nome}` : tatuatore(B.tat).nome;
    const riga = (k, v) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
    const dest = B.tat === PRIMO ? { nome: S.nome, wa: S.whatsapp } : { nome: tatuatore(B.tat).nome, wa: tatuatore(B.tat).whatsapp || S.whatsapp };
    return `<h3 class="domanda">Controlla e invia</h3><p class="domanda__sotto">Si apre WhatsApp con il messaggio già scritto: lo invii tu.</p>
      <dl class="riepilogo">${riga('Tatuatore', chi)}${riga('Appuntamento', `${ap.nome} · ${durataTesto(durata(ap))}`)}${riga('Giorno', dataLunga(B.giorno))}${riga('Orario', hhmm(B.ora))}${riga('Stile', pr.stile || 'Non so ancora')}${riga('Zona', pr.zona)}${riga('Misura', pr.misura)}${riga('Colore', pr.colore || 'Da decidere')}${riga('Primo tatuaggio', pr.primo || '—')}${riga('Idea', pr.idea.trim() || '—')}${riga('Nome', pr.nome.trim())}</dl>
      <div class="invio">
        <a class="btn btn--bronzo" data-invia href="${waLink(dest.wa, messaggio())}" target="_blank" rel="noopener">${ICONE.wa}Invia la richiesta su WhatsApp a ${esc(dest.nome)}</a>
        <a class="btn btn--linea" href="${telLink(c.telLink)}">${ICONE.tel}Oppure chiama ${esc(c.nome)}</a>
      </div>
      <p class="conferma-nota">La prenotazione è confermata quando il tatuatore ti risponde. Su WhatsApp puoi allegare le foto di riferimento.</p>`;
  }
  function disegnaLato() {
    const lato = $('[data-lato]'); if (!lato) return;
    const c = contatto(), ap = B.tipo ? tipo(B.tipo) : null;
    const riga = (k, v) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`;
    lato.innerHTML = `<div class="lato__box"><p class="lato__titolo">Preferisci parlarne?</p>
        <p class="lato__testo">Chiama ${esc(c.nome)} o scrivi: rispondiamo tra una seduta e l'altra.</p>
        <span class="lato__num">${esc(c.tel)}</span>
        <div class="lato__azioni"><a class="btn btn--linea btn--piccolo" href="${telLink(c.telLink)}" data-magnetico>${ICONE.tel}Chiama ${esc(c.nome)}</a>
        <a class="btn btn--linea btn--piccolo" href="${waLink(c.wa, `Ciao ${c.chi}! Ho una domanda su un tatuaggio.`)}" target="_blank" rel="noopener" data-magnetico>${ICONE.wa}WhatsApp</a></div></div>
      <div class="lato__box"><p class="lato__titolo" style="font-size:20px">La tua richiesta</p><dl class="lato__scelte">
        ${riga('Tatuatore', nomeScelto())}${riga('Tipo', ap?.nome)}${riga('Giorno', B.giorno ? dataLunga(B.giorno) : '')}${riga('Orario', B.ora != null ? hhmm(B.ora) + (B.tat === PRIMO && B.assegnato ? ` · ${tatuatore(B.assegnato).nome}` : '') : '')}</dl>
        ${DEMO() ? '<p class="cal__demo" style="margin-top:14px">Disponibilità dimostrativa</p>' : ''}</div>`;
  }

  /* ---------- Navigazione tra i passi ---------- */
  function errore(n) {
    if (n === 1 && !B.tat) return 'Scegli un tatuatore, oppure "Il primo disponibile".';
    if (n === 2 && !B.tipo) return 'Scegli il tipo di appuntamento.';
    if (n === 3 && (!B.giorno || B.ora == null)) return B.giorno ? 'Scegli un orario.' : 'Scegli un giorno libero e poi un orario.';
    if (n === 4) {
      if (!B.pr.zona) return 'Indica la zona del corpo.';
      if (!B.pr.misura) return 'Indica una misura indicativa.';
      if (B.pr.nome.trim().length < 2) return 'Scrivi il tuo nome.';
    }
    return '';
  }
  function mostraErrore(msg) {
    let e = $('.errore', F);
    if (!msg) { e?.remove(); return; }
    if (!e) { e = document.createElement('p'); e.className = 'errore'; e.setAttribute('role', 'alert'); $('.modulo__navi', F).before(e); }
    e.textContent = msg;
  }
  const RENDER = [p1, p2, p3, p4, p5];
  function vai(n, { scorri = true } = {}) {
    B.passo = n;
    passi.forEach((el, i) => { el.hidden = i + 1 !== n; if (i + 1 === n) { el.innerHTML = RENDER[i](); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } });
    indietro.hidden = n === 1;
    avanti.hidden = n === 5;
    avanti.textContent = n === 4 ? 'Vai al riepilogo →' : 'Avanti →';
    mostraErrore('');
    disegnaPassaggi(); disegnaLato();
    if (scorri) {
      const top = F.getBoundingClientRect().top;
      if (top < 0) window.scrollTo({ top: scrollY + top - 90, behavior: OS.RIDOTTO ? 'auto' : 'smooth' });
    }
    OS.ricalcolaFilo?.();
    if (n === 3) agAvvia();
  }
  avanti.addEventListener('click', () => { const e = errore(B.passo); if (e) return mostraErrore(e); vai(B.passo + 1); });
  indietro.addEventListener('click', () => vai(B.passo - 1));

  F.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'tat') { if (B.tat !== el.value) { B.tat = el.value; B.giorno = null; B.ora = null; B.assegnato = null; } disegnaLato(); mostraErrore(''); setTimeout(() => vai(2), OS.RIDOTTO ? 0 : 220); }
    else if (el.name === 'tipo') { if (B.tipo !== el.value) { B.tipo = el.value; B.giorno = null; B.ora = null; } disegnaLato(); mostraErrore(''); setTimeout(() => vai(3), OS.RIDOTTO ? 0 : 220); }
    else if (['stile', 'zona', 'misura', 'colore', 'primo'].includes(el.name)) { B.pr[el.name] = el.value; mostraErrore(''); }
  });
  F.addEventListener('input', (e) => {
    const el = e.target;
    if (el.name === 'idea') { B.pr.idea = el.value.slice(0, C.progetto.maxIdea || 500); const c = $('[data-conta-idea]', F); if (c) c.textContent = `${el.value.length} / ${C.progetto.maxIdea || 500}`; }
    if (el.name === 'nome') B.pr.nome = el.value;
  });
  F.addEventListener('click', (e) => {
    const g = e.target.closest('[data-giorno]');
    if (g && !g.disabled) {
      B.giorno = g.dataset.giorno; B.ora = null; B.assegnato = null;
      $$('[data-giorno]', F).forEach((x) => x.setAttribute('aria-pressed', String(x === g)));
      $('[data-orari]', F).innerHTML = orariHtml(); mostraErrore(''); disegnaLato();
      return;
    }
    const o = e.target.closest('[data-ora]');
    if (o) {
      B.ora = +o.dataset.ora; B.assegnato = o.dataset.tat;
      $$('[data-ora]', F).forEach((x) => x.setAttribute('aria-pressed', String(x === o)));
      mostraErrore(''); disegnaLato();
    }
  });
  F.addEventListener('submit', (e) => e.preventDefault());

  // "Vedi i giorni liberi di …" dai pannelli dei tatuatori
  document.addEventListener('os:scegli', (e) => {
    const id = e.detail.id; if (!tatuatore(id)) return;
    if (B.tat !== id) { B.tat = id; B.giorno = null; B.ora = null; B.assegnato = null; }
    vai(B.tipo ? 3 : 2, { scorri: false });
  });

  /* ---------- Agendo: disponibilità vere, ripiego automatico ---------- */
  const conTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  function agFallito(err) {
    if (AG.stato === 'failed') return;
    console.warn('Agendo non risponde: calendario dagli orari settimanali, richiesta su WhatsApp.', err);
    AG.stato = 'failed'; AG.stop.forEach((s) => s()); AG.stop = [];
    const av = $('[data-avviso]', F);
    av.hidden = false; av.innerHTML = '<strong>Agenda online non raggiungibile in questo momento.</strong> Scegli un giorno indicativo: il tatuatore ti conferma su WhatsApp.';
    if (B.passo === 3) vai(3, { scorri: false });
  }
  function agAvvia() {
    if (AG.stato !== 'idle') return;
    AG.stato = 'loading';
    const gruppi = new Map(); // slug → tatuatori
    C.tatuatori.forEach((t) => { const s = t.agendoSlug || AGC.slug; if (!s) return; if (!gruppi.has(s)) gruppi.set(s, []); gruppi.get(s).push(t); });
    conTimeout((async () => {
      const mod = await import(new URL('js/agendo.js', document.baseURI).href);
      const da = oggi(), a = fineCal();
      await Promise.all([...gruppi.entries()].map(async ([slug, tats]) => {
        const api = await mod.collega({ slug, firebase: AGC.firebase, appCheckSiteKey: AGC.appCheckSiteKey });
        const biz = api.business;
        tats.forEach((t) => {
          const p = biz.staff.find((s) => norm(s.name) === norm(t.nome)) || (biz.staff.length === 1 ? biz.staff[0] : null);
          if (!p) throw new Error(`operatore non trovato per ${t.nome}`);
          t._staff = p.id;
          AG.chiusi[t.id] = new Set(Object.keys(biz.closedDays || {}));
        });
        C.appuntamenti.forEach((ap) => { const s = biz.services.find((x) => norm(x.name) === norm(ap.nome)); if (s) AG.durate[ap.id] = s.durationMin; });
        await new Promise((ok, no) => {
          const timer = setTimeout(() => no(new Error('orari non arrivati')), 12000);
          AG.stop.push(api.watchBusy(da, a, (perGiorno) => {
            clearTimeout(timer);
            tats.forEach((t) => {
              const o = (AG.occ[t.id] = {});
              Object.entries(perGiorno).forEach(([k, perStaff]) => { const set = perStaff[t._staff]; if (set) o[k] = intervalli(set); });
            });
            if (AG.stato === 'ready' && B.passo === 3) vai(3, { scorri: false });
            ok();
          }, agFallito));
        });
      }));
    })(), 12000).then(() => { if (AG.stato !== 'loading') return; AG.stato = 'ready'; if (B.passo === 3) vai(3, { scorri: false }); }).catch(agFallito);
  }
  // blocchi da 5 minuti → intervalli [inizio, fine] in minuti
  function intervalli(set) {
    const b = [...set].sort((x, y) => x - y), out = [];
    b.forEach((v) => { const s = v * 5; const u = out[out.length - 1]; if (u && u[1] === s) u[1] = s + 5; else out.push([s, s + 5]); });
    return out;
  }

  /* ---------- Avvio ---------- */
  vai(1, { scorri: false });

  /* =====================================================================
     HAI GIÀ UN APPUNTAMENTO?
     ===================================================================== */
  const G = $('[data-gestione]');
  if (G) {
    const R = C.regole;
    const opzT = C.tatuatori.map((t) => `<option value="${t.id}">${esc(t.nome)}</option>`).join('');
    const ore = []; for (let m = 11 * 60; m <= 18 * 60 + 30; m += 30) ore.push(hhmm(m));
    G.innerHTML = `<div class="biglietto__griglia">
      <form class="campi" data-gestione-form novalidate style="grid-template-columns:1fr">
        <fieldset class="campo"><legend>Cosa vuoi fare?</legend><div class="segmenti">
          <label class="segmento"><input type="radio" name="azione" value="sposta" checked><span>Spostarlo</span></label>
          <label class="segmento"><input type="radio" name="azione" value="annulla"><span>Annullarlo</span></label>
          <label class="segmento"><input type="radio" name="azione" value="domanda"><span>Ho una domanda</span></label></div></fieldset>
        <div class="campi" style="gap:18px">
          <div class="campo"><label for="ge-tat">Con chi hai l'appuntamento?</label><select id="ge-tat" name="tat">${opzT}</select></div>
          <div class="campo"><label for="ge-data">Giorno dell'appuntamento</label><input id="ge-data" name="data" type="date" min="${oggi()}"></div>
          <div class="campo"><label for="ge-ora">Orario</label><select id="ge-ora" name="ora"><option value="">Non lo ricordo</option>${ore.map((o) => `<option>${o}</option>`).join('')}</select></div>
          <div class="campo"><label for="ge-nome">Il tuo nome</label><input id="ge-nome" name="nome" type="text" autocomplete="given-name" maxlength="60"></div>
          <div class="campo campo--largo" data-ge-extra><label for="ge-testo">Quando preferiresti? (facoltativo)</label><input id="ge-testo" name="testo" type="text" maxlength="200" placeholder="Es. un sabato pomeriggio di gennaio"></div>
        </div>
        <div class="invio"><a class="btn btn--bronzo" data-ge-wa href="#" target="_blank" rel="noopener">${ICONE.wa}<span data-ge-wa-t>Scrivi su WhatsApp</span></a><a class="btn btn--linea" data-ge-tel href="#">${ICONE.tel}<span data-ge-tel-t>Chiama</span></a></div>
        <p class="errore" data-ge-err role="alert" hidden></p>
        <p class="informativa">I dati inviati servono solo per rispondere alla tua richiesta. <a href="privacy.html">Leggi l'informativa privacy</a>.</p>
      </form>
      <div class="biglietto__regole">${R.esempio ? '<span class="timbro">Regole di esempio · da adattare</span>' : ''}<h3>Spostare o annullare</h3>
        <ul>${R.testi.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
    </div>`;
    const fG = $('[data-gestione-form]', G);
    const val = (n) => (fG.elements[n]?.value || '').trim();
    function aggiorna() {
      const azione = fG.querySelector('[name="azione"]:checked').value;
      const t = tatuatore(val('tat'));
      const extra = $('[data-ge-extra]', G), lab = $('label', extra), inp = $('input', extra);
      extra.hidden = azione === 'annulla';
      lab.textContent = azione === 'sposta' ? 'Quando preferiresti? (facoltativo)' : 'La tua domanda';
      inp.placeholder = azione === 'sposta' ? 'Es. un sabato pomeriggio di gennaio' : 'Es. posso portare un amico alla seduta?';
      const quando = val('data') ? `${dataLunga(val('data'))}${val('ora') ? ` alle ${val('ora')}` : ''}` : '[giorno]';
      const nome = val('nome') || '[il tuo nome]';
      const frasi = { sposta: `vorrei spostarlo.${val('testo') ? ` Preferirei: ${val('testo')}.` : ''} Quali giorni hai liberi?`, annulla: 'purtroppo devo annullarlo. Fammi sapere come funziona per l\'acconto, grazie.', domanda: `ho una domanda: ${val('testo') || '…'}` };
      const msg = `Ciao ${t.nome}, sono ${nome}. Ho un appuntamento con te ${quando} da ${S.nome} e ${frasi[azione]}`;
      const wa = $('[data-ge-wa]', G);
      wa.href = waLink(t.whatsapp || S.whatsapp, msg);
      $('[data-ge-wa-t]', G).textContent = `Scrivi a ${t.nome} su WhatsApp`;
      $('[data-ge-tel]', G).href = telLink(t.telefonoLink || S.telefonoLink);
      $('[data-ge-tel-t]', G).textContent = `Chiama ${t.nome}`;
    }
    fG.addEventListener('input', aggiorna); fG.addEventListener('change', aggiorna);
    $('[data-ge-wa]', G).addEventListener('click', (e) => {
      const err = $('[data-ge-err]', G);
      const manca = !val('data') ? 'Indica il giorno dell\'appuntamento.' : !val('nome') ? 'Scrivi il tuo nome.' : (fG.querySelector('[name="azione"]:checked').value === 'domanda' && !val('testo')) ? 'Scrivi la tua domanda.' : '';
      err.hidden = !manca; err.textContent = manca;
      if (manca) e.preventDefault();
    });
    aggiorna();
  }
})();
