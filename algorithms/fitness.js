/**
 * TOPLAM MALİYET HESABI (açık tanım):
 *
 *   TotalCost(order) = Σ_k  cost[o_k] * (1 + 0.02 * k)        // konum ağırlıklı görev maliyeti
 *                    + Σ_k  trans[o_k][o_{k+1}] * 10          // ardışık görevler arası hazırlık maliyeti
 *
 * - İlk terim: geç tamamlanan görevler, tüm sonraki işlemleri geciktirdiği için
 *   pozisyonla doğrusal artan bir ceza taşır (0.02 katsayısı).
 * - İkinci terim: iki görev arası geçişte oluşan soyut kurulum maliyeti.
 *   Bu terim sayesinde SIRALAMA gerçekten önemlidir; salt topological sort optimal değildir.
 *
 *   TotalTime(order) = Σ_k time[o_k] + Σ_k trans[o_k][o_{k+1}] * 0.5
 *
 *   Fitness = 1 / (1 + TotalCost)      → yüksek fitness = düşük maliyet (daha iyi)
 */
export function orderMetrics(order, ctx) {
  const { costs, times, trans } = ctx;
  let cost = 0;
  let time = 0;
  for (let k = 0; k < order.length; k++) {
    const g = order[k];
    cost += costs[g] * (1 + 0.02 * k);
    time += times[g];
    if (k < order.length - 1) {
      const t = trans[g][order[k + 1]];
      cost += t * 10;
      time += t * 0.5;
    }
  }
  return { cost, time, fitness: 1 / (1 + cost) };
}