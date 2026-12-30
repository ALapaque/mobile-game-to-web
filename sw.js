// Jeu hors ligne : tout est mis en cache à l'installation.
// Le réseau passe d'abord pour les fichiers du jeu, donc un nouveau déploiement arrive sans rien changer ici.
const CACHE = 'dernier-pont-4';
const FILES = ['./', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/sim.js', 'js/data.js', 'js/view.js', 'js/models.js', 'js/scenery.js', 'js/particles.js', 'js/feedback.js', 'js/text.js', 'js/sounds.js', 'sounds/effets.mp3', 'sounds/musique.mp3', 'sounds/boss.mp3', 'js/save.js', 'js/audio.js',
  'vendor/three.module.min.js', 'vendor/three.core.min.js',
  'fonts/bungee.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-800.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png'];
const STABLE = /\/(vendor|fonts|icons)\//;

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dernier-pont-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

async function fresh(req, key) {
  const c = await caches.open(CACHE), old = await c.match(key, { ignoreSearch: true });
  if (old && STABLE.test(new URL(req.url).pathname)) return old;
  const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  if (!old) return net;
  net.catch(() => { });
  // Réseau lent ou absent : on n'attend pas plus de 2,5 s
  return Promise.race([net.then(r => r.ok ? r : old), new Promise(ok => setTimeout(() => ok(old), 2500))]).catch(() => old);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fresh(e.request, e.request.mode === 'navigate' ? './' : u.origin + u.pathname));
});
