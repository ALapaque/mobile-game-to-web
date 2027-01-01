import { dessin } from '../../../../js/schemas.js';
import { n, fleche } from '../../_outils.js';
export default {
  but: 'Utiliser la conservation du débit et la relation de Bernoulli.',
  tuto: [
    { t: 'Le débit volumique', texte: 'C’est le **volume** qui passe par seconde :\n\n$D_V = \\frac{V}{\\Delta t} = S \\times v$\n\n$D_V$ en **m³/s**, section $S$ en m², vitesse $v$ en m/s.',
      dit: 'Le débit, c’est le volume de fluide qui passe chaque seconde. Il est égal à la section du tuyau, multipliée par la vitesse du fluide. Un robinet ouvert débite environ douze litres par minute, soit zéro virgule deux litre par seconde.' },
    { t: 'Le débit se conserve', texte: 'Pour un fluide **incompressible** en régime **permanent** :\n\n$S_1 \\times v_1 = S_2 \\times v_2$\n\nSection plus **petite** : fluide plus **rapide**.',
      schema: dessin('0 0 320 130', '<path class="couleur" opacity=".25" d="M10 25H110L180 50H310V80H180L110 105H10z"/><path class="trait" d="M10 25H110L180 50H310M10 105H110L180 80H310"/>' + fleche(40, 65, 75, 65, { t: 'v₁', tx: 56, ty: 52 }) + fleche(205, 65, 290, 65, { t: 'v₂', tx: 245, ty: 38, i: 1 }), 'Le tuyau se resserre : la vitesse augmente'),
      dit: 'Pince le bout d’un tuyau d’arrosage : l’eau jaillit plus vite. Le même volume doit passer chaque seconde, mais dans une ouverture plus petite. La vitesse augmente donc. Section divisée par quatre : vitesse multipliée par quatre.' },
    { t: 'La relation de Bernoulli', texte: 'Le long d’une ligne de courant, pour un fluide **parfait** et incompressible, en régime permanent :\n\n$P + \\frac{1}{2}\\rho v^2 + \\rho g z = \\text{constante}$\n\nC’est une **conservation de l’énergie**, par unité de volume.',
      dit: 'La relation de Bernoulli dit que trois termes ont une somme constante. La pression, un terme lié à la vitesse, un demi de rho v au carré, et un terme lié à l’altitude, rho g z. C’est en fait la conservation de l’énergie, écrite pour un mètre cube de fluide.' },
    { t: 'L’effet Venturi', texte: 'À la **même altitude** : là où le fluide va **plus vite**, la pression est **plus faible**.\n\nApplications : aspiration dans une trompe à eau, vaporisateur, débitmètre.',
      dit: 'Conséquence surprenante : dans un rétrécissement, le fluide accélère, et sa pression diminue ! C’est l’effet Venturi. Souffle entre deux feuilles de papier : elles se rapprochent, au lieu de s’écarter. Essaie !' },
    { t: 'Un calcul', texte: 'Eau : $v_1 = 1,0$ m/s, puis $v_2 = 3,0$ m/s, même altitude.\n\n$P_1 - P_2 = \\frac{1}{2} \\rho (v_2^2 - v_1^2)$\n\n$0,5 \\times 1000 \\times (9,0 - 1,0) = 4000 \\text{ Pa}$',
      dit: 'Calculons la baisse de pression. Un demi, fois mille, fois neuf moins un : quatre mille pascals. La pression a bien diminué là où l’eau va plus vite. Si l’altitude change aussi, on garde le terme rho g z. À toi !' },
  ],
  retenir: ['Débit : $D_V = S \\times v$', 'Incompressible : $S_1 \\times v_1 = S_2 \\times v_2$', '$P + \\frac{1}{2}\\rho v^2 + \\rho g z = \\text{constante}$', '**Venturi** : plus vite, pression plus **faible**.'],
  exos: [
    h => { const S = h.un([0.01, 0.02, 0.5]), v = h.un([2, 3, 0.5]); return { type: 'saisie', q: `De l’eau circule à ${n(v)} m/s dans une section de ${n(S)} m². Calcule le débit.`, unite: 'm³/s', bon: n(S * v), aide: '$S \\times v$.', explique: `$${n(S)} \\times ${n(v)} = ${n(S * v)}$ m³/s.` }; },
    h => { const k = h.un([2, 3, 4, 5]), v = h.un([1, 2, 1.5]); return { type: 'saisie', q: `La section d’un tuyau est divisée par ${k}. L’eau allait à ${n(v)} m/s. Quelle est sa nouvelle vitesse ?`, unite: 'm/s', bon: n(k * v), aide: 'Le débit est conservé.', explique: `$${k} \\times ${n(v)} = ${n(k * v)}$ m/s.` }; },
    { type: 'trous', q: 'Dans un rétrécissement horizontal :', texte: 'la vitesse {augmente|diminue} et la pression {diminue|augmente}.', aide: 'Effet Venturi.', explique: 'Débit conservé : plus vite. Bernoulli : si v monte, P baisse.' },
    { type: 'choix', q: 'Le **diamètre** d’un tuyau est divisé par 2. La vitesse est multipliée par :', choix: ['4', '2', '8', '1'], bon: 0, aide: 'La section dépend du carré du diamètre.', explique: 'Section divisée par $2^2 = 4$, donc vitesse multipliée par 4.' },
    { type: 'saisie', q: 'Un seau de 12 L se remplit en 60 s. Quel est le débit en **L/s** ?', unite: 'L/s', bon: 0.2, aide: 'Volume sur durée.', explique: '$\\frac{12}{60} = 0,2$ L/s.' },
    h => { const a = h.un([1, 2]), b = h.un([3, 4, 5]); return { type: 'saisie', q: `Eau (1 000 kg/m³), même altitude : elle passe de ${a} à ${b} m/s. De combien la pression baisse-t-elle ?`, unite: 'Pa', bon: 500 * (b * b - a * a), aide: '$\\frac{1}{2}\\rho (v_2^2 - v_1^2)$.', explique: `$0,5 \\times 1000 \\times (${b}^2 - ${a}^2) = ${n(500 * (b * b - a * a))}$ Pa.` }; },
    { type: 'choix', q: 'Un réservoir ouvert se vide par un petit trou situé 5,0 m sous la surface ($g = 10$). La vitesse de sortie est :', choix: ['10 m/s', '5 m/s', '50 m/s', '100 m/s'], bon: 0, aide: 'Pressions égales, vitesse presque nulle en haut : $\\frac{1}{2}v^2 = g h$.', explique: '$\\sqrt{2 \\times 10 \\times 5,0} = 10$ m/s, comme une chute libre de 5 m.' },
    { type: 'choix', q: 'Par grand vent, le toit d’une maison peut être soulevé, car au-dessus :', choix: ['l’air va vite, la pression est plus faible', 'l’air va vite, la pression est plus forte', 'l’air est plus chaud', 'il n’y a pas d’air'], bon: 0, aide: 'Bernoulli.', explique: 'La pression à l’intérieur, où l’air est calme, devient plus grande que dehors.' },
  ],
};
