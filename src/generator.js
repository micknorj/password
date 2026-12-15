"use strict";

const loneSurrogate = /[\uD800-\uDFFF]/u;
const ambiguousCharacters = new Set("Il1O0o");

function usableSets(sets, excludeAmbiguous) {
  return sets.map(set => [...new Set(set)].filter(char => {
    return !loneSurrogate.test(char) && (!excludeAmbiguous || !ambiguousCharacters.has(char));
  })).filter(set => set.length);
}

function randomInt(max) {
  if (!Number.isSafeInteger(max) || max <= 0 || max > 0x100000000) {
    throw new RangeError("Invalid random range.");
  }
  const limit = Math.floor(0x100000000 / max) * max;
  const value = new Uint32Array(1);
  do {
    crypto.getRandomValues(value);
  } while (value[0] >= limit);
  return value[0] % max;
}

function buildPassword(prefix, remaining, sets, pool) {
  const chars = sets.map(set => set[randomInt(set.length)]);
  while (chars.length < remaining) chars.push(pool[randomInt(pool.length)]);

  for (let index = chars.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [chars[index], chars[other]] = [chars[other], chars[index]];
  }
  return prefix + chars.join("");
}
