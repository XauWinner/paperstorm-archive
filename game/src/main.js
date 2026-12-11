// main.js — screen flow: title → map → rooms (combat/shop/rest/shrine/
// treasure) → reward → next act → victory/defeat. Wires input to the engine.
import { G, startRun, gainRelic, randomRelic, healPlayer, hasRelic, logLine, saveMeta } from './state.js';
import { CARDS } from './data-cards.js';
import { EVENTS } from './data-events.js';
import { generateActMap, enterNode } from './map.js';
import { startCombat, playCard, foldCard, spendInk, endTurn, needsTarget,
         draftCardReward, combatGold } from './combat.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { playSound } from './audio.js';
import { applyShotScene } from './shots.js';

const fullCard = inst => ({ ...CARDS.find(c => c.id === inst.id), upgraded: inst.upgraded });

function newRun(seed) {
  startRun(seed);
  G.map = generateActMap(1);
  G.screen = 'map';
  render();
}
function afterRoom() {
  G.selected = -1; G.foldMode = false; G.message = '';
  G.screen = 'map';
  render();
}
function finishCombat() {
  const cb = G.combat;
  if (!cb || cb.finished) return;
  cb.finished = true;
  if (G.hp <= 0) {
    G.meta.bestAct = Math.max(G.meta.bestAct, G.act); saveMeta();
    G.screen = 'defeat'; playSound('boss'); render(); return;
  }
  if (hasRelic('glue-pot')) healPlayer(4);
  const gold = combatGold(cb.roomType);
  G.gold += gold; G.stats.goldEarned += gold;
  const relic = (cb.roomType === 'elite' || cb.roomType === 'boss') ? gainRelic(randomRelic()) : null;
  if (cb.roomType === 'boss') {
    if (G.act >= 3) {
      G.meta.wins++; saveMeta();
      G.screen = 'victory'; playSound('win'); render(); return;
    }
    G.act++; G.map = generateActMap(G.act); G.nodeId = null;
    healPlayer(Math.round(G.maxHp * 0.75));
    G.reward = { title: `👑 Act ${G.act - 1} cleared!`, sub: `You climb to Act ${G.act}. Choose a card:`,
      gold, relic, cards: draftCardReward(), boss: true };
  } else {
    G.reward = { title: '⚔ Victory!', sub: 'Choose a card for your deck:', gold, relic, cards: draftCardReward() };
  }
  playSound('coin');
  G.screen = 'reward';
  render();
}
function openRoom(type) {
  if (type === 'fight' || type === 'elite' || type === 'boss') {
    startCombat(type); G.screen = 'combat';
    if (type === 'boss') playSound('boss');
  } else if (type === 'shop') {
    const pool = CARDS.filter(c => c.rarity !== 'starter');
    G.shop = {
      cards: G.rng.shuffle(pool).slice(0, 4).map(card => {
        return { id: card.id, upgraded: G.rng.chance(0.2),
          price: card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 90 : 55, sold: false };
      }),
      relic: randomRelic(), relicSold: false, healSold: false, removeSold: false,
    };
    G.screen = 'shop';
  } else if (type === 'rest') G.screen = 'rest';
  else if (type === 'event') { G.event = G.rng.pick(EVENTS); G.message = ''; G.screen = 'event'; }
  else if (type === 'treasure') {
    const gold = G.rng.int(40, 90);
    G.gold += gold; G.stats.goldEarned += gold;
    G.reward = { gold, relic: gainRelic(randomRelic()) };
    G.screen = 'treasure'; playSound('coin');
  }
  render();
}
function applyEventFx(fx) {
  if (fx.gold < 0 && G.gold < -fx.gold) return `🪙 You need ${-fx.gold} Gold — the archive turns you away.`;
  if (fx.remove && G.deck.length <= 5) return '✨ Your deck is too thin to cut.';
  if (fx.upgrade && !G.deck.some(c => !c.upgraded)) return '✨ Every card is already upgraded.';
  const notes = [];
  if (fx.gold) { G.gold = Math.max(0, G.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} Gold`); }
  if (fx.heal) { healPlayer(fx.heal); notes.push(`healed ${fx.heal} HP`); }
  if (fx.hurt) { G.hp = Math.max(1, G.hp - fx.hurt); notes.push(`lost ${fx.hurt} HP`); }
  if (fx.maxhp) { G.maxHp += fx.maxhp; notes.push(`+${fx.maxhp} Max HP`); }
  if (fx.relic) { const id = gainRelic(randomRelic()); notes.push(id ? 'gained a relic' : 'no relics left'); }
  if (fx.card) {
    const card = G.rng.pick(CARDS.filter(c => c.rarity === fx.card));
    G.deck.push({ id: card.id, upgraded: false }); notes.push(`gained ${card.name}`);
  }
  if (fx.upgrade) {
    const pool = G.deck.filter(c => !c.upgraded);
    if (pool.length) { const c = G.rng.pick(pool); c.upgraded = true;
      notes.push(`upgraded ${CARDS.find(x => x.id === c.id).name}`); }
  }
  if (fx.remove && G.deck.length > 5) {
    const idx = G.rng.int(0, G.deck.length - 1);
    notes.push(`removed ${CARDS.find(x => x.id === G.deck[idx].id).name}`);
    G.deck.splice(idx, 1);
  }
  return notes.length ? `✨ ${notes.join(' · ')}` : '✨ Nothing happens. The archive shrugs.';
}
const shopPrice = base => Math.round(base * (hasRelic('atlas-page') ? 0.8 : 1));

function handleCard(handIdx) {
  if (G.screen !== 'combat' || G.overlay) return;
  if (G.selected >= 0 && G.combat.enemies[handIdx] && !G.combat.enemies[handIdx].dead) {
    if (playCard(G.selected, handIdx)) { G.selected = -1; afterCombatAction(); }
    return;
  }
  const card = G.combat.hand[handIdx];
  if (!card) return;
  if (G.foldMode) {
    if (foldCard(handIdx)) { G.foldMode = false; G.selected = -1; }
    render(); return;
  }
  const full = fullCard(card);
  if (full.cost > G.combat.energy) { playSound('deny'); return; }
  const alive = G.combat.enemies.filter(e => !e.dead);
  if (needsTarget(full) && alive.length > 1) {
    G.selected = G.selected === handIdx ? -1 : handIdx;
    render(); return;
  }
  const targetIdx = G.combat.enemies.findIndex(e => !e.dead);
  if (playCard(handIdx, targetIdx)) G.selected = -1;
  afterCombatAction();
}
function afterCombatAction() {
  if (G.combat?.over && !G.combat.finishScheduled) {
    G.combat.finishScheduled = true;
    setTimeout(finishCombat, 650);
  }
  render();
}

const handlers = {
  dragPlay(handIdx, foeIdx) {
    if (G.screen !== 'combat' || G.foldMode) return;
    if (playCard(handIdx, foeIdx)) { G.selected = -1; afterCombatAction(); }
  },
  action(name, arg) {
    const n = Number(arg);
    switch (name) {
      case 'new-run': newRun(); break;
      case 'new-run-seeded': newRun(document.getElementById('seed-input')?.value.trim() || undefined); break;
      case 'title': G.screen = 'title'; render(); break;
      case 'codex': G.overlay = 'codex'; render(); break;
      case 'deck': G.overlay = 'deck'; render(); break;
      case 'close-overlay': G.overlay = null; G.selected = -1; render(); break;
      case 'enter-node': {
        const node = G.map.byId[arg];
        if (node) openRoom(enterNode(node));
        break;
      }
      case 'card': handleCard(n); break;
      case 'target': {
        if (G.selected >= 0 && playCard(G.selected, n)) { G.selected = -1; afterCombatAction(); }
        break;
      }
      case 'fold-mode':
        if (G.screen === 'combat') { G.foldMode = !G.foldMode; G.selected = -1; render(); }
        break;
      case 'spend-ink': if (spendInk()) render(); break;
      case 'end-turn':
        if (G.screen === 'combat' && !G.overlay && !G.combat.over) {
          G.selected = -1; G.foldMode = false; endTurn(); afterCombatAction();
        }
        break;
      case 'take-card': {
        const pick = G.reward.cards[n];
        G.deck.push({ id: pick.id, upgraded: pick.upgraded });
        logLine(`Drafted ${CARDS.find(c => c.id === pick.id).name}`);
        afterRoom(); break;
      }
      case 'skip-reward': afterRoom(); break;
      case 'leave-room': afterRoom(); break;
      case 'buy-card': {
        const item = G.shop.cards[n];
        if (!item.sold && G.gold >= shopPrice(item.price)) {
          G.gold -= shopPrice(item.price); item.sold = true;
          G.deck.push({ id: item.id, upgraded: item.upgraded }); playSound('coin');
        } else playSound('deny');
        render(); break;
      }
      case 'buy-relic':
        if (!G.shop.relicSold && G.shop.relic && G.gold >= shopPrice(150)) { G.gold -= shopPrice(150); gainRelic(G.shop.relic); G.shop.relicSold = true; playSound('coin'); }
        else playSound('deny');
        render(); break;
      case 'buy-heal':
        if (!G.shop.healSold && G.gold >= shopPrice(50)) { G.gold -= shopPrice(50); healPlayer(20); G.shop.healSold = true; }
        else playSound('deny');
        render(); break;
      case 'buy-remove':
        if (!G.shop.removeSold && G.gold >= shopPrice(75) && G.deck.length > 5) {
          G.gold -= shopPrice(75); G.shop.removeSold = true;
          const idx = G.rng.int(0, G.deck.length - 1); G.deck.splice(idx, 1);
        } else playSound('deny');
        render(); break;
      case 'rest-heal':
        healPlayer(Math.round(G.maxHp * 0.3 * (hasRelic('second-binding') ? 1.5 : 1)));
        afterRoom(); break;
      case 'rest-upgrade':
        if (G.deck[n]) G.deck[n].upgraded = true;
        afterRoom(); break;
      case 'event-choice':
        G.message = applyEventFx(G.event.choices[n].fx);
        playSound('coin'); render(); break;
    }
  },
};
bindInput(handlers);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotScene(shot, { newRun, openRoom });
render();
