// data-cards.js — the 48-card catalogue. Every card can be played for its
// printed effect OR folded into a paper crane (Block + Ink) — the game's hook.
// fx keys: d damage, h hits, b block, dr draw, e energy, v vulnerable,
// w weak, p ink-poison, s strength, heal, aoe, ex exhaust, th thorns,
// rg regen, gold, self damage taken. `up` is the upgraded fx override.
const c = (id, name, cost, rarity, type, icon, text, fx, up) =>
  ({ id, name, cost, rarity, type, icon, text, fx, up });

export const CARDS = [
  c('paper-cut','Paper Cut',1,'starter','attack','✂','Deal 6 damage.',{d:6},{d:9}),
  c('fold-guard','Fold Guard',1,'starter','skill','🛡','Gain 5 Block.',{b:5},{b:8}),
  c('crane-dart','Crane Dart',0,'starter','attack','🕊','Deal 3 damage. Draw 1.',{d:3,dr:1},{d:5,dr:1}),
  c('inkwell','Inkwell',1,'starter','skill','🖋','Gain 1 Ink. Draw 1.',{ink:1,dr:1},{ink:2,dr:1}),
  // ---- commons (18) ----
  c('letter-opener','Letter Opener',1,'common','attack','🗡','Deal 8 damage.',{d:8},{d:11}),
  c('margin-note','Margin Note',0,'common','skill','✎','Draw 2 cards. Exhaust.',{dr:2,ex:1},{dr:3,ex:1}),
  c('heavy-tome','Heavy Tome',2,'common','attack','📕','Deal 14 damage.',{d:14},{d:18}),
  c('bookmark','Bookmark',1,'common','skill','🔖','Gain 7 Block.',{b:7},{b:10}),
  c('splash-ink','Splash Ink',1,'common','attack','💧','Apply 3 Ink-Poison.',{p:3},{p:5}),
  c('dog-ear','Dog-Ear',1,'common','skill','📄','Gain 4 Block. Draw 1.',{b:4,dr:1},{b:6,dr:1}),
  c('double-space','Double Space',1,'common','attack','␣','Deal 4 damage twice.',{d:4,h:2},{d:6,h:2}),
  c('red-pen','Red Pen',1,'common','attack','🖍','Deal 5 damage. Apply 1 Vulnerable.',{d:5,v:1},{d:7,v:2}),
  c('quiet-stacks','Quiet Stacks',1,'common','skill','🤫','Apply 2 Weak to ALL enemies.',{w:2,aoe:1},{w:3,aoe:1}),
  c('paper-shield','Paper Shield',2,'common','skill','🧱','Gain 13 Block.',{b:13},{b:17}),
  c('gust-page','Gust Page',1,'common','attack','🌬','Deal 5 damage to ALL enemies.',{d:5,aoe:1},{d:8,aoe:1}),
  c('second-draft','Second Draft',1,'common','skill','↩','Draw 2. Gain 1 Energy.',{dr:2,e:1,ex:1},{dr:3,e:1,ex:1}),
  c('staple','Staple',0,'common','attack','📌','Deal 4 damage. Exhaust.',{d:4,ex:1},{d:7,ex:1}),
  c('footnote','Footnote',1,'common','skill','†','Gain 3 Block. Apply 2 Ink-Poison.',{b:3,p:2},{b:5,p:3}),
  c('index-card','Index Card',1,'common','attack','🗂','Deal 6 damage. Draw 1.',{d:6,dr:1},{d:9,dr:1}),
  c('laminate','Laminate',1,'common','skill','✨','Gain 6 Block. Gain 2 Thorns.',{b:6,th:2},{b:8,th:3}),
  c('paper-plane','Paper Plane',1,'common','attack','✈','Deal 7 damage. Gain 1 Ink.',{d:7,ink:1},{d:10,ink:1}),
  c('chapter-break','Chapter Break',2,'common','skill','❦','Heal 6 HP. Exhaust.',{heal:6,ex:1},{heal:10,ex:1}),
  // ---- uncommons (16) ----
  c('origami-wolf','Origami Wolf',2,'uncommon','attack','🐺','Deal 9 damage twice.',{d:9,h:2},{d:12,h:2}),
  c('storm-front','Storm Front',2,'uncommon','attack','⛈','Deal 10 damage to ALL. Apply 1 Vulnerable to ALL.',{d:10,aoe:1,v:1},{d:14,aoe:1,v:2}),
  c('ink-flood','Ink Flood',2,'uncommon','skill','🌊','Apply 5 Ink-Poison to ALL enemies.',{p:5,aoe:1},{p:7,aoe:1}),
  c('folded-fortress','Folded Fortress',2,'uncommon','skill','🏰','Gain 11 Block. Gain 3 Thorns.',{b:11,th:3},{b:15,th:4}),
  c('quill-storm','Quill Storm',1,'uncommon','attack','🪶','Deal 3 damage 3 times.',{d:3,h:3},{d:4,h:3}),
  c('marginalia','Marginalia',1,'uncommon','power','✒','Gain 2 Strength.',{s:2,ex:1},{s:3,ex:1}),
  c('glass-ink','Glass Ink',1,'uncommon','skill','🔮','Gain 2 Ink. Gain 4 Block.',{ink:2,b:4},{ink:3,b:6}),
  c('riposte','Riposte',1,'uncommon','attack','🤺','Deal damage equal to your Block (min 6).',{d:'block'},{d:'block+4'}),
  c('tornado-binding','Tornado Binding',3,'uncommon','attack','🌪','Deal 22 damage.',{d:22},{d:30}),
  c('silent-reading','Silent Reading',1,'uncommon','skill','📖','Gain 8 Block. Apply 2 Weak.',{b:8,w:2},{b:11,w:3}),
  c('crane-flock','Crane Flock',2,'uncommon','attack','🦢','Deal 6 damage to ALL. Draw 1.',{d:6,aoe:1,dr:1},{d:9,aoe:1,dr:1}),
  c('redaction','Redaction',1,'uncommon','skill','⬛','Apply 3 Vulnerable. Exhaust.',{v:3,ex:1},{v:4,ex:1}),
  c('gold-leaf','Gold Leaf',1,'uncommon','skill','🥇','Gain 25 Gold. Draw 1. Exhaust.',{gold:25,dr:1,ex:1},{gold:40,dr:1,ex:1}),
  c('paper-armor','Paper Armor',2,'uncommon','power','🥋','Gain 4 Regen.',{rg:4,ex:1},{rg:6,ex:1}),
  c('cross-reference','Cross-Reference',0,'uncommon','skill','🔗','Draw 1. Gain 1 Energy. Exhaust.',{dr:1,e:1,ex:1},{dr:2,e:1,ex:1}),
  c('serrated-edge','Serrated Edge',1,'uncommon','attack','🪚','Deal 6 damage. Apply 3 Ink-Poison.',{d:6,p:3},{d:8,p:5}),
  // ---- rares (10) ----
  c('thousand-cranes','Thousand Cranes',3,'rare','attack','🎐','Deal 8 damage to ALL 3 times.',{d:8,h:3,aoe:1},{d:11,h:3,aoe:1}),
  c('living-library','Living Library',2,'rare','power','🏛','Gain 3 Strength. Draw 2.',{s:3,dr:2,ex:1},{s:4,dr:2,ex:1}),
  c('final-edition','Final Edition',3,'rare','attack','📚','Deal 34 damage. Exhaust.',{d:34,ex:1},{d:46,ex:1}),
  c('blank-page','Blank Page',0,'rare','skill','⬜','Gain 2 Energy. Draw 2. Exhaust.',{e:2,dr:2,ex:1},{e:3,dr:2,ex:1}),
  c('storm-archive','Storm Archive',2,'rare','skill','🗄','Gain 14 Block. Gain 3 Ink.',{b:14,ink:3},{b:19,ink:3}),
  c('ink-dragon','Ink Dragon',3,'rare','attack','🐉','Deal 16 damage. Apply 6 Ink-Poison.',{d:16,p:6},{d:22,p:8}),
  c('perfect-fold','Perfect Fold',1,'rare','skill','💠','Double your Block.',{b:'double'},{b:'double',dr:1}),
  c('authors-hand','Author\u2019s Hand',2,'rare','attack','✍','Deal 12 damage. Heal 8 HP.',{d:12,heal:8},{d:17,heal:11}),
  c('cyclone-index','Cyclone Index',2,'rare','attack','🌀','Deal 5 damage 4 times to random enemies.',{d:5,h:4,rand:1},{d:7,h:4,rand:1}),
  c('unwritten','The Unwritten',1,'rare','power','🌌','Gain 2 Strength, 3 Regen, 3 Thorns.',{s:2,rg:3,th:3,ex:1},{s:3,rg:4,th:4,ex:1}),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(x => [x.id, x]));
export const STARTER_DECK = ['paper-cut','paper-cut','paper-cut','paper-cut',
  'fold-guard','fold-guard','fold-guard','fold-guard','crane-dart','inkwell'];
export function cardFx(card) { return card.upgraded && card.up ? card.up : card.fx; }
export function cardName(card) { return card.name + (card.upgraded ? '+' : ''); }
