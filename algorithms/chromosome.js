// Kromozom = görev indekslerinin permütasyonu.
// Bağımlılık kısıtlarını ihlal eden sıralamalar topological "onarım" ile düzeltilir.

export function randomChromosome(n, rng) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Verilen permütasyonu bağımlılıklara uygun hale getirir.
 * Her adımda, tüm önkoşulları sağlanmış ilk geni seçer (kromozomdaki sıraya saygı duyar).
 * Böylece çaprazlama/mutasyon sonrası bile her zaman GEÇERLİ bir sıralama elde edilir.
 */
export function repairOrder(order, deps) {
  const placed = new Set();
  const remaining = [...order];
  const result = [];
  while (remaining.length) {
    let pick = -1;
    for (let i = 0; i < remaining.length; i++) {
      const g = remaining[i];
      if (deps[g].every((d) => placed.has(d))) {
        pick = i;
        break;
      }
    }
    if (pick === -1) {
      // Teorik olarak ulaşılmaz (DAG garantisi) — güvenlik ağı.
      for (const g of remaining) {
        result.push(g);
        placed.add(g);
      }
      break;
    }
    const g = remaining.splice(pick, 1)[0];
    result.push(g);
    placed.add(g);
  }
  return result;
}

export function isValidOrder(order, deps) {
  const seen = new Set();
  for (const g of order) {
    if (!deps[g].every((d) => seen.has(d))) return false;
    seen.add(g);
  }
  return true;
}