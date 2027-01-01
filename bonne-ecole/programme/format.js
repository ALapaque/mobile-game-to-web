// Le plan des chapitres, commun à toutes les matières.
// Une classe : ses sources, puis ses parties. Un chapitre s'écrit « id | titre | ce qu'on y apprend ».
// Ne jamais changer l'id d'un chapitre ou d'une leçon : la progression des élèves y est rangée.
export const CLASSES = ['6e', '5e', '4e', '3e', '2de', '1re', 'tle'];
export const NOM_CLASSE = { '6e': '6ème', '5e': '5ème', '4e': '4ème', '3e': '3ème', '2de': 'Seconde', '1re': 'Première', tle: 'Terminale' };
/** infos : { source, texte, note, revoir }. « revoir » est l'année de la rentrée où un nouveau programme remplace celui-ci. */
export const classe = (infos, parties) => ({ ...infos, parties: Object.entries(parties).map(([nom, l]) => ({ nom, chapitres: l.map(s => { const [id, titre, notions] = s.split(' | '); return { id, titre, notions }; }) })) });
