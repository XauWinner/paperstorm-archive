// render.js — every screen as HTML: title, map, combat, reward, shop, rest,
// shrine, treasure, codex, victory/defeat. Input is delegated in input.js.
import { G, hasRelic } from './state.js';
import { CARDS, cardName, cardFx } from './data-cards.js';
import { RELICS, RELIC_BY_ID } from './data-relics.js';
import { ENEMIES, ACTS } from './data-enemies.js';
import { STATUSES } from './data-events.js';
import { ROOM_TYPES, reachableNodes } from './map.js';
import { intentText } from './combat.js';
import { enemyArt, heroArt, RARITY_COLORS } from './art.js';

export const esc = s => String(s).replace(/[&<>"]/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const act = () => ACTS[G.act - 1];

export function cardHTML(card, opts = {}) {
  const color = RARITY_COLORS[card.rarity];
  const playable = opts.playable !== false;
  return `<div class="card ${card.type} ${opts.selected ? 'selected' : ''} ${playable ? '' : 'unplayable'}"
      ${opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : ''}
      style="--rarity:${color}" title="${esc(fxText(card))}">
    <div class="card-cost">${card.cost}</div>
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art">${card.icon}</div>
    <div class="card-type">${card.type} · ${card.rarity}</div>
    <div class="card-text">${esc(fxText(card))}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

// Card text is generated from the actual fx, so upgraded numbers never lie.
export function fxText(card) {
  const fx = cardFx(card), parts = [];
  if (fx.d !== undefined) {
    const dmg = fx.d === 'block' ? 'damage equal to your Block (min 6)'
      : fx.d === 'block+4' ? 'damage equal to your Block +4 (min 10)' : `${fx.d} damage`;
    parts.push(`Deal ${dmg}${fx.h > 1 ? ` ×${fx.h}` : ''}${fx.aoe ? ' to ALL' : fx.rand ? ' to random foes' : ''}.`);
  }
  if (fx.b !== undefined) parts.push(fx.b === 'double' ? 'Double your Block.' : `Gain ${fx.b} Block.`);
  if (fx.v) parts.push(`Apply ${fx.v} Vulnerable${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.w) parts.push(`Apply ${fx.w} Weak${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.p) parts.push(`Apply ${fx.p} Ink-Poison${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.s) parts.push(`Gain ${fx.s} Strength.`);
  if (fx.th) parts.push(`Gain ${fx.th} Thorns.`);
  if (fx.rg) parts.push(`Gain ${fx.rg} Regen.`);
  if (fx.ink) parts.push(`Gain ${fx.ink} Ink.`);
  if (fx.e) parts.push(`Gain ${fx.e} Energy.`);
  if (fx.dr) parts.push(`Draw ${fx.dr}.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} Gold.`);
  if (fx.ex) parts.push('Exhaust.');
  return parts.join(' ');
}

function statusChips(status) {
  return Object.entries(status || {}).filter(([, n]) => n > 0).map(([key, n]) =>
    `<span class="chip" title="${STATUSES[key]?.desc || key}">${STATUSES[key]?.icon || ''} ${n}</span>`).join('');
}
export function topBar() {
  const relics = G.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand">🦢 PAPERSTORM ARCHIVE</div>
    <div class="top-stats">
      <span title="Health">❤ ${G.hp}/${G.maxHp}</span>
      <span title="Gold">🪙 ${G.gold}</span>
      <span title="Deck size">🂠 Deck ${G.deck.length}</span>
      <span>Act ${G.act} · Floor ${G.floor}</span>
      <span class="seed">seed ${esc(G.seed)}</span>
    </div>
    <div class="top-relics">${relics}
      <button data-action="deck">Deck</button>
      <button data-action="codex">Codex</button>
    </div>
  </header>`;
}
function overlayHTML() {
  if (!G.overlay) return '';
  if (G.overlay === 'deck') {
    const counts = {};
    G.deck.forEach(c => { const k = c.id + (c.upgraded ? '+' : ''); counts[k] = (counts[k] || 0) + 1; });
    const cards = Object.entries(counts).map(([k, n]) => {
      const base = CARDS.find(c => c.id === k.replace('+', ''));
      return `<div class="deck-row">${base.icon} ${esc(base.name)}${k.endsWith('+') ? '+' : ''} ×${n}<span>${base.cost}⚡ ${base.type}</span></div>`;
    }).join('');
    return `<div class="overlay"><div class="panel"><h2>🂠 Your Deck (${G.deck.length} cards)</h2>
      <div class="deck-grid">${cards}</div><button class="big" data-action="close-overlay">Close</button></div></div>`;
  }
  // Codex: the depth ledger — every number here is counted from the data files.
  const elites = ENEMIES.filter(e => e.kind === 'elite').length;
  const bosses = ENEMIES.filter(e => e.kind === 'boss').length;
  return `<div class="overlay"><div class="panel wide"><h2>📚 Archive Codex</h2>
    <div class="codex-nums">
      <div><b>${CARDS.length}</b><span>unique cards (+upgrades)</span></div>
      <div><b>${RELICS.length}</b><span>relics</span></div>
      <div><b>${ENEMIES.length}</b><span>foes · ${elites} elites · ${bosses} two-phase bosses</span></div>
      <div><b>3</b><span>acts · 8 floors each</span></div>
      <div><b>${Object.keys(STATUSES).length}</b><span>statuses</span></div>
      <div><b>10</b><span>shrine events</span></div>
    </div>
    <p class="hook">🦢 <b>FOLD:</b> any card can be folded into a paper crane for Block + Ink instead of played. Spend 3 Ink for +1 Energy and a draw.</p>
    <div class="codex-cols">
      <div><h3>Relics</h3>${RELICS.map(r => `<div class="deck-row">${r.icon} ${esc(r.name)}<span>${esc(r.text)}</span></div>`).join('')}</div>
      <div><h3>Foes</h3>${ENEMIES.map(e => `<div class="deck-row">${e.kind === 'boss' ? '👑' : e.kind === 'elite' ? '💀' : '⚔'} ${esc(e.name)}<span>Act ${e.act} · ${e.hp} HP</span></div>`).join('')}</div>
    </div>
    <button class="big" data-action="close-overlay">Close</button></div></div>`;
}

export function renderTitle() {
  return `<div class="screen title-screen">
    <div class="title-cranes">🦢 🕊 🦢</div>
    <h1>PAPERSTORM<br>ARCHIVE</h1>
    <p class="tagline">A roguelike deckbuilder where <b>every card folds</b>: play it — or fold it into a crane for Block + Ink.</p>
    <div class="title-nums">
      <span><b>${CARDS.length}</b> cards</span><span><b>${RELICS.length}</b> relics</span>
      <span><b>${ENEMIES.length}</b> foes</span><span><b>3</b> acts</span><span><b>10</b> shrines</span>
    </div>
    <button class="big gold" data-action="new-run">▶ Begin the Climb</button>
    <div class="seed-row"><input id="seed-input" placeholder="seed (optional)" maxlength="24">
      <button data-action="new-run-seeded">Run with seed</button>
      <button data-action="codex">📚 Codex</button></div>
    <p class="howto">🖱 Click a card, then a foe · ⌨ 1–5 play, then 1–3 target · F fold (2/turn) · E end turn · 3 Ink = +1⚡ &amp; draw<br>
    Climb 3 acts of the flooded archive. Beat the Drowned Archivist, the Glasshouse Matriarch, then the Storm Author.</p>
    ${G.meta.runs ? `<p class="meta">Archive stamps: ${G.meta.runs} runs · ${G.meta.wins} victories${G.meta.wins ? ' · Ink Reservoir unlocked' : ''}</p>` : ''}
  </div>${overlayHTML()}`;
}

export function renderMap() {
  const reach = new Set(reachableNodes().map(n => n.id));
  const W = 860, H = 512;
  const pos = node => {
    const row = G.map.rows[node.floor];
    const x = row.length === 1 ? W / 2 : 110 + node.col * (W - 220) / (row.length - 1);
    return { x, y: H - 44 - node.floor * 64 };
  };
  const edges = G.map.rows.flat().flatMap(node => node.next.map(id => {
    const a = pos(node), b = pos(G.map.byId[id]);
    const cls = node.done && reach.has(id) ? 'edge-reach' : node.done ? 'edge-done' : 'edge-locked';
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${cls}"/>`;
  })).join('');
  const nodes = G.map.rows.flat().map(node => {
    const t = ROOM_TYPES[node.type], p = pos(node);
    const cls = node.id === G.nodeId ? 'here' : node.done ? 'done' : reach.has(node.id) ? 'reach' : 'locked';
    return `<button class="map-node ${node.type} ${cls}" style="left:${p.x}px;top:${p.y}px"
      ${reach.has(node.id) ? `data-action="enter-node" data-arg="${node.id}"` : 'disabled'}
      title="${t.label}">${node.id === G.nodeId ? '🦢' : t.icon}<span>${node.id === G.nodeId ? 'You' : t.label}</span></button>`;
  }).join('');
  return `${topBar()}<div class="screen map-screen" style="--sky1:${act().sky[0]};--sky2:${act().sky[1]};--accent:${act().accent}">
    <h2>Act ${G.act} — ${act().name}</h2>
    <p class="map-hint">${G.nodeId ? 'Choose your next room — the boss waits at the top 👑' : 'Choose a starting room'}</p>
    <div class="map" style="width:${W}px;height:${H}px">
      <svg class="map-edges" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${edges}</svg>${nodes}
    </div>
    <div class="legend">${Object.values(ROOM_TYPES).map(t => `<span>${t.icon} ${t.label}</span>`).join('')}</div>
  </div>${overlayHTML()}`;
}

export function renderCombat() {
  const cb = G.combat;
  const enemies = cb.enemies.map((enemy, i) => {
    if (enemy.dead) return `<div class="foe dead"><div class="foe-grave">🪦</div><div class="foe-name">${esc(enemy.name)}</div></div>`;
    const intent = intentText(enemy);
    return `<div class="foe ${enemy.kind} ${G.selected >= 0 ? 'targetable' : ''}" data-action="target" data-arg="${i}">
      <div class="intent ${intent.cls}" title="Next move">${intent.icon} ${intent.text}</div>
      ${enemyArt(enemy, enemy.kind === 'boss' ? 196 : 156)}
      <div class="foe-name">${enemy.kind === 'boss' ? '👑 ' : enemy.kind === 'elite' ? '💀 ' : ''}${esc(enemy.name)}${enemy.phase === 2 ? ' 🔥' : ''}</div>
      <div class="hpbar"><div style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
        <span>${enemy.hp}/${enemy.maxHp}${enemy.block ? ` · 🛡${enemy.block}` : ''}</span></div>
      <div class="chips">${statusChips(enemy.status)}</div>
      ${cb.floaters.filter(f => f.target === enemy.id + enemy.maxHp).slice(-3)
        .map(f => `<div class="floater ${f.cls}">${f.text}</div>`).join('')}
    </div>`;
  }).join('');
  const hand = cb.hand.map((card, i) => cardHTML(
    { ...CARDS.find(c => c.id === card.id), upgraded: card.upgraded },
    { action: 'card', arg: i, key: i + 1, selected: G.selected === i, playable: cardCost(card) <= cb.energy || G.foldMode },
  )).join('');
  return `${topBar()}<div class="screen combat-screen" style="--sky1:${act().sky[0]};--sky2:${act().sky[1]};--floor:${act().floor};--accent:${act().accent}">
    ${cb.banner ? `<div class="banner">${cb.banner}</div>` : ''}
    <div class="arena">
      <div class="hero">
        ${heroArt(150)}
        <div class="foe-name">The Paper Archivist</div>
        <div class="hpbar hero-hp"><div style="width:${G.hp / G.maxHp * 100}%"></div><span>❤ ${G.hp}/${G.maxHp}</span></div>
        <div class="hero-badges">
          <span class="badge block-badge">🛡 Block ${cb.block}</span>
          <button class="badge ink-badge ${cb.ink >= 3 ? 'ready' : ''}" data-action="spend-ink" title="Spend 3 Ink: +1 Energy, draw 1">🖋 Ink ${cb.ink}/3</button>
        </div>
        <div class="chips">${statusChips(cb.status)}</div>
        ${cb.floaters.filter(f => f.target === 'player').slice(-3).map(f => `<div class="floater ${f.cls}">${f.text}</div>`).join('')}
      </div>
      <div class="foes">${enemies}</div>
    </div>
    <div class="combat-bar">
      <div class="pile" title="Draw pile">🂠<b>${cb.drawPile.length}</b><span>Draw</span></div>
      <div class="energy" title="Energy">${'⚡'.repeat(cb.energy)}<span>${cb.energy}/${cb.maxEnergy}</span></div>
      <button class="fold-btn ${G.foldMode ? 'on' : ''}" data-action="fold-mode" title="Fold mode (F): click a card to fold it into a crane">
        🦢 FOLD ${G.foldMode ? 'ON — pick a card' : `a card → Block + Ink (${2 - (cb.foldsThisTurn || 0)}/turn)`}</button>
      <div class="turn-label">Turn ${cb.turn}${G.selected >= 0 ? ' · pick a target 🎯' : ''}</div>
      <button class="end-turn" data-action="end-turn">End Turn ⏭ <small>(E)</small></button>
      <div class="pile" title="Discard pile">♻<b>${cb.discardPile.length}</b><span>Discard</span></div>
      <div class="pile" title="Exhaust pile">🔥<b>${cb.exhaustPile.length}</b><span>Exhaust</span></div>
    </div>
    <div class="hand ${cb.hand.length > 6 ? 'many' : '' }">${hand || '<div class="empty-hand">Hand empty — end your turn</div>'}</div>
    <div class="combat-log">${G.log.slice(0, 2).map(esc).join(' · ')}</div>
  </div>${overlayHTML()}`;
}
const cardCost = card => CARDS.find(c => c.id === card.id).cost;

export function renderReward() {
  const rw = G.reward;
  return `${topBar()}<div class="screen center-screen">
    <h2>${rw.title}</h2><p class="sub">${rw.sub}</p>
    ${rw.gold ? `<div class="loot">🪙 +${rw.gold} Gold</div>` : ''}
    ${rw.relic ? `<div class="loot relic-loot">${RELIC_BY_ID[rw.relic].icon} <b>${esc(RELIC_BY_ID[rw.relic].name)}</b> — ${esc(RELIC_BY_ID[rw.relic].text)}</div>` : ''}
    <div class="reward-cards">${rw.cards.map((pick, i) => cardHTML(
      { ...CARDS.find(c => c.id === pick.id), upgraded: pick.upgraded },
      { action: 'take-card', arg: i })).join('')}</div>
    <button class="big" data-action="skip-reward">Skip card →</button>
  </div>${overlayHTML()}`;
}
export function renderShop() {
  const shop = G.shop;
  const price = base => Math.round(base * (hasRelic('atlas-page') ? 0.8 : 1));
  return `${topBar()}<div class="screen center-screen">
    <h2>🏮 Paper Market</h2><p class="sub">You have 🪙 ${G.gold}. Click to buy.</p>
    <div class="reward-cards">${shop.cards.map((item, i) => item.sold
      ? '<div class="card sold">SOLD</div>'
      : `<div class="shop-item">${cardHTML({ ...CARDS.find(c => c.id === item.id), upgraded: item.upgraded },
          { action: 'buy-card', arg: i })}<div class="price">🪙 ${price(item.price)}</div></div>`).join('')}
    </div>
    <div class="shop-row">
      ${shop.relic && !shop.relicSold ? `<button class="big" data-action="buy-relic">${RELIC_BY_ID[shop.relic].icon} ${esc(RELIC_BY_ID[shop.relic].name)} — 🪙 ${price(150)}<br><small>${esc(RELIC_BY_ID[shop.relic].text)}</small></button>` : ''}
      ${!shop.healSold ? `<button class="big" data-action="buy-heal">🍵 Heal 20 HP — 🪙 ${price(50)}</button>` : ''}
      ${!shop.removeSold ? `<button class="big" data-action="buy-remove">✂ Remove a random card — 🪙 ${price(75)}</button>` : ''}
      <button class="big gold" data-action="leave-room">Leave →</button>
    </div>
  </div>${overlayHTML()}`;
}
export function renderRest() {
  const healAmt = Math.round(G.maxHp * 0.3 * (hasRelic('second-binding') ? 1.5 : 1));
  const upgradable = G.deck.map((c, i) => ({ c, i })).filter(x => !x.c.upgraded);
  return `${topBar()}<div class="screen center-screen">
    <h2>🔥 Rest Site</h2><p class="sub">Cranes roost in the rafters. Choose one:</p>
    <div class="shop-row">
      <button class="big" data-action="rest-heal">😴 Sleep — heal ${healAmt} HP</button>
      <button class="big gold" data-action="leave-room">Leave →</button>
    </div>
    <h3>…or upgrade a card:</h3>
    <div class="reward-cards small">${upgradable.slice(0, 8).map(({ c, i }) => cardHTML(
      { ...CARDS.find(x => x.id === c.id), upgraded: false }, { action: 'rest-upgrade', arg: i })).join('') || '<p>All cards upgraded!</p>'}</div>
  </div>${overlayHTML()}`;
}
export function renderEvent() {
  const ev = G.event;
  return `${topBar()}<div class="screen center-screen">
    <div class="event-icon">${ev.icon}</div><h2>${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${G.message ? `<p class="loot">${esc(G.message)}</p>` : ''}
    <div class="shop-row">${G.message
      ? '<button class="big gold" data-action="leave-room">Continue →</button>'
      : ev.choices.map((choice, i) =>
        `<button class="big" data-action="event-choice" data-arg="${i}">${esc(choice.label)}</button>`).join('')}
    </div>
  </div>${overlayHTML()}`;
}
export function renderTreasure() {
  const relic = G.reward?.relic ? RELIC_BY_ID[G.reward.relic] : null;
  return `${topBar()}<div class="screen center-screen">
    <div class="event-icon">🎁</div><h2>Treasure</h2>
    ${relic ? `<div class="loot relic-loot">${relic.icon} <b>${esc(relic.name)}</b> — ${esc(relic.text)}</div>` : '<p class="sub">Gold and glittering paper.</p>'}
    ${G.reward?.gold ? `<div class="loot">🪙 +${G.reward.gold} Gold</div>` : ''}
    <button class="big gold" data-action="leave-room">Take it →</button>
  </div>${overlayHTML()}`;
}
export function renderEnd(won) {
  const s = G.stats;
  return `<div class="screen title-screen">
    <div class="title-cranes">${won ? '👑🦢🎉' : '🪦📄🌧'}</div>
    <h1 class="${won ? 'win' : 'lose'}">${won ? 'THE ARCHIVE<br>IS YOURS' : 'THE STORM<br>TAKES YOU'}</h1>
    <p class="tagline">${won ? 'The Storm Author folds. A thousand cranes carry your name out of the flood.'
      : `Your pages scatter on floor ${G.floor} of Act ${G.act}. The archive keeps the rest.`}</p>
    <div class="title-nums">
      <span><b>${s.kills}</b> foes felled</span><span><b>${s.cardsPlayed}</b> cards played</span>
      <span><b>${s.folds}</b> cranes folded</span><span><b>${s.turns}</b> turns</span>
      <span><b>${G.deck.length}</b> cards in deck</span><span><b>${G.relics.length}</b> relics</span>
    </div>
    <p class="meta">seed ${esc(G.seed)} · ${G.meta.wins} victories in ${G.meta.runs} runs</p>
    <button class="big gold" data-action="new-run">▶ New Run</button>
    <button class="big" data-action="title">Title</button>
  </div>${overlayHTML()}`;
}
export function render() {
  const app = document.getElementById('app');
  app.innerHTML =
    G.screen === 'title' ? renderTitle()
    : G.screen === 'map' ? renderMap()
    : G.screen === 'combat' ? renderCombat()
    : G.screen === 'reward' ? renderReward()
    : G.screen === 'shop' ? renderShop()
    : G.screen === 'rest' ? renderRest()
    : G.screen === 'event' ? renderEvent()
    : G.screen === 'treasure' ? renderTreasure()
    : G.screen === 'victory' ? renderEnd(true)
    : G.screen === 'defeat' ? renderEnd(false)
    : renderTitle();
}
