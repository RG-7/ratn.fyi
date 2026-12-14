/* Clash-free: a small backtracking scheduler.
   Week = 5 days × 6 periods, with lunch between period 3 and 4.
   A block is { id, len }. A slot is { d: day, s: start period }. */
(function (root) {
  "use strict";

  const DAYS = 5, PERIODS = 6, LUNCH = 3, LIMIT = 20000;

  /* Lunch constraint: a block may not run across the break. */
  function fits(len, slot) {
    const { d, s } = slot;
    if (d < 0 || d >= DAYS || s < 0 || s + len > PERIODS) return false;
    return !(s < LUNCH && s + len > LUNCH);
  }

  function slotsFor(len) {
    const out = [];
    for (let d = 0; d < DAYS; d++)
      for (let s = 0; s < PERIODS; s++)
        if (fits(len, { d, s })) out.push({ d, s });
    return out;
  }

  function overlaps(a, aLen, b, bLen) {
    return a.d === b.d && a.s < b.s + bLen && b.s < a.s + aLen;
  }

  function clashes(blocks, placed) {
    const out = [];
    for (let i = 0; i < blocks.length; i++)
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i], b = blocks[j];
        if (placed[a.id] && placed[b.id] && overlaps(placed[a.id], a.len, placed[b.id], b.len))
          out.push([a.id, b.id]);
      }
    return out;
  }

  /* Place every block that is not fixed, trying its preferred slot first
     and then the nearest ones. */
  function search(blocks, fixed, prefer, stats) {
    const placed = Object.assign({}, fixed);
    const todo = blocks.filter(b => !placed[b.id]).sort((a, b) => b.len - a.len);
    const byId = Object.fromEntries(blocks.map(b => [b.id, b]));
    const free = (block, slot) =>
      Object.keys(placed).every(id => !overlaps(slot, block.len, placed[id], byId[id].len));

    function step(i) {
      if (i === todo.length) return true;
      const block = todo[i], want = prefer[block.id];
      const options = slotsFor(block.len);
      if (want) {
        const cost = o => Math.abs(o.d - want.d) * PERIODS + Math.abs(o.s - want.s);
        options.sort((a, b) => cost(a) - cost(b));
      }
      for (const slot of options) {
        if (stats.nodes >= LIMIT) return false;
        stats.nodes++;
        if (!free(block, slot)) continue;
        placed[block.id] = slot;
        if (step(i + 1)) return true;
        delete placed[block.id];
        stats.backtracks++;
      }
      return false;
    }
    return step(0) ? placed : null;
  }

  /* pinned: { id: slot } that must be honoured.
     current: where blocks are now. Move as few of them as possible.
     fresh: place every block again, treating current only as a preference. */
  function solve(blocks, current, pinned, fresh) {
    current = current || {};
    pinned = pinned || {};
    const stats = { nodes: 0, backtracks: 0 };
    const byId = Object.fromEntries(blocks.map(b => [b.id, b]));

    for (const id in pinned)
      if (!fits(byId[id].len, pinned[id])) return { placed: null, stats };

    /* First pass: keep everything that is already legal where it is. */
    const keep = Object.assign({}, pinned);
    for (const b of fresh ? [] : blocks) {
      const at = current[b.id];
      if (keep[b.id] || !at || !fits(b.len, at)) continue;
      const taken = Object.keys(keep).some(id => overlaps(at, b.len, keep[id], byId[id].len));
      if (!taken) keep[b.id] = at;
    }
    let placed = search(blocks, keep, current, stats);

    /* Second pass: let everything except the pinned blocks move. */
    if (!placed) {
      stats.nodes = 0;
      placed = search(blocks, pinned, current, stats);
    }
    return { placed, stats };
  }

  const api = { DAYS, PERIODS, LUNCH, fits, slotsFor, overlaps, clashes, solve };
  if (typeof module !== "undefined") module.exports = api;
  else root.Solver = api;
})(this);
