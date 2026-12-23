// Order Crossover (OX) — permütasyon problemleri için standart yöntem.
export function orderCrossover(p1, p2, rng) {
  const n = p1.length;
  let a = Math.floor(rng() * n);
  let b = Math.floor(rng() * n);
  if (a > b) [a, b] = [b, a];

  const child = new Array(n).fill(-1);
  const used = new Set();
  for (let i = a; i <= b; i++) {
    child[i] = p1[i];
    used.add(p1[i]);
  }
  let idx = (b + 1) % n;
  for (let k = 0; k < n; k++) {
    const g = p2[(b + 1 + k) % n];
    if (!used.has(g)) {
      child[idx] = g;
      used.add(g);
      idx = (idx + 1) % n;
    }
  }
  return child;
}