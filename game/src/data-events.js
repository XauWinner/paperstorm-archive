// data-events.js — 10 shrine events. Choice fx reuse the run-state verbs:
// heal, hurt, gold, maxhp, relic, card (random rare), upgrade, remove.
const ev = (id, title, icon, text, choices) => ({ id, title, icon, text, choices });
const ch = (label, fx) => ({ label, fx });
export const EVENTS = [
  ev('fountain','Fountain of Footnotes','⛲','Clear water runs over carved citations. Drink, or bottle it?',
    [ch('Drink deep — heal 18 HP', { heal: 18 }), ch('Bottle it — gain 60 Gold', { gold: 60 })]),
  ev('wandering-editor','The Wandering Editor','✂','\u201cI can cut one card from your deck. For a price.\u201d',
    [ch('Pay 50 Gold — remove a card', { gold: -50, remove: 1 }), ch('Decline politely', {})]),
  ev('crane-nest','Crane Nest','🪺','A thousand paper cranes rustle. One glows faintly.',
    [ch('Take the glowing crane — gain a relic', { relic: 1 }), ch('Rest beneath them — heal 12 HP', { heal: 12 })]),
  ev('ink-well','Bottomless Inkwell','🕳','The ink reflects a version of you that never folds.',
    [ch('Dip your hand — lose 8 HP, gain a rare card', { hurt: 8, card: 'rare' }), ch('Walk away', {})]),
  ev('bookbinder','Old Bookbinder','🧓','\u201cYour deck\u2019s spine is cracked, child. Let me mend it.\u201d',
    [ch('Mend it — upgrade a random card', { upgrade: 1 }), ch('Ask for stories — gain 40 Gold', { gold: 40 })]),
  ev('storm-shrine','Storm Shrine','🌩','Lightning writes and erases a single sentence, forever.',
    [ch('Read it — +6 Max HP, lose 6 HP', { maxhp: 6, hurt: 6 }), ch('Offer 40 Gold — gain a relic', { gold: -40, relic: 1 })]),
  ev('lost-margin','The Lost Margin','📐','A margin wide enough to live in. Something glitters.',
    [ch('Search — gain 75 Gold', { gold: 75 }), ch('Nap — heal 15 HP', { heal: 15 })]),
  ev('paper-market','Paper Market','🏮','Traders fold currency into birds and let them fly home.',
    [ch('Trade 30 Gold — upgrade a random card', { gold: -30, upgrade: 1 }), ch('Sell a story — gain 55 Gold', { gold: 55 })]),
  ev('silent-choir','Silent Choir','🎼','They mouth a song that makes your deck feel lighter.',
    [ch('Listen — remove a card', { remove: 1 }), ch('Hum along — heal 10 HP, +4 Max HP', { heal: 10, maxhp: 4 })]),
  ev('author-desk','The Author\u2019s Desk','🪑','An unfinished page. The pen is still warm.',
    [ch('Finish the sentence — gain a rare card, lose 10 HP', { card: 'rare', hurt: 10 }), ch('Steal the pen — gain 90 Gold', { gold: 90 })]),
];
export const STATUSES = {
  vulnerable: { icon: '💔', label: 'Vulnerable', desc: 'Takes 50% more attack damage' },
  weak: { icon: '🪶', label: 'Weak', desc: 'Attacks deal 25% less damage' },
  poison: { icon: '🖋', label: 'Ink-Poison', desc: 'Loses HP each turn, then fades by 1' },
  strength: { icon: '💪', label: 'Strength', desc: 'Attacks deal +N damage' },
  frail: { icon: '🥀', label: 'Frail', desc: 'Block gained is 25% less' },
  regen: { icon: '🌿', label: 'Regen', desc: 'Heals N HP each turn' },
  thorns: { icon: '🌵', label: 'Thorns', desc: 'Attackers take N damage' },
  artifact: { icon: '🔷', label: 'Artifact', desc: 'Negates the next debuff' },
};
