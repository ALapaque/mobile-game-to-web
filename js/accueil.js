import { cat } from '../chats-perches/js/chat.js';
import { bake, mortar, wallColor } from '../casse-carreaux/js/carreaux.js';
import { mouton } from '../drole-de-mouton/js/dessins.js';
import { CHAPTERS, scene, fairy } from '../compte-de-fees/js/decor.js';
const $ = id => document.getElementById(id);
const level = key => { try { return Math.max(1, Math.floor(JSON.parse(localStorage.getItem(key))?.level) || 1); } catch { return 1; } };
function progress() { for (const [id, key, word = 'niveau'] of [['pont', 'dernier-pont.v1'], ['chats', 'chats-perches.v1'], ['carreaux', 'casse-carreaux.v1', 'chantier'], ['gelees', 'gelees-pressees.v1'], ['sirops', 'bar-a-sirops.v1'], ['carpes', 'carpe-duo.v1'], ['anneaux', 'anneaux-siffleurs.v1'], ['epingles', 'quatre-epingles.v1'], ['comptes', 'compte-de-fees.v1'], ['bouillon', 'bouillon-de-mots.v1']]) { const l = level(key); $(id).querySelector('[data-go]').textContent = l > 1 ? `Reprendre au ${word} ${l}` : 'Jouer'; } }
function troupeau() { let p; try { p = JSON.parse(localStorage.getItem('drole-de-mouton.v1'))?.partie; } catch { } $('mouton').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
function course() { let b; try { b = Math.floor(JSON.parse(localStorage.getItem('cours-filou.v1'))?.best); } catch { } $('filou').querySelector('[data-go]').textContent = b > 0 ? `Battre ${b.toLocaleString('fr-FR')} points` : 'Jouer'; }
progress(); troupeau(); course(); addEventListener('pageshow', () => { progress(); troupeau(); course(); });

// La façade de l'affiche : mur, encadrement, ombre
const W = { r: ['#e2573d', '#f6c0b4', '#8c3f36'], j: ['#f0b429', '#fbe2a6', '#957b2c'], b: ['#55a9e0', '#bfdff4', '#3c7199'], v: ['#86b84f', '#cfe3b7', '#597a45'], c: ['#f4e4c3', '#fdf8ec', '#978f7f'] };
const MAP = ['rrjjj', 'rbbjv', 'cbbvv'], HOME = { '1,3': 0, '2,1': 3, '1,0': 4, '0,4': 2 }, SHUT = ['0,1', '0,2', '1,1', '2,2', '1,4', '2,3'];
$('facade').innerHTML = MAP.map((l, y) => [...l].map((k, x) => { const at = `${y},${x}`, [w, f, d] = W[k], h = HOME[at]; return `<span class="${h != null ? 'home' : SHUT.includes(at) ? 'shut' : ''}" style="--w:${w};--f:${f};--d:${d}"><i></i>${h != null ? cat(h) : ''}</span>`; }).join('')).join('');

// L'affiche de Casse-Carreaux : un mur de faïence dont une ligne vole en éclats
function tiles() {
  const c = document.querySelector('#carreaux canvas'), r = c.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), g = c.getContext('2d'); c.width = r.width * d; c.height = r.height * d; g.scale(d, d);
  const s = r.width / Math.max(6, Math.round(r.width / 90)), art = bake(s * d), row = Math.floor(r.height / s * .3); g.fillStyle = '#dccbad'; g.fillRect(0, 0, r.width, r.height);
  for (let y = 0; y * s < r.height; y++) for (let x = 0; x * s < r.width - 1; x++) y === row ? mortar(g, x * s, y * s, s) : g.drawImage(art.tile[wallColor(x, y)], x * s, y * s, s, s);
  for (let x = 0; x * s < r.width - 1; x++) for (const [k, p] of art.shards[wallColor(x, row)][x % 2].entries()) { const a = x * 7.3 + k * 2.9; g.save(); g.translate((x + p.x) * s + Math.sin(a) * s * .3, (row + p.y + .12) * s + Math.cos(a * 1.7) * s * .4); g.rotate(Math.sin(a * 2.3) * 1.1); g.drawImage(p.img, -p.w * s / 2, -p.h * s / 2, p.w * s, p.h * s); g.restore(); }
}
tiles(); let sized; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(tiles, 100); });

// Le pré de Drôle de Mouton, où l'un des moutons a une drôle de queue
$('pre').innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 70C70 0 150 10 220 60S350 90 400 30V300H0Z" fill="#8fc93f"/><path d="M0 120C110 70 260 80 400 115V300H0Z" fill="#23713f"/></svg>` + [1, 0, 3, 9].map((k, i) => mouton(k, i === 3 ? 'loup' : '')).join('');

// Le livre animé de Compte de Fées, qui se déplie quand on arrive dessus
{ const l = document.querySelector('#comptes .livre'); l.innerHTML = scene(CHAPTERS[0]) + `<span class="fee">${fairy()}</span>`; new IntersectionObserver(([e]) => l.querySelectorAll('.pop').forEach((p, i) => { p.style.transitionDelay = i * .07 + 's'; p.classList.toggle('up', e.isIntersecting); }), { threshold: .25 }).observe(l); }

let ask; const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; });
$('install').onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('install').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
if (!installed && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) $('ios-tip').hidden = false;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
