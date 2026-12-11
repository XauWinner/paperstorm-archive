// data-relics.js — 18 relics. Hooks are read by combat.js / state.js by id.
const r = (id, name, icon, text) => ({ id, name, icon, text });
export const RELICS = [
  r('brass-bookmark','Brass Bookmark','🔱','Start each combat with 6 Block.'),
  r('ink-reservoir','Ink Reservoir','⚱','Start each combat with 2 Ink.'),
  r('crane-charm','Crane Charm','🎐','Folding a card grants +2 Block.'),
  r('wide-margins','Wide Margins','↔','Draw 6 cards on turn 1 of each combat.'),
  r('red-thread','Red Thread','🧵','First attack each combat deals +6 damage.'),
  r('glue-pot','Glue Pot','🍯','Heal 4 HP after each combat.'),
  r('pocket-press','Pocket Press','🗜','Gain 1 extra Energy on turn 1.'),
  r('vellum-heart','Vellum Heart','💛','+12 Max HP. Heal 12 now.'),
  r('index-finger','Index Finger','☝','Card rewards offer 4 choices.'),
  r('storm-glass','Storm Glass','🌡','Enemies start combat with 1 Vulnerable.'),
  r('paper-thin','Paper-Thin Veil','🧕','Take 1 less damage from every hit.'),
  r('quill-case','Quill Case','🖊','Gain 1 Strength at combat start.'),
  r('gold-foil','Gold Foil','🌟','Gain 30% more Gold from combats.'),
  r('second-binding','Second Binding','📗','Rest sites heal 50% more.'),
  r('bookmark-ribbon','Ribbon of Return','🎗','Once per run, survive lethal damage at 1 HP.'),
  r('atlas-page','Atlas Page','🗺','Shop prices are 20% lower.'),
  r('ink-eater','Ink Eater','🦑','Ink-Poison deals +1 damage per tick.'),
  r('fold-master','Fold Master\u2019s Seal','🏅','Folding grants +1 extra Ink.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(x => [x.id, x]));
