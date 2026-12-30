import { cat } from '../chats-perches/js/chat.js';
const $ = id => document.getElementById(id);
const level = key => { try { return Math.max(1, Math.floor(JSON.parse(localStorage.getItem(key))?.level) || 1); } catch { return 1; } };
function progress() { for (const [id, key] of [['pont', 'dernier-pont.v1'], ['chats', 'chats-perches.v1']]) { const l = level(key); $(id).querySelector('[data-go]').textContent = l > 1 ? `Reprendre au niveau ${l}` : 'Jouer'; } }
progress(); addEventListener('pageshow', progress);

// La façade de l'affiche : mur, encadrement, ombre
const W = { r: ['#e2573d', '#f6c0b4', '#8c3f36'], j: ['#f0b429', '#fbe2a6', '#957b2c'], b: ['#55a9e0', '#bfdff4', '#3c7199'], v: ['#86b84f', '#cfe3b7', '#597a45'], c: ['#f4e4c3', '#fdf8ec', '#978f7f'] };
const MAP = ['rrjjj', 'rbbjv', 'cbbvv'], HOME = { '1,3': 0, '2,1': 3, '1,0': 4, '0,4': 2 }, SHUT = ['0,1', '0,2', '1,1', '2,2', '1,4', '2,3'];
$('facade').innerHTML = MAP.map((l, y) => [...l].map((k, x) => { const at = `${y},${x}`, [w, f, d] = W[k], h = HOME[at]; return `<span class="${h != null ? 'home' : SHUT.includes(at) ? 'shut' : ''}" style="--w:${w};--f:${f};--d:${d}"><i></i>${h != null ? cat(h) : ''}</span>`; }).join('')).join('');

let ask; const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; });
$('install').onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('install').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
if (!installed && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) $('ios-tip').hidden = false;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
