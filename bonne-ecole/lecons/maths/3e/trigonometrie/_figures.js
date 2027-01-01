import { fig, P, T, droit, arc } from '../../_outils.js';
/** Un triangle ABC rectangle en A, l'angle marqué en C. */
export const tr = (ang = '', adj = '', hyp = '', opp = '') => fig(310, 190, [P([[65, 150], [65, 40], [265, 150]]), droit([65, 40], [65, 150], [265, 150]), arc([65, 150], [265, 150], [65, 40], '', 46), ang ? T(197, 142, ang, 'rouge') : '', T(50, 164, 'A'), T(58, 33, 'B'), T(281, 164, 'C'), T(165, 174, adj, 'bleu'), T(175, 84, hyp, 'rouge', 'start'), T(56, 100, opp, 'bleu', 'end')], 'Un triangle ABC rectangle en A, l’angle en C marqué');
