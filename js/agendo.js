/* Ossidiana — collegamento ad Agendo (solo lettura delle disponibilità).
   Si carica SOLO se config.js → agendo.attivo è true e SOLO quando il visitatore
   arriva al calendario. Firebase è dentro il sito (js/vendor/firebase).
   Come in Velia e Studio Riflesso: slug pubblico → attività → operatori, servizi,
   e orari occupati in tempo reale (raccolte "slots" e "busySlots", blocchi da 5 minuti).
   Le richieste partono comunque su WhatsApp: il tatuatore conferma rispondendo. */

const BASE = new URL('./vendor/firebase/', import.meta.url).href;
const BLOCK = 5;
const blocchi = (start, dur) => { const f = Math.floor(start / BLOCK), n = Math.ceil(dur / BLOCK); return Array.from({ length: n }, (_, i) => f + i); };
let appCheck = null;

/**
 * Collega lo slug di Agendo. Fallisce (e il sito torna agli orari + WhatsApp)
 * se l'anti-spam non parte, se l'attività non esiste o non è pubblicata.
 */
export async function collega({ slug, firebase, appCheckSiteKey }) {
  const [{ initializeApp, getApps }, ac, fs] = await Promise.all([
    import(BASE + 'firebase-app.js'),
    import(BASE + 'firebase-app-check.js'),
    import(BASE + 'firebase-firestore.js')
  ]);
  const nome = 'agendo-' + slug;
  const app = getApps().find((a) => a.name === nome) || initializeApp(firebase, nome);
  if (!appCheckSiteKey) throw new Error('app-check-senza-chiave');
  appCheck ??= ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
  await ac.getToken(appCheck, false);

  const db = fs.getFirestore(app);
  const slugSnap = await fs.getDoc(fs.doc(db, 'slugs', slug));
  if (!slugSnap.exists()) throw new Error('slug-non-trovato');
  const id = slugSnap.data().businessId;
  const bizRef = fs.doc(db, 'businesses', id);
  const bizSnap = await fs.getDoc(bizRef);
  if (!bizSnap.exists()) throw new Error('attivita-non-trovata');
  const business = { id, ...bizSnap.data() };
  if (!(business.published === true && business.active === true && business.mode === 'appuntamenti')) throw new Error('prenotazioni-non-attive');

  const lista = async (n) => (await fs.getDocs(fs.query(fs.collection(bizRef, n), fs.orderBy('order')))).docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.active);
  const [services, staff] = await Promise.all([lista('services'), lista('staff')]);
  Object.assign(business, { services, staff });

  // { "AAAA-MM-GG": { staffId: Set(blocchi da 5 minuti) } }
  const perGiorno = (parti) => {
    const out = {};
    const add = (date, sid, bl) => { const g = (out[date] ??= {}); bl.forEach((b) => (g[sid] ??= new Set()).add(b)); };
    parti.slots.forEach((s) => add(s.date, s.staffId, s.blocks || []));
    parti.busySlots.forEach((f) => add(f.date, f.staffId, blocchi(f.start, f.durationMin)));
    return out;
  };
  const q = (n, da, a) => fs.query(fs.collection(bizRef, n), fs.where('date', '>=', da), fs.where('date', '<=', a));
  function watchBusy(da, a, onChange, onError) {
    const parti = { slots: null, busySlots: null };
    const emetti = () => { if (parti.slots && parti.busySlots) onChange(perGiorno(parti)); };
    const stop = ['slots', 'busySlots'].map((n) => fs.onSnapshot(q(n, da, a), (snap) => { parti[n] = snap.docs.map((d) => d.data()); emetti(); }, onError));
    return () => stop.forEach((s) => s());
  }
  return { business, watchBusy };
}
