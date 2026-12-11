// shots.js — frozen deterministic scenes for screenshots (?shot=cover|map|
// reward|boss). Real game state, arranged at its most legible moment.
import { G, gainRelic } from './state.js';
import { CARDS } from './data-cards.js';
import { RELICS } from './data-relics.js';
import { ENEMIES, ENEMY_BY_ID } from './data-enemies.js';
import { generateActMap } from './map.js';
import { startCombat, draftCardReward } from './combat.js';

function richRun(act, hp, gold) {
  G.act = act; G.hp = hp; G.maxHp = 84; G.gold = gold; G.floor = (act - 1) * 8 + 5;
  G.deck = ['paper-cut','fold-guard','crane-dart','inkwell','origami-wolf','storm-front',
    'quill-storm','folded-fortress','ink-flood','red-pen','margin-note','thousand-cranes']
    .map((id, i) => ({ id, upgraded: i % 4 === 0 }));
  ['ink-reservoir','crane-charm','storm-glass','quill-case'].forEach(gainRelic);
  G.map = generateActMap(act);
  G.nodeId = G.map.rows[4][1].id;
  G.map.rows.slice(0, 5).flat().forEach((node, i) => { node.done = i % 3 !== 2; });
  G.map.byId[G.nodeId].done = true;
}
function stageCombat(handIds, patch) {
  startCombat('fight');
  const cb = G.combat;
  cb.hand = handIds.map((id, i) => ({ id, upgraded: i === 1 }));
  cb.drawPile = G.deck.slice(0, 7); cb.discardPile = G.deck.slice(0, 4);
  cb.exhaustPile = G.deck.slice(0, 1);
  cb.turn = 3; cb.energy = 3; cb.block = 9; cb.ink = 2;
  cb.status = { strength: 2, thorns: 3 };
  Object.assign(cb, patch || {});
  G.screen = 'combat';
  G.log = ['Folded Fold Guard into a crane (+8 Block, +1 Ink)', 'Played Origami Wolf'];
}
export function applyShotScene(shot, { newRun }) {
  const style = document.createElement('style');
  style.textContent = '.floater{animation:none;opacity:1}';
  document.head.appendChild(style);
  newRun('crane-4242');
  if (shot === 'cover') {
    richRun(2, 61, 187);
    stageCombat(['origami-wolf','storm-front','quill-storm','folded-fortress','crane-dart']);
    const cb = G.combat;
    cb.enemies = ['glass-mantis', 'greenhouse-warden', 'spore-mask'].map((id, i) => {
      const base = ENEMY_BY_ID[id];
      return { ...base, hp: base.hp, maxHp: base.hp, block: i === 2 ? 12 : 0,
        moveIdx: i, status: {}, phase: 1, flash: 0, dead: false };
    });
    cb.enemies[0].status = { vulnerable: 2, poison: 4 };
    cb.enemies[1].hp = Math.round(cb.enemies[1].maxHp * 0.55);
    cb.floaters = [
      { target: cb.enemies[1].id + cb.enemies[1].maxHp, text: '-18', cls: 'dmg', id: 1 },
      { target: 'player', text: '🦢 +8🛡 +1🖋', cls: 'fold', id: 2 },
    ];
    cb.banner = '';
  } else if (shot === 'map') {
    richRun(2, 58, 143);
    G.screen = 'map';
  } else if (shot === 'reward') {
    richRun(1, 66, 214);
    G.reward = {
      title: '⚔ Victory over the Catalog Owl!',
      sub: `Choose 1 of 3 — ${CARDS.length} cards · ${RELICS.length} relics · ${ENEMIES.length} foes · 3 acts in the Archive`,
      gold: 65, relic: 'storm-glass',
      cards: [{ id: 'thousand-cranes', upgraded: false },
              { id: 'origami-wolf', upgraded: true },
              { id: 'ink-flood', upgraded: false }],
    };
    G.screen = 'reward';
  } else if (shot === 'boss') {
    richRun(3, 47, 268);
    G.floor = 24;
    startCombat('boss');
    const cb = G.combat;
    cb.enemies[0].hp = Math.round(cb.enemies[0].maxHp * 0.42);
    cb.enemies[0].phase = 2;
    cb.enemies[0].status = { vulnerable: 1, poison: 6, strength: 3 };
    cb.hand = ['thousand-cranes','perfect-fold','ink-dragon','crane-dart','storm-archive']
      .map(id => ({ id, upgraded: false }));
    cb.drawPile = G.deck.slice(0, 6); cb.discardPile = G.deck.slice(0, 5);
    cb.turn = 6; cb.energy = 3; cb.block = 14; cb.ink = 3;
    cb.status = { strength: 3, regen: 4 };
    cb.banner = '👑 THE STORM AUTHOR — PHASE 2 🔥';
    cb.floaters = [{ target: cb.enemies[0].id + cb.enemies[0].maxHp, text: '-24', cls: 'dmg', id: 3 }];
    G.screen = 'combat';
    G.log = ['The Storm Author enrages! Phase 2'];
  }
}
export { draftCardReward };
