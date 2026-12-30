// Les chats, dessinés en SVG. Une robe par maison.
const COATS = [
  { fur: '#e8893a', dark: '#b95a17', light: '#ffe3bd', eye: '#7fc14a', mark: 'tabby' },
  { fur: '#7d8796', dark: '#525b6b', light: '#c9d0da', eye: '#f2b632', mark: 'plain' },
  { fur: '#f6efe4', dark: '#6b4a3a', light: '#ffffff', eye: '#4aa3df', mark: 'siam' },
  { fur: '#2b2a35', dark: '#17161f', light: '#4a4858', eye: '#f5cf3b', mark: 'plain' },
  { fur: '#fbf6ec', dark: '#d9772b', light: '#ffffff', eye: '#6fb04a', mark: 'calico' },
  { fur: '#9a7350', dark: '#5f4129', light: '#e6cfb2', eye: '#d8b13a', mark: 'tabby' },
  { fur: '#f3cf9b', dark: '#dba35c', light: '#fff3df', eye: '#5f9fd0', mark: 'tabby' },
  { fur: '#b9bfc9', dark: '#6d7686', light: '#f2f4f7', eye: '#7fc14a', mark: 'tabby' },
  { fur: '#ffffff', dark: '#cfd4de', light: '#ffffff', eye: '#4aa3df', mark: 'plain' },
];
const HEAD = 'M7 36C6 25 7 13 8.200 7 8.800 4.300 11.400 4 13.200 5.800L24 15.500C29 13.800 35 13.800 40 15.500L50.800 5.800C52.600 4 55.200 4.300 55.800 7 57 13 58 25 57 36 56 49 45 55 32 55S8 49 7 36Z';
const MARKS = {
  plain: () => '',
  tabby: c => `<g fill="none" stroke="${c.dark}" stroke-width="3.600" stroke-linecap="round"><path d="M32 16v8M25 17.500l1.500 5.500M39 17.500l-1.500 5.500M8.500 35l5 1M9.500 42l5-.8M55.500 35l-5 1M54.500 42l-5-.8"/></g>`,
  siam: c => `<path d="M32 27C22 27 17 34 17 42 18 51 25 55 32 55S46 51 47 42C47 34 42 27 32 27Z" fill="${c.dark}"/><path d="M8.200 7C7.500 10.500 7 15 6.800 20L18 10.200 13.200 5.800C11.400 4 8.800 4.300 8.200 7ZM55.800 7C56.500 10.500 57 15 57.200 20L46 10.200 50.800 5.800C52.600 4 55.200 4.300 55.800 7Z" fill="${c.dark}"/>`,
  calico: c => `<path d="M7 36C6 25 7 13 8.200 7 8.800 4.300 11.400 4 13.200 5.800L24 15.500 29 14.500C31 24 27 30 19 31 14 32 10 34 7 36Z" fill="${c.dark}"/><path d="M57 33C57.500 23 56.800 12 55.800 7 55.200 4.300 52.600 4 50.800 5.800L41 14.800C42 21 49 28 57 33Z" fill="#3a3340"/>`,
};
export function cat(k, cls = '') {
  const c = COATS[k % COATS.length], siam = c.mark === 'siam', line = c.fur === '#2b2a35' ? '#8f8ca3' : siam ? '#e9d8c8' : '#3a2a2a';
  return `<svg class="cat ${cls}" viewBox="0 0 64 64" aria-hidden="true"><path d="${HEAD}" fill="${c.fur}"/>${MARKS[c.mark](c)}
<path d="M12.500 11.500L13 23 20.500 17.800ZM51.500 11.500L51 23 43.500 17.800Z" fill="#f0a0a0" opacity="${siam ? .5 : .85}"/>
${siam ? '' : `<ellipse cx="32" cy="46" rx="11" ry="7.500" fill="${c.light}"/>`}
<g class="eyes"><path d="M13.500 35C16 28.500 25 28 27.500 36 24 41 16 41 13.500 35ZM50.500 35C48 28.500 39 28 36.500 36 40 41 48 41 50.500 35Z" fill="${c.eye}"/><ellipse cx="21" cy="34.800" rx="2.900" ry="4.700" fill="#15121c"/><ellipse cx="43" cy="34.800" rx="2.900" ry="4.700" fill="#15121c"/><circle cx="22.300" cy="32.800" r="1.300" fill="#fff"/><circle cx="44.300" cy="32.800" r="1.300" fill="#fff"/></g>
<path d="M28.800 41.500H35.200L32 45Z" fill="#e57f86"/><path d="M32 45v1.500M32 46.500C31 49.500 27.500 49.500 26.500 47.500M32 46.500C33 49.500 36.500 49.500 37.500 47.500" fill="none" stroke="${line}" stroke-width="1.700" stroke-linecap="round"/>
<path d="M14 62V57.500C14 52.500 25 52.500 25 57.500V62ZM39 62V57.500C39 52.500 50 52.500 50 57.500V62Z" fill="${siam ? c.dark : c.mark === 'plain' && c.fur !== '#ffffff' ? c.fur : c.light}" stroke="${c.dark}" stroke-width="1.200"/></svg>`;
}
