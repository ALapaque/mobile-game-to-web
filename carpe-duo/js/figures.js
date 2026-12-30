// Les figures, étage par étage. Chaque rangée est centrée : une rangée paire et une impaire se décalent d'une demi-tuile.
// « x » une tuile, « . » un vide, « / » rangée suivante. Un étage est centré en hauteur sur celui du dessous.
export const FIGURES = [
  ['Le galet', 'xx/xxxx/xxxx/xxxx/xx', 'xx/xx'],
  ['Le nénuphar', 'xxx/xxxxx/xxxxx/xxxxx/xxx', 'xxx/xxx/xxx', 'x/x'],
  ['La barque', 'xx/xxxx/xxxx/xxxx/xxxx/xxxx/xx', 'xx/xx/xx/xx/xx', 'xx'],
  ['Le sablier', 'xxxxxx/xxxxxx/xxxx/xx/xxxx/xxxxxx/xxxxxx', 'xxxx/-/-/-/xxxx'],
  ['Les pas japonais', 'xxx.xxx/xxx.xxx/xxxxx/xxxxx/xxx.xxx/xxx.xxx', 'x.....x/-/xxx/xxx/-/x.....x', 'xx'],
  ['La lanterne', 'xx/xxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx/xxxx/xx', 'xx/xxxx/xxxx/xx', 'xx/xx'],
  ['Le lotus', 'xx.xx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xx.xx', 'xxxxx/xxxxx', 'xxx/xxx'],
  ['La libellule', 'xxxxxxx/xxxxxxx/xxx/xxxxxxx/xxxxxxx/xxx/xxx', 'xxxxx/xxxxx/x/xxxxx/xxxxx/x/x', 'xxx/x/xxx/xxx/-'],
  ['Le pont', 'xx...xx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xx...xx', 'xxxxx/xxxxx/xxxxx/xxxxx', 'xxx/xxx', 'x/x'],
  ['La pagode', 'xx/xxxx/xxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx', 'xx/xx/xxxx/xxxx/xxxx', 'xx/xx/xx'],
  ['La tortue', 'xx/xxxxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx/xx', 'xxxx/xxxx/xxxx/xxxx/xxxx', 'xx/xx/xx', 'xx'],
  ['Le papillon', 'xxx.xxx/xxx.xxx/xxxxxxx/xxxxx/xxxxxxx/xxx.xxx/xxx.xxx', 'xx...xx/xx...xx/xxxxx/x/xxxxx/xx...xx/xx...xx', 'xxx/-/xxx'],
  ['Le bassin', 'xxxxxxx/xxxxxxx/xx...xx/xx...xx/xx...xx/xxxxxxx/xxxxxxx', 'xxxxxxx/x.....x/x.....x/x.....x/xxxxxxx', 'xxxxx/-/-/-/xxxxx'],
  ['La carpe', 'xxx/xxxxx/xxxxxxx/xxxxxxx/xxxxx/xxx/xxxxx/xx.xx', 'xxx/xxxxx/xxxxx/xxx/x/xx', 'xxx/xxx', 'x/x'],
  ['L’éventail', 'xxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxx/xxx/xxx/x', 'xxxxx/xxxxx/xxxxx/xxx/x/x', 'xxx/xxx/xxx/x', 'xx'],
  ['Les deux îles', 'xxxxxx/xxxxxx/xxxxxx/xxxxxx/-/xxxxxx/xxxxxx/xxxxxx', 'xxxx/xxxx/xxxx/-/-/xxxx/xxxx', 'xx/xx/-/-/-/xx'],
  ['La cascade', 'xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx', 'xx.x.xx/xx.x.xx/xx.x.xx/xx.x.xx/xx.x.xx', 'x..x..x/x..x..x/x..x..x', 'x..x..x/x.....x'],
  ['Le temple', 'xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xx...xx', 'xxxxx/xxxxx/xxxxx/xxxxx', 'xxxxx/xxxxx', 'xxx/xxx', 'xx'],
  ['La montagne', 'xxxxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx/xxxxxx', 'xxxxx/xxxxx/xxxxx/xxxxx/xxxxx/xxxxx', 'xxxx/xxxx/xxxx/xxxx', 'xxx/xxx', 'xx/xx'],
  ['Le dragon', 'xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx/xxxxxxx', 'xxxxx/xxxxx/xxxxx/xxxxx/xxxxx/xxxxx', 'xxx/xxx/xxx/xxx', 'xxx/xxx', 'x/x'],
];
// Une tuile occupe 2 × 2 demi-cases. Rend [x, y, étage].
export function build([, ...floors]) {
  const out = [], tall = floors[0].split('/').length;
  floors.forEach((f, z) => { const rows = f.split('/'); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') out.push([2 * i - r.length, 2 * j + tall - rows.length, z]); })); });
  const mx = Math.min(...out.map(t => t[0])); return out.map(([x, y, z]) => [x - mx, y, z]);
}
