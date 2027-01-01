import { fig, P, Q, T, arc, L } from '../../_outils.js';
const R = (x, y, a, [cx, cy]) => { const t = -a * Math.PI / 180, u = x - cx, v = y - cy; return [cx + u * Math.cos(t) - v * Math.sin(t), cy + u * Math.sin(t) + v * Math.cos(t)]; };
const O = [160, 150], F = [[225, 150], [285, 150], [285, 120], [245, 120]];
/** Une figure et son image par la rotation de centre O, d'angle a (sens inverse des aiguilles d'une montre). */
const rot = (a, alt, t = '') => fig(330, 290, [P(F), P(F.map(p => R(...p, a, O)), 'jaune'), L(...O, ...F[0], 'tirets'), L(...O, ...R(...F[0], a, O), 'tirets'), Q(...O, 'O', -12, 16), t ? arc(F[0], O, R(...F[0], a, O), t, 30) : ''], alt);
const roue = k => fig(260, 230, [...Array(k)].map((_, i) => P([[130, 115], R(130 + 95, 115, i * 360 / k, [130, 115]), R(130 + 78, 75, i * 360 / k, [130, 115])], ['teinte', 'jaune', 'rose'][k % 2 ? 0 : i % 2])).concat(Q(130, 115)), `Une rosace à ${k} branches identiques`);
export default {
  but: 'Faire tourner une figure autour d’un point.',
  tuto: [
    { t: 'Tourner autour d’un centre', texte: 'Une **rotation** fait tourner une figure autour d’un point fixe, le **centre**.\n\nComme une grande roue, ou les aiguilles d’une montre.', schema: rot(90, 'Une figure et son image après un quart de tour autour de O', '90°'),
      dit: 'Après le glissement, voici la rotation. La figure tourne autour d’un point qui ne bouge pas, le centre. Pense à la grande roue : toutes les nacelles tournent du même angle, autour du même axe.' },
    { t: 'Trois informations', texte: 'Pour décrire une rotation, il faut :\n\n- son **centre** ;\n- son **angle** ;\n- son **sens** : celui des aiguilles d’une montre, ou l’inverse.',
      dit: 'Trois choses à préciser. Le centre, l’angle, et le sens. Le sens des aiguilles d’une montre, ou le sens contraire. Sans le sens, on ne sait pas de quel côté partir !' },
    { t: 'Construire l’image d’un point', texte: 'Pour l’image M′ du point M par la rotation de centre O et d’angle 70° :\n\n1. on trace [OM] ;\n2. au rapporteur, on mesure **70°** dans le bon sens ;\n3. on reporte la **même distance** : OM′ = OM.',
      dit: 'Pour construire, il te faut un rapporteur et un compas. Trace le segment du centre au point. Mesure l’angle dans le bon sens. Puis reporte la même distance au compas, car le point reste toujours aussi loin du centre.' },
    { t: 'Cas particulier', texte: 'Une rotation de **180°**, c’est un demi-tour : la symétrie **centrale** !\n\nUne rotation de 360° ramène la figure à sa place.', schema: rot(180, 'Une figure et son image après un demi-tour autour de O'),
      dit: 'Un demi-tour, cent quatre-vingts degrés : tu connais déjà ! C’est la symétrie centrale de cinquième. Et pour trois cent soixante degrés, on a fait un tour complet, donc rien n’a changé.' },
    { t: 'Les rosaces', texte: 'En répétant un motif par rotation, on obtient une **rosace**.\n\nIci, 6 branches : angle de $\\frac{360}{6} = 60$°.\n\nLa rotation **conserve** les longueurs, les angles et les aires.', schema: roue(6),
      dit: 'Répète un motif en tournant, et tu obtiens une rosace, comme dans les vitraux des cathédrales. Avec six branches, l’angle est trois cent soixante divisé par six : soixante degrés. Et rien ne se déforme.' },
  ],
  retenir: ['Rotation : un **centre**, un **angle**, un **sens**.', 'Le point et son image sont à la **même distance** du centre.', 'Longueurs, angles et aires sont **conservés**. 180° : symétrie centrale.'],
  exos: [
    { type: 'choix', q: 'De quel angle a-t-on tourné pour passer du bleu au jaune, dans le sens **inverse** des aiguilles d’une montre ?', schema: rot(90, 'Une figure et son image'), choix: ['90°', '180°', '45°', '270°'], bon: 0, aide: 'Regarde les deux pointillés.', explique: 'Les deux pointillés sont perpendiculaires : un quart de tour.' },
    { type: 'paires', q: 'Relie chaque mouvement à sa transformation.', paires: [['Un toboggan droit', 'translation'], ['Une porte qui s’ouvre', 'rotation'], ['Un reflet dans l’eau', 'symétrie axiale'], ['Un zoom', 'agrandissement']], aide: 'Glisser, tourner, retourner ou agrandir ?', explique: 'La porte tourne autour de ses gonds.' },
    h => { const k = h.un([5, 6, 8, 9, 10, 12]); return { type: 'saisie', q: `Une rosace a ${k} branches identiques. Quel est le plus petit angle de rotation qui la laisse inchangée ?`, unite: '°', bon: 360 / k, aide: 'Partage un tour complet.', explique: `360 ÷ ${k} = ${360 / k}°.` }; },
    { type: 'choix', q: 'M′ est l’image de M par une rotation de centre O. Qu’est-ce qui est **toujours** vrai ?', choix: ['OM = OM′', 'O est le milieu de [MM′]', '(MM′) passe par O', 'MM′ = OM'], bon: 0, aide: 'Un point reste sur un cercle de centre O.', explique: 'O n’est le milieu que pour un demi-tour.' },
    h => { const u = h.entier(1, 11); return { type: 'saisie', q: `De quel angle tourne la grande aiguille d’une montre en ${u * 5} minutes ?`, unite: '°', bon: u * 30, aide: 'Un tour complet en 60 minutes.', explique: `360 ÷ 60 = 6° par minute, donc ${u * 5} × 6 = ${u * 30}°.` }; },
    { type: 'choix', q: 'Tourner de 90° dans le sens des aiguilles d’une montre revient à tourner, dans **l’autre** sens, de…', choix: ['270°', '90°', '180°', '360°'], bon: 0, aide: 'Les deux chemins font ensemble un tour complet.', explique: '360 − 90 = 270°.' },
    { type: 'saisie', q: 'Un triangle d’aire 15 cm² tourne de 40° autour d’un de ses sommets. Quelle est l’aire de son image ?', unite: 'cm²', bon: 15, aide: 'Une rotation déforme-t-elle la figure ?', explique: 'Les aires sont conservées.' },
    { type: 'choix', q: 'ABCD est un carré de centre O. Par la rotation de centre O et d’angle 90° qui transforme A en B, quelle est l’image de **D** ?', choix: ['A', 'B', 'C', 'D'], bon: 0, aide: 'Chaque sommet avance d’un cran : A va en B.', explique: 'A va en B, B en C, C en D, et D en A.' },
  ],
};
