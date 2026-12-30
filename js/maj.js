// Le popup de mise à jour, sur l'accueil et dans chaque jeu.
// Un nouveau sw.js prépare la nouvelle version en arrière-plan, puis attend. On propose alors de l'activer : à tout moment sur
// l'accueil, mais dans un jeu seulement à l'ouverture ou quand le joueur y revient, car les jeux sont alors en pause.
const ROOT = new URL('../', import.meta.url), HOME = location.pathname === ROOT.pathname || location.pathname === ROOT.pathname + 'index.html';
const KEY = 'salle-de-jeux.maj', WAIT = 3 * 36e5;
let reg, host, last = 0;

const later = () => { try { return Date.now() - sessionStorage.getItem(KEY) < WAIT; } catch { return false; } };
function offer() { if (reg?.waiting && reg.active && !host && !document.hidden && !later()) show(); }
function look() {
  if (document.hidden) return;
  offer();
  if (Date.now() - last > 1e4) { last = Date.now(); reg?.update().catch(() => { }); }
}
function apply() {
  // On ne recharge qu'une fois la nouvelle version aux commandes
  let done; const go = () => { if (!done) { done = true; location.reload(); } };
  navigator.serviceWorker.addEventListener('controllerchange', go); setTimeout(go, 4000);
  if (reg.waiting) reg.waiting.postMessage('maj'); else go();
}

function show() {
  const font = new FontFace('Maj', `url(${new URL('dernier-pont/fonts/barlow-800.woff2', ROOT)})`, { weight: '800' });
  document.fonts.add(font); font.load().catch(() => { });
  // Le shadow DOM isole le popup des styles de chaque jeu
  host = document.createElement('div'); host.popover = 'manual';
  host.style.cssText = 'all:initial;display:block;position:fixed;inset:auto 0 0;z-index:2147483647;pointer-events:none';
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
section{pointer-events:auto;position:relative;box-sizing:border-box;width:calc(100% - 24px);max-width:420px;margin:0 auto max(12px,env(safe-area-inset-bottom));padding:16px;display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center;border-radius:22px;background:#fff6e2;color:#1b1530;box-shadow:0 0 0 3px #1b1530,0 10px 0 3px #1b153066;font:800 20px/1.2 Maj,"Barlow Condensed",sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;animation:monte .55s cubic-bezier(.3,1.5,.5,1)}
@keyframes monte{from{transform:translateY(130%)}}
img{width:64px;height:64px;border-radius:15px}
h2,p{margin:0;font-size:25px;line-height:1.05;text-wrap:balance}
p{margin-top:4px;font-size:19px;line-height:1.2;color:#5a4f6b}
nav{grid-column:1/-1;display:grid;grid-template-columns:1fr 1.6fr;gap:10px}
button{min-height:48px;padding:0 12px;border:0;border-radius:14px;background:#ffc61a;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:first-child{background:none;box-shadow:inset 0 0 0 2px #1b153040}
button:active{transform:scale(.97)}
button:focus-visible{outline:3px solid #0a6fd6;outline-offset:2px}
@media (prefers-reduced-motion:reduce){section{animation:none}}
</style><section role="dialog" aria-labelledby="t"><img src="${new URL('icons/icon-192.png', ROOT)}" alt=""><div><h2 id="t">Une mise à jour est prête</h2><p>${HOME ? 'Ta progression est gardée.' : 'Ta progression est gardée, mais la partie en cours peut recommencer.'}</p></div><nav><button>Plus tard</button><button>Mettre à jour</button></nav></section>`;
  // Les jeux écoutent les doigts sur toute la page : ce qui touche le popup ne doit pas les atteindre
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'keydown']) host.addEventListener(t, e => e.stopPropagation());
  const [no, yes] = host.shadowRoot.querySelectorAll('button');
  no.onclick = () => { try { sessionStorage.setItem(KEY, Date.now()); } catch { } host.remove(); host = null; };
  yes.onclick = () => { yes.textContent = 'Un instant…'; yes.disabled = no.disabled = true; apply(); };
  const install = document.getElementById('popup'); if (HOME && install) install.hidden = true;
  // Une fenêtre modale rend le reste de la page inerte : le popup se met alors dedans, puis en sort quand elle se ferme
  const modal = [...document.querySelectorAll('dialog[open]')].pop(), put = where => { where.append(host); host.showPopover?.(); };
  put(modal || document.body); modal?.addEventListener('close', () => { if (host) put(document.body); }, { once: true });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(r => {
  reg = r; last = Date.now(); offer();
  if (HOME) {
    const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(); });
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
    setInterval(look, 6e5);
  }
  document.addEventListener('visibilitychange', look);
  addEventListener('pageshow', e => { if (e.persisted) look(); });
});
