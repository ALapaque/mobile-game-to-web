// Le petit popup qui propose d'installer l'app. Il s'ouvre seul sur l'accueil, puis se tait 14 jours une fois fermé.
// Il apporte sa page et son style : une ancienne page d'accueil en cache l'affiche donc correctement.
const KEY = 'salle-de-jeux.installer', WAIT = 14 * 864e5, UA = navigator.userAgent;
const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const button = document.getElementById('install');
let ask, box;

const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SHARE = svg('<path d="M12 15V3M8 6.500 12 2.500l4 4M8 10H5.500v11h13V10H16"/>'), PLUS = svg('<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><path d="M12 8v8M8 12h8"/>');

function steps() {
  // Les navigateurs intégrés aux autres apps (Instagram, Gmail…) ne savent pas installer
  if (!/Safari\//.test(UA)) return ['Ouvre cette page dans Safari', 'Touche encore « Installer » en haut de l’accueil'];
  // Depuis Safari 26, Partager est rangé dans le menu ••• selon la présentation choisie
  const hidden = +UA.match(/Version\/(\d+)/)?.[1] >= 26;
  return [`Touche Partager ${SHARE}${hidden ? '<small>Pas visible ? Il est dans le menu •••</small>' : ''}`, `Choisis « Sur l’écran d’accueil » ${PLUS}<small>Plus bas dans la liste</small>`, 'Touche « Ajouter »'];
}

function build() {
  box = document.createElement('section'); box.id = 'popup'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'popup-titre');
  box.innerHTML = `<img src="icons/icon-192.png" alt="" width="64" height="64"><div><h2 id="popup-titre">Installe la Salle de jeux</h2><p>Tes jeux en plein écran, même sans réseau.</p></div>`
    + (ios ? `<ol>${steps().map(s => `<li><span>${s}</span></li>`).join('')}</ol><button data-non>J’ai compris</button>` : '<div class="choix"><button data-non>Plus tard</button><button data-oui>Installer</button></div>');
  box.querySelector('[data-non]').onclick = close;
  if (!ios) box.querySelector('[data-oui]').onclick = install;
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/installer.css';
  return new Promise(ok => { css.onload = () => { document.body.append(box); ok(); }; document.head.append(css); });
}
let ready;
async function open() { await (ready ||= build()); if (ios || ask) box.hidden = false; }
function close() { box.hidden = true; try { localStorage.setItem(KEY, Date.now()); } catch { } }
async function install() { const a = ask; if (!a) return; ask = null; close(); button.hidden = true; a.prompt(); await a.userChoice; }
function offer() {
  button.hidden = false;
  let last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch { }
  if (Date.now() - last > WAIT) setTimeout(open, 1500);
}

if (!installed) {
  button.onclick = async () => { await open(); box.querySelector('button:last-child').focus(); };
  // Android et ordinateur : le navigateur prévient quand l'installation est possible
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; offer(); });
  addEventListener('appinstalled', () => { ask = null; button.hidden = true; if (box) close(); });
  if (ios) offer();
}
