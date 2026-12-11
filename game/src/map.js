// map.js — branching room map: 3 acts, 8 floors each, boss at the top.
import { G } from './state.js';

export const ROOM_TYPES = {
  fight:    { icon: '⚔', label: 'Fight' },
  elite:    { icon: '💀', label: 'Elite' },
  event:    { icon: '❓', label: 'Shrine' },
  shop:     { icon: '🏮', label: 'Shop' },
  rest:     { icon: '🔥', label: 'Rest' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss:     { icon: '👑', label: 'Boss' },
};
// Weighted room table per floor band; floor 0 is always a fight, floor 6 rest.
function roomForFloor(floor) {
  if (floor === 0) return 'fight';
  if (floor === 6) return G.rng.chance(0.7) ? 'rest' : 'shop';
  const roll = G.rng.next();
  if (roll < 0.42) return 'fight';
  if (roll < 0.55) return 'event';
  if (roll < 0.66) return 'elite';
  if (roll < 0.78) return 'rest';
  if (roll < 0.90) return 'shop';
  return 'treasure';
}
export function generateActMap(act) {
  const rows = [];
  for (let floor = 0; floor < 7; floor++) {
    const width = floor === 0 ? 3 : G.rng.int(3, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id: `a${act}f${floor}n${i}`, floor, col: i, type: roomForFloor(floor), next: [], done: false });
    }
    rows.push(row);
  }
  rows.push([{ id: `a${act}boss`, floor: 7, col: 0, type: 'boss', next: [], done: false }]);
  // Edges: each node links to 1-2 nearest nodes on the next floor.
  for (let f = 0; f < 7; f++) {
    const cur = rows[f], nxt = rows[f + 1];
    cur.forEach((node, i) => {
      const center = nxt.length === 1 ? 0 : Math.round(i * (nxt.length - 1) / Math.max(1, cur.length - 1));
      node.next.push(nxt[center].id);
      if (nxt.length > 1 && G.rng.chance(0.55)) {
        const alt = nxt[clampIdx(center + (G.rng.chance(0.5) ? 1 : -1), nxt.length)];
        if (!node.next.includes(alt.id)) node.next.push(alt.id);
      }
    });
    // Guarantee every next-floor node is reachable from somewhere.
    nxt.forEach((node, j) => {
      if (!cur.some(n => n.next.includes(node.id))) {
        cur[clampIdx(j, cur.length)].next.push(node.id);
      }
    });
  }
  return { act, rows, byId: Object.fromEntries(rows.flat().map(n => [n.id, n])) };
}
const clampIdx = (i, len) => Math.max(0, Math.min(len - 1, i));

export function reachableNodes() {
  if (!G.map) return [];
  if (!G.nodeId) return G.map.rows[0];
  const cur = G.map.byId[G.nodeId];
  return cur ? cur.next.map(id => G.map.byId[id]) : [];
}
export function enterNode(node) {
  node.done = true;
  G.nodeId = node.id;
  G.floor = (G.act - 1) * 8 + node.floor + 1;
  return node.type;
}
