// Tournament Selection: k birey rastgele seçilir, en iyisi ebeveyn olur.
export function tournamentSelect(scored, k, rng) {
  let best = null;
  for (let i = 0; i < k; i++) {
    const cand = scored[Math.floor(rng() * scored.length)];
    if (!best || cand.fit > best.fit) best = cand;
  }
  return best;
}