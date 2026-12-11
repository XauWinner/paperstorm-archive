// data-enemies.js — 20 foes: 14 regulars across 3 acts, 3 elites, 3 bosses.
// moves cycle in order; intent is always shown before the enemy acts.
// move kinds: atk (dmg x hits), block, buff (strength), debuff (weak/vuln/frail)
const e = (id, name, act, kind, hp, art, hue, moves) =>
  ({ id, name, act, kind, hp, art, hue, moves });
const atk = (d, h = 1) => ({ k: 'atk', d, h });
export const ENEMIES = [
  // Act I — The Drowned Reading Room
  e('moth-librarian','Moth Librarian',1,'normal',34,'moth',265,[atk(7),{k:'debuff',w:1},atk(9)]),
  e('bookmark-crab','Bookmark Crab',1,'normal',40,'crab',18,[atk(6,2),{k:'block',b:10},atk(11)]),
  e('ink-sprite','Ink Sprite',1,'normal',26,'sprite',210,[atk(5),atk(5),{k:'buff',s:2}]),
  e('shelf-golem','Shelf Golem',1,'normal',52,'golem',32,[atk(12),{k:'block',b:14},atk(8,2)]),
  e('paper-wasp','Paper Wasp',1,'normal',28,'wasp',48,[atk(4,3),atk(8),{k:'debuff',v:1}]),
  e('catalog-owl','Catalog Owl',1,'elite',70,'owl',280,[atk(11),{k:'debuff',w:2,v:1},atk(7,2),{k:'buff',s:2}]),
  // Act II — The Glasshouse Stacks
  e('vine-serpent','Vine Serpent',2,'normal',50,'serpent',130,[atk(10),atk(6,2),{k:'debuff',v:2}]),
  e('glass-mantis','Glass Mantis',2,'normal',42,'mantis',160,[atk(13),atk(5,3),{k:'block',b:12}]),
  e('seed-knight','Seed Knight',2,'normal',60,'knight',95,[{k:'block',b:16},atk(14),atk(9,2)]),
  e('spore-mask','Spore Mask',2,'normal',46,'mask',300,[{k:'debuff',w:2},atk(12),atk(12)]),
  e('fern-spider','Fern Spider',2,'normal',44,'spider',110,[atk(6,3),{k:'debuff',fr:2},atk(15)]),
  e('greenhouse-warden','Greenhouse Warden',2,'elite',104,'warden',145,[atk(16),{k:'block',b:20},atk(9,3),{k:'buff',s:3}]),
  // Act III — The Storm Roof
  e('gale-harpy','Gale Harpy',3,'normal',60,'harpy',200,[atk(8,3),atk(18),{k:'debuff',w:2}]),
  e('roof-gargoyle','Roof Gargoyle',3,'normal',78,'gargoyle',230,[{k:'block',b:22},atk(20),atk(12,2)]),
  e('lightning-eel','Lightning Eel',3,'normal',56,'eel',55,[atk(15),atk(15),{k:'buff',s:3}]),
  e('censor-knight','Censor Knight',3,'normal',72,'censor',350,[atk(17),{k:'debuff',v:2,fr:1},atk(10,3)]),
  e('tempest-choir','Tempest Choir',3,'elite',132,'choir',190,[atk(11,3),{k:'debuff',w:2,v:2},atk(24),{k:'buff',s:3}]),
  // Bosses (two phases: at half HP they enrage — +3 Strength, attacks +4)
  e('drowned-archivist','The Drowned Archivist',1,'boss',132,'archivist',215,
    [atk(13),{k:'debuff',w:2},atk(8,2),{k:'block',b:18}]),
  e('glasshouse-matriarch','The Glasshouse Matriarch',2,'boss',178,'warden',150,
    [atk(15),{k:'block',b:22},atk(8,3),{k:'debuff',fr:2,w:1}]),
  e('storm-author','The Storm Author',3,'boss',212,'author',275,
    [atk(18),atk(9,3),{k:'debuff',v:2,w:1},atk(26)]),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(x => [x.id, x]));
export const ACTS = [
  { n: 1, name: 'The Drowned Reading Room', sky: ['#16283f', '#274b6d'], floor: '#1d3550', accent: '#7fd4ff' },
  { n: 2, name: 'The Glasshouse Stacks', sky: ['#123524', '#1f5c3a'], floor: '#17402a', accent: '#9fe870' },
  { n: 3, name: 'The Storm Roof', sky: ['#2a1a3e', '#4a2a6d'], floor: '#33204d', accent: '#ffb3e2' },
];
