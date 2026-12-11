// combat.js — turn engine: energy, hand, piles, intents, statuses, FOLD.
import { G, hasRelic, clamp, logLine, healPlayer } from './state.js';
import { CARDS, CARD_BY_ID, cardFx } from './data-cards.js';
import { ENEMIES, ENEMY_BY_ID } from './data-enemies.js';
import { playSound } from './audio.js';

export function pickEncounter(roomType) {
  const pool = ENEMIES.filter(e => e.act === G.act && e.kind === 'normal');
  if (roomType === 'boss') return [['drowned-archivist','glasshouse-matriarch','storm-author'][G.act - 1]];
  if (roomType === 'elite') {
    const elite = ENEMIES.find(e => e.act === G.act && e.kind === 'elite');
    return G.act === 1 ? [elite.id] : [elite.id, G.rng.pick(pool).id];
  }
  const count = G.floor <= 1 ? 1 : G.act === 3 && G.floor > 18 ? G.rng.pick([2, 2, 3]) : G.rng.pick([1, 2, 2]);
  return Array.from({ length: count }, () => G.rng.pick(pool).id);
}
function spawnEnemy(id) {
  const base = ENEMY_BY_ID[id];
  const scale = base.kind === 'boss' ? 1 : 1 + (G.act - 1) * 0.08;
  const hp = Math.round(base.hp * scale * (0.92 + G.rng.next() * 0.16));
  return { ...base, hp, maxHp: hp, block: 0, moveIdx: G.rng.int(0, base.moves.length - 1),
    status: base.kind === 'boss' ? { artifact: 2 } : base.kind === 'elite' ? { artifact: 1 } : {},
    phase: 1, flash: 0, dead: false };
}
export function startCombat(roomType) {
  const enemies = pickEncounter(roomType).map(spawnEnemy);
  G.combat = {
    roomType, enemies, turn: 0, energy: 3, maxEnergy: 3, block: 0, ink: 0,
    hand: [], drawPile: G.rng.shuffle(G.deck.map(c => ({ ...c }))),
    discardPile: [], exhaustPile: [], status: {}, floaters: [], over: false,
    firstAttackUsed: false, banner: roomType === 'boss' ? '👑 BOSS' : roomType === 'elite' ? '💀 ELITE' : '',
  };
  if (hasRelic('brass-bookmark')) G.combat.block += 6;
  if (hasRelic('ink-reservoir')) G.combat.ink += 2;
  if (hasRelic('quill-case')) G.combat.status.strength = 1;
  if (hasRelic('storm-glass')) enemies.forEach(e => addStatus(e, 'vulnerable', 1));
  beginPlayerTurn(true);
}
export function addStatus(target, key, n) {
  if (n > 0 && ['vulnerable', 'weak', 'frail', 'poison'].includes(key) && target.status?.artifact > 0) {
    target.status.artifact--; return;
  }
  target.status[key] = (target.status[key] || 0) + n;
}
function drawCards(n) {
  const cb = G.combat;
  for (let i = 0; i < n; i++) {
    if (!cb.drawPile.length) {
      if (!cb.discardPile.length) return;
      cb.drawPile = G.rng.shuffle(cb.discardPile); cb.discardPile = [];
      logLine('Discard shuffled into draw pile');
    }
    if (cb.hand.length < 10) cb.hand.push(cb.drawPile.pop());
  }
}
export function beginPlayerTurn(first = false) {
  const cb = G.combat;
  cb.turn++; G.stats.turns++;
  cb.foldsThisTurn = 0; cb.inkSpentThisTurn = false;
  if (cb.turn > 1) cb.banner = '';
  cb.energy = cb.maxEnergy + (first && hasRelic('pocket-press') ? 1 : 0);
  if (!first) cb.block = 0;
  if (cb.status.regen) { healPlayer(cb.status.regen); floater('player', '+' + cb.status.regen, 'heal'); }
  drawCards(first && hasRelic('wide-margins') ? 6 : 5);
  playSound('draw');
}
export function intentOf(enemy) { return enemy.moves[enemy.moveIdx % enemy.moves.length]; }
export function intentText(enemy) {
  const m = intentOf(enemy);
  if (m.k === 'atk') {
    let d = m.d + (enemy.status.strength || 0);
    if (enemy.status.weak) d = Math.floor(d * 0.75);
    if (G.combat?.status.vulnerable) d = Math.floor(d * 1.5);
    if (hasRelic('paper-thin')) d = Math.max(0, d - 1);
    return { icon: '⚔', text: m.h > 1 ? `${d}×${m.h}` : `${d}`, cls: 'atk' };
  }
  if (m.k === 'block') return { icon: '🛡', text: `${m.b}`, cls: 'def' };
  if (m.k === 'buff') return { icon: '💪', text: `+${m.s} Str`, cls: 'buff' };
  return { icon: '☠', text: 'Hex', cls: 'hex' };
}
function floater(target, text, cls) {
  G.combat.floaters.push({ target, text, cls, id: Math.random() });
  if (G.combat.floaters.length > 14) G.combat.floaters.shift();
}
export function damageEnemy(enemy, raw, isAttack = true) {
  if (enemy.dead) return;
  let dmg = raw;
  if (isAttack) {
    dmg += G.combat.status.strength || 0;
    if (G.combat.status.weak) dmg = Math.floor(dmg * 0.75);
    if (enemy.status.vulnerable) dmg = Math.floor(dmg * 1.5);
    if (!G.combat.firstAttackUsed && hasRelic('red-thread')) { dmg += 6; G.combat.firstAttackUsed = true; }
  }
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg; enemy.flash = Date.now();
  floater(enemy.id + enemy.maxHp, blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg ? 'dmg' : 'block');
  playSound(dmg > 12 ? 'heavy' : 'hit');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0; G.stats.kills++;
    floater(enemy.id + enemy.maxHp, '☠', 'kill'); playSound('kill');
    logLine(`${enemy.name} destroyed`);
  } else checkBossPhase(enemy);
}
export function checkBossPhase(enemy) {
  if (enemy.kind !== 'boss' || enemy.phase !== 1 || enemy.dead || enemy.hp > enemy.maxHp / 2) return;
  enemy.phase = 2; addStatus(enemy, 'strength', 3);
  enemy.moves = enemy.moves.map(m => m.k === 'atk' ? { ...m, d: m.d + 4 } : m);
  G.combat.banner = '🔥 PHASE 2 — ENRAGED';
  logLine(`${enemy.name} enrages! Phase 2`);
  playSound('boss');
}
export function damagePlayer(raw) {
  const cb = G.combat;
  let dmg = raw;
  if (hasRelic('paper-thin')) dmg = Math.max(0, dmg - 1);
  const blocked = Math.min(cb.block, dmg);
  cb.block -= blocked; dmg -= blocked;
  if (dmg > 0) { G.hp -= dmg; floater('player', `-${dmg}`, 'hurt'); playSound('hurt'); }
  else floater('player', 'Blocked', 'block');
  if (G.hp <= 0) {
    if (hasRelic('bookmark-ribbon') && !G.ribbonUsed) {
      G.ribbonUsed = true; G.hp = 1; logLine('Ribbon of Return saves you at 1 HP!');
    } else { G.hp = 0; cb.over = true; }
  }
}
const aliveEnemies = () => G.combat.enemies.filter(e => !e.dead);
export function needsTarget(card) {
  const fx = cardFx(card);
  return (fx.d !== undefined || fx.v || fx.w || fx.p) && !fx.aoe && !fx.rand;
}
export function playCard(handIdx, targetIdx = 0) {
  const cb = G.combat;
  const inst = cb.hand[handIdx];
  if (!inst || cb.over) return false;
  const card = { ...CARD_BY_ID[inst.id], upgraded: inst.upgraded };
  if (card.cost > cb.energy) { playSound('deny'); return false; }
  cb.energy -= card.cost;
  cb.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  const fx = cardFx(card);
  const chosen = cb.enemies[targetIdx];
  const targets = fx.aoe ? aliveEnemies()
    : fx.rand ? null
    : [chosen && !chosen.dead ? chosen : aliveEnemies()[0]].filter(Boolean);
  const hits = fx.h || 1;
  if (fx.d !== undefined) {
    for (let h = 0; h < hits; h++) {
      const dmg = fx.d === 'block' ? Math.max(6, cb.block)
        : fx.d === 'block+4' ? Math.max(10, cb.block + 4) : fx.d;
      if (fx.rand) { const t = G.rng.pick(aliveEnemies()); if (t) damageEnemy(t, dmg); }
      else targets.forEach(t => damageEnemy(t, dmg));
    }
  }
  if (fx.b !== undefined) {
    let gain = fx.b === 'double' ? cb.block : fx.b;
    if (cb.status.frail) gain = Math.floor(gain * 0.75);
    cb.block += gain; floater('player', `+${gain}🛡`, 'block'); playSound('block');
  }
  for (const [key, status] of [['v','vulnerable'],['w','weak'],['p','poison']]) {
    if (fx[key]) (fx.aoe ? aliveEnemies() : targets).forEach(t => addStatus(t, status, fx[key]));
  }
  if (fx.s) addStatus(cb, 'strength', fx.s);
  if (fx.th) addStatus(cb, 'thorns', fx.th);
  if (fx.rg) addStatus(cb, 'regen', fx.rg);
  if (fx.ink) cb.ink += fx.ink;
  if (fx.e) cb.energy += fx.e;
  if (fx.heal) { healPlayer(fx.heal); floater('player', `+${fx.heal}`, 'heal'); }
  if (fx.gold) { G.gold += fx.gold; G.stats.goldEarned += fx.gold; }
  if (fx.dr) drawCards(fx.dr);
  (fx.ex ? cb.exhaustPile : cb.discardPile).push(inst);
  logLine(`Played ${card.name}${card.upgraded ? '+' : ''}`);
  checkCombatEnd();
  return true;
}
// THE HOOK: fold any card into a paper crane instead of playing it.
export function foldCard(handIdx) {
  const cb = G.combat;
  const inst = cb.hand[handIdx];
  if (!inst || cb.over) return false;
  if ((cb.foldsThisTurn || 0) >= 2) { playSound('deny'); logLine('Only 2 folds per turn'); return false; }
  const card = { ...CARD_BY_ID[inst.id], upgraded: inst.upgraded };
  cb.hand.splice(handIdx, 1);
  cb.foldsThisTurn = (cb.foldsThisTurn || 0) + 1;
  let blockGain = 5 + card.cost * 2 + (hasRelic('crane-charm') ? 2 : 0);
  if (cb.status.frail) blockGain = Math.floor(blockGain * 0.75);
  cb.block += blockGain;
  const inkGain = 1 + (hasRelic('fold-master') ? 1 : 0);
  cb.ink += inkGain;
  cb.discardPile.push(inst);
  G.stats.folds++;
  floater('player', `🦢 +${blockGain}🛡 +${inkGain}🖋`, 'fold');
  logLine(`Folded ${card.name} into a crane (+${blockGain} Block, +${inkGain} Ink)`);
  playSound('fold');
  return true;
}
export function spendInk() {
  const cb = G.combat;
  if (cb.ink < 3 || cb.over || cb.inkSpentThisTurn) { playSound('deny'); return false; }
  cb.inkSpentThisTurn = true;
  cb.ink -= 3; cb.energy += 1; drawCards(1);
  floater('player', '🖋 +1⚡ Draw', 'fold'); playSound('ink');
  return true;
}
export function endTurn() {
  const cb = G.combat;
  if (cb.over) return;
  for (const key of ['vulnerable', 'weak', 'frail']) if (cb.status[key]) cb.status[key]--;
  cb.discardPile.push(...cb.hand); cb.hand = [];
  // Ink-Poison ticks, then enemies act on their shown intents.
  for (const enemy of aliveEnemies()) {
    if (enemy.status.poison) {
      const tick = enemy.status.poison + (hasRelic('ink-eater') ? 1 : 0);
      enemy.hp -= tick; floater(enemy.id + enemy.maxHp, `🖋-${tick}`, 'poison');
      enemy.status.poison--;
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; G.stats.kills++; }
      else checkBossPhase(enemy);
    }
  }
  if (checkCombatEnd()) return;
  for (const enemy of aliveEnemies()) {
    const m = intentOf(enemy);
    enemy.block = 0;
    if (m.k === 'atk') {
      for (let h = 0; h < m.h; h++) {
        let d = m.d + (enemy.status.strength || 0);
        if (enemy.status.weak) d = Math.floor(d * 0.75);
        if (cb.status.vulnerable) d = Math.floor(d * 1.5);
        damagePlayer(d);
        if (cb.status.thorns) damageEnemy(enemy, cb.status.thorns, false);
        if (G.hp <= 0 || enemy.dead) break;
      }
    } else if (m.k === 'block') enemy.block += m.b;
    else if (m.k === 'buff') addStatus(enemy, 'strength', m.s);
    else { if (m.w) addStatus(cb, 'weak', m.w); if (m.v) addStatus(cb, 'vulnerable', m.v); if (m.fr) addStatus(cb, 'frail', m.fr); }
    enemy.moveIdx++;
    if (G.hp <= 0) break;
  }
  for (const key of ['vulnerable', 'weak', 'frail']) {
    aliveEnemies().forEach(e => { if (e.status[key]) e.status[key]--; });
  }
  if (G.hp <= 0) { cb.over = true; return; }
  if (!checkCombatEnd()) beginPlayerTurn();
}
export function checkCombatEnd() {
  const cb = G.combat;
  if (aliveEnemies().length === 0 && !cb.over) { cb.over = true; cb.won = true; return true; }
  return cb.over;
}
export function draftCardReward() {
  const count = hasRelic('index-finger') ? 4 : 3;
  const pool = CARDS.filter(c => c.rarity !== 'starter');
  const picks = [];
  while (picks.length < count) {
    const roll = G.rng.next();
    const rarity = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const card = G.rng.pick(pool.filter(c => c.rarity === rarity));
    if (!picks.some(p => p.id === card.id)) picks.push({ id: card.id, upgraded: G.rng.chance(0.15) });
  }
  return picks;
}
export function combatGold(roomType) {
  const base = roomType === 'boss' ? 120 : roomType === 'elite' ? 65 : G.rng.int(18, 38);
  return Math.round(base * (hasRelic('gold-foil') ? 1.3 : 1));
}
export { clamp };
