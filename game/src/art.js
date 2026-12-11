// art.js — procedural SVG silhouettes: every foe kind gets its own shape,
// wings/horns/claws/crowns, glowing eyes. No image files, fully offline.
const FEATURES = {
  moth: 'wings', crab: 'claws', sprite: 'orb', golem: 'blocky', wasp: 'wings',
  owl: 'wings', serpent: 'coil', mantis: 'mantis', knight: 'helm', mask: 'mask',
  spider: 'legs', warden: 'antlers', harpy: 'wings', gargoyle: 'horns',
  eel: 'coil', censor: 'helm', choir: 'halo', archivist: 'hood', author: 'author',
};
export function enemyArt(enemy, size = 190) {
  const h = enemy.hue, kind = FEATURES[enemy.art] || 'orb';
  const body = `hsl(${h} 45% 26%)`, dark = `hsl(${h} 55% 15%)`,
        lite = `hsl(${h} 80% 62%)`, glow = `hsl(${(h + 40) % 360} 95% 70%)`;
  const boss = enemy.kind === 'boss', elite = enemy.kind === 'elite';
  const s = boss ? 1.18 : elite ? 1.08 : 1;
  let extra = '';
  if (kind === 'wings') extra = `<ellipse cx="38" cy="78" rx="42" ry="20" fill="${lite}" opacity=".55" transform="rotate(-28 38 78)"/><ellipse cx="162" cy="78" rx="42" ry="20" fill="${lite}" opacity=".55" transform="rotate(28 162 78)"/><ellipse cx="48" cy="118" rx="34" ry="15" fill="${lite}" opacity=".35" transform="rotate(24 48 118)"/><ellipse cx="152" cy="118" rx="34" ry="15" fill="${lite}" opacity=".35" transform="rotate(-24 152 118)"/>`;
  if (kind === 'claws') extra = `<circle cx="30" cy="128" r="24" fill="${dark}"/><circle cx="170" cy="128" r="24" fill="${dark}"/><path d="M30 104 L14 82 L44 92 Z" fill="${lite}"/><path d="M170 104 L186 82 L156 92 Z" fill="${lite}"/>`;
  if (kind === 'legs') extra = [0,1,2].map(i =>
    `<path d="M62 ${108+i*18} L14 ${92+i*34}" stroke="${dark}" stroke-width="9" stroke-linecap="round"/><path d="M138 ${108+i*18} L186 ${92+i*34}" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`).join('');
  if (kind === 'coil') extra = `<path d="M28 168 Q100 128 172 168 Q100 196 28 168Z" fill="${dark}"/><path d="M44 150 Q100 116 156 150" stroke="${lite}" stroke-width="7" fill="none" opacity=".7"/>`;
  if (kind === 'horns' || kind === 'antlers') extra = `<path d="M64 44 Q40 6 18 14 Q42 30 52 58Z" fill="${lite}"/><path d="M136 44 Q160 6 182 14 Q158 30 148 58Z" fill="${lite}"/>`;
  if (kind === 'crown') extra = `<path d="M62 40 L74 10 L92 32 L100 6 L108 32 L126 10 L138 40Z" fill="#ffd34d" stroke="#b8860b" stroke-width="3"/>`;
  if (kind === 'halo') extra = `<ellipse cx="100" cy="22" rx="44" ry="11" fill="none" stroke="#ffe98a" stroke-width="7"/>`;
  if (kind === 'helm') extra = `<path d="M58 62 Q100 8 142 62 L142 76 L58 76Z" fill="${lite}"/><rect x="96" y="18" width="8" height="44" fill="${dark}"/>`;
  if (kind === 'hood') extra = `<path d="M100 8 Q158 40 150 108 L50 108 Q42 40 100 8Z" fill="${dark}" opacity=".85"/>`;
  if (kind === 'mantis') extra = `<path d="M58 110 L16 66 L30 118 L52 132Z" fill="${lite}"/><path d="M142 110 L184 66 L170 118 L148 132Z" fill="${lite}"/><path d="M84 36 Q70 8 52 4 M116 36 Q130 8 148 4" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (kind === 'author') extra = `<path d="M62 40 L74 10 L92 32 L100 6 L108 32 L126 10 L138 40Z" fill="#ffd34d" stroke="#b8860b" stroke-width="3"/><path d="M128 128 L186 58 L168 132 L192 116 L142 158Z" fill="#f4ead2" stroke="#8a6d3b" stroke-width="3"/><rect x="34" y="128" width="52" height="38" rx="5" fill="#7b2d26" stroke="#f4ead2" stroke-width="3"/><path d="M60 128 L60 166" stroke="#f4ead2" stroke-width="3"/>`;
  if (kind === 'mask') extra = `<ellipse cx="100" cy="96" rx="52" ry="66" fill="${lite}" opacity=".28"/><path d="M52 60 Q100 34 148 60" stroke="${glow}" stroke-width="6" fill="none"/>`;
  const bodyPath = kind === 'blocky'
    ? 'M52 176 L52 70 Q52 40 84 38 L116 38 Q148 40 148 70 L148 176Z'
    : kind === 'mask'
    ? 'M100 22 Q152 30 148 96 Q144 158 100 180 Q56 158 52 96 Q48 30 100 22Z'
    : 'M100 30 Q150 44 152 104 Q154 164 100 178 Q46 164 48 104 Q50 44 100 30Z';
  const teeth = boss || elite
    ? '<path d="M76 128 L84 144 L92 128 L100 144 L108 128 L116 144 L124 128" fill="#fff" opacity=".9"/>' : '';
  return `<svg viewBox="0 0 200 200" width="${size*s}" height="${size*s}" class="foe-art" aria-label="${enemy.name}">
    <ellipse cx="100" cy="184" rx="62" ry="11" fill="#000" opacity=".4"/>
    ${extra}
    <path d="${bodyPath}" fill="${body}" stroke="${dark}" stroke-width="5"/>
    <path d="M62 150 Q100 128 138 150 L138 172 Q100 188 62 172Z" fill="${dark}" opacity=".55"/>
    <circle cx="78" cy="92" r="11" fill="${glow}"/><circle cx="122" cy="92" r="11" fill="${glow}"/>
    <circle cx="78" cy="92" r="4.5" fill="#10131f"/><circle cx="122" cy="92" r="4.5" fill="#10131f"/>
    <circle cx="66" cy="126" r="7" fill="${lite}" opacity=".35"/><circle cx="134" cy="118" r="9" fill="${lite}" opacity=".3"/><circle cx="100" cy="146" r="6" fill="${lite}" opacity=".35"/>
    ${teeth || `<path d="M84 124 Q100 134 116 124" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`}
    <path d="M70 62 Q100 48 130 62" stroke="${lite}" stroke-width="5" fill="none" opacity=".8"/>
  </svg>`;
}
export function heroArt(size = 150) {
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" class="hero-art" aria-label="The Paper Archivist">
    <ellipse cx="100" cy="184" rx="54" ry="10" fill="#000" opacity=".4"/>
    <path d="M100 26 Q146 44 142 110 L150 178 L50 178 L58 110 Q54 44 100 26Z" fill="#f4ead2" stroke="#8a6d3b" stroke-width="5"/>
    <path d="M100 26 L100 178" stroke="#c9b183" stroke-width="4"/>
    <circle cx="82" cy="84" r="7" fill="#243b53"/><circle cx="118" cy="84" r="7" fill="#243b53"/>
    <path d="M84 112 Q100 122 116 112" stroke="#8a6d3b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M138 96 L178 62 L160 104 L184 92 L146 128Z" fill="#fff" stroke="#8a6d3b" stroke-width="3"/>
    <path d="M52 60 Q100 30 148 60 L140 38 Q100 14 60 38Z" fill="#c0392b"/>
  </svg>`;
}
export const RARITY_COLORS = { starter: '#9aa5b1', common: '#d8dee9', uncommon: '#4fc3f7', rare: '#ffd34d' };
