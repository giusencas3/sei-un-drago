// Tiene una copia del gioco sul telefono: se si ricarica senza rete la pagina si apre lo stesso e si rientra
// al proprio posto appena torna il collegamento. BUILD e FILES li scrive tools/release.mjs.
const BUILD = 5;
const FILES = [
  './',
  'js/app/director.js?v=5',
  'js/app/disk.js?v=5',
  'js/app/session.js?v=5',
  'js/app/sound.js?v=5',
  'js/engine/board.js?v=5',
  'js/engine/engine.js?v=5',
  'js/engine/names.js?v=5',
  'js/engine/validate.js?v=5',
  'js/gfx/confetti.js?v=5',
  'js/gfx/dragon.js?v=5',
  'js/gfx/flat.js?v=5',
  'js/gfx/icons.js?v=5',
  'js/gfx/look.js?v=5',
  'js/gfx/pawn-info.js?v=5',
  'js/gfx/pawns.js?v=5',
  'js/gfx/scenery.js?v=5',
  'js/gfx/shapes.js?v=5',
  'js/gfx/slots.js?v=5',
  'js/gfx/tiles.js?v=5',
  'js/gfx/world.js?v=5',
  'js/main.js?v=5',
  'js/net/crypto.js?v=5',
  'js/net/room.js?v=5',
  'js/net/transport.js?v=5',
  'js/ui/game.js?v=5',
  'js/ui/home.js?v=5',
  'js/ui/kit.js?v=5',
  'js/ui/lobby.js?v=5',
  'js/ui/paper.js?v=5',
  'js/ui/seats.js?v=5',
  'js/ui/sheets.js?v=5',
  'js/ui/texts.js?v=5',
  'js/version.js?v=5',
  'vendor/htm-preact-3.1.1.js?v=5',
  'vendor/mqtt-5.18.1.js?v=5',
  'vendor/qrcode-2.0.4.js?v=5',
  'vendor/three-0.170.0.min.js?v=5',
  'css/fonts.css?v=5',
  'css/style.css?v=5',
  'fonts/nunito-latin-ext-wght-normal.woff2',
  'fonts/nunito-latin-wght-normal.woff2',
  'fonts/titan-one-latin-400-normal.woff2',
  'fonts/titan-one-latin-ext-400-normal.woff2',
  'fonts/unbounded-latin-wght-normal.woff2',
  'assets/home.webp?v=5',
  'assets/pedine/avocado.webp?v=5',
  'assets/pedine/boccale.webp?v=5',
  'assets/pedine/cactus.webp?v=5',
  'assets/pedine/ciambella.webp?v=5',
  'assets/pedine/cocktail.webp?v=5',
  'assets/pedine/elmo.webp?v=5',
  'assets/pedine/fantasma.webp?v=5',
  'assets/pedine/fungo.webp?v=5',
  'assets/pedine/gatto.webp?v=5',
  'assets/pedine/papera.webp?v=5',
  'assets/pedine/peperoncino.webp?v=5',
  'assets/pedine/polpo.webp?v=5',
  'assets/pedine/razzo.webp?v=5',
  'assets/pedine/uovo.webp?v=5',
  'assets/icona-192.png',
  'manifest.webmanifest',
];
const CACHE = 'sud-' + BUILD;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(FILES.map(async f => { try { const r = await fetch(new Request(f, { cache: 'reload' })); if (r.ok) await c.put(f, r); } catch { /* si prendera' al bisogno */ } }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Resta anche la versione precedente: chi sta giocando puo' ancora chiederne un pezzo.
  const old = (await caches.keys()).filter(k => k.startsWith('sud-') && k !== CACHE).sort((a, b) => b.slice(4) - a.slice(4));
  await Promise.all(old.slice(1).map(k => caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== self.location.origin) return;
  if (q.mode === 'navigate') e.respondWith(page(q)); else if (u.pathname.startsWith(new URL('./', self.location.href).pathname)) e.respondWith(file(q));
});

/** La pagina arriva dalla rete, cosi' le novita' si vedono subito; la copia serve solo se la rete non risponde. */
async function page(q) {
  try {
    const r = await Promise.race([fetch(q), new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 4500))]);
    if (r.ok || r.type === 'opaqueredirect') return r;
    throw new Error('risposta ' + r.status);
  } catch { return await caches.match('./') || fetch(q); }
}
/** I file hanno il numero di versione nell'indirizzo: la copia, se c'e', e' sempre quella giusta. */
async function file(q) {
  const hit = await caches.match(q.url);
  if (hit) return hit;
  const r = await fetch(q);
  if (r.ok && r.type === 'basic' && new URL(q.url).searchParams.has('v')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q.url, copy)).catch(() => {}); }
  return r;
}
