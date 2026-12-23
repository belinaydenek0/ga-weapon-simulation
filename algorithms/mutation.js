// Swap Mutation: iki rastgele gen yer değiştirir.
export function swapMutation(order, rng) {
  const a = [...order];
  const i = Math.floor(rng() * a.length);
  let j = Math.floor(rng() * a.length);
  if (i === j) j = (j + 1) % a.length;
  [a[i], a[j]] = [a[j], a[i]];
  return a;
}

// Insert Mutation: bir geni başka bir konuma taşır.
export function insertMutation(order, rng) {
  const a = [...order];
  const i = Math.floor(rng() * a.length);
  const j = Math.floor(rng() * a.length);
  const [g] = a.splice(i, 1);
  a.splice(j, 0, g);
  return a;
}