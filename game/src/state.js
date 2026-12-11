// state.js — run state, meta unlocks, and small shared helpers.
import { makeRng, randomSeedWord } from './rng.js';
import { STARTER_DECK, CARD_BY_ID } from './data-cards.js';
import { RELICS } from './data-relics.js';

export const G = {
  screen: 'title', seed: '', rng: null, act: 1, floor: 0,
  hp: 80, maxHp: 80, gold: 99, deck: [], relics: [], map: null, nodeId: null,
  combat: null, reward: null, shop: null, event: null, message: '',
  stats: { kills: 0, cardsPlayed: 0, folds: 0, goldEarned: 0, turns: 0 },
  meta: loadMeta(), selected: -1, foldMode: false, overlay: null, log: [],
};
export function loadMeta() {
  try { const m = JSON.parse(localStorage.getItem('paperstorm-meta')) || {};
    return { wins: m.wins|0, runs: m.runs|0, bestAct: m.bestAct|0 }; }
  catch { return { wins: 0, runs: 0, bestAct: 0 }; }
}
export function saveMeta() {
  try { localStorage.setItem('paperstorm-meta', JSON.stringify(G.meta)); } catch { /* offline file */ }
}
export const hasRelic = id => G.relics.includes(id);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function startRun(seedText) {
  G.seed = seedText || randomSeedWord();
  G.rng = makeRng(G.seed);
  G.act = 1; G.floor = 0; G.maxHp = 80; G.hp = 80; G.gold = 99;
  G.deck = STARTER_DECK.map(id => ({ id, upgraded: false }));
  G.relics = ['brass-bookmark'];
  if (G.meta.wins > 0) G.relics.push('ink-reservoir'); // meta unlock after first win
  G.nodeId = null; G.combat = null; G.selected = -1; G.foldMode = false;
  G.ribbonUsed = false; G.reward = null; G.shop = null; G.event = null; G.message = ''; G.overlay = null;
  G.stats = { kills: 0, cardsPlayed: 0, folds: 0, goldEarned: 0, turns: 0 };
  G.log = [`Run begins — seed ${G.seed}`];
  G.meta.runs++; saveMeta();
}
export function gainRelic(id) {
  if (!id || G.relics.includes(id)) return null;
  G.relics.push(id);
  if (id === 'vellum-heart') { G.maxHp += 12; G.hp += 12; }
  return id;
}
export function randomRelic() {
  const pool = RELICS.filter(r => !G.relics.includes(r.id) && r.id !== 'ink-reservoir');
  return pool.length ? G.rng.pick(pool).id : null;
}
export function healPlayer(n) { G.hp = clamp(G.hp + n, 0, G.maxHp); }
export function cardInstance(id, upgraded = false) {
  return { ...CARD_BY_ID[id], upgraded };
}
export function logLine(text) { G.log.unshift(text); G.log = G.log.slice(0, 6); }
