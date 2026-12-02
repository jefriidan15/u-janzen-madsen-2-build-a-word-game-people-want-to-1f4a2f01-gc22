// A small seeded generator (mulberry32): the same seed deals the same families, which is
// what makes the screenshot scenes repeatable from one run to the next.
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `list` with `random`, never the item at `avoidIndex` when there is a choice. */
export function pickOther(random, list, avoidIndex) {
  if (list.length === 1) return 0;
  let index = Math.floor(random() * list.length);
  while (index === avoidIndex) index = Math.floor(random() * list.length);
  return index;
}
