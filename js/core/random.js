// random.js — 随机数工具（带可选 seed）
// 提供 randInt、randFloat、chance、pick、shuffle、sample 等

const Random = (() => {
  // Mulberry32: tiny seeded PRNG
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let _rng = Math.random;
  let _seed = null;

  function setSeed(seed) {
    if (seed == null) {
      _rng = Math.random;
      _seed = null;
    } else {
      _seed = seed;
      _rng = makeRng(seed);
    }
  }

  function next() { return _rng(); }

  function randInt(min, max) {
    // inclusive
    return Math.floor(_rng() * (max - min + 1)) + min;
  }

  function randFloat(min, max) {
    return _rng() * (max - min) + min;
  }

  function chance(p) { return _rng() < p; }

  function pick(arr) {
    if (!arr || !arr.length) return undefined;
    return arr[Math.floor(_rng() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(_rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function sample(arr, n) {
    return shuffle(arr).slice(0, n);
  }

  return { setSeed, next, randInt, randFloat, chance, pick, shuffle, sample };
})();
