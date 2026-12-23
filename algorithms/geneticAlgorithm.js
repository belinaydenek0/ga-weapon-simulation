import { mulberry32 } from '../utils/random.js';
import { randomChromosome, repairOrder, isValidOrder } from './chromosome.js';
import { orderMetrics } from './fitness.js';
import { tournamentSelect } from './selection.js';
import { orderCrossover } from './crossover.js';
import { swapMutation } from './mutation.js';

export function createGeneticAlgorithm({ tasks, ctx, params, seed }) {
  const rng = mulberry32(seed >>> 0);
  const n = tasks.length;
  const deps = ctx.deps;

  const evaluate = (order) => orderMetrics(order, ctx);

  // 1) Başlangıç popülasyonu (onarılmış)
  let population = [];
  for (let i = 0; i < params.populationSize; i++) {
    population.push(repairOrder(randomChromosome(n, rng), deps));
  }
  let scored = population.map((ch) => {
    const m = evaluate(ch);
    return { ch, fit: m.fitness, cost: m.cost, time: m.time };
  });

  let generation = 0;
  const history = [];
  const t0 = performance.now();

  function snapshot() {
    const fits = scored.map((s) => s.fit);
    return {
      best: Math.max(...fits),
      avg: fits.reduce((a, b) => a + b, 0) / fits.length,
      worst: Math.min(...fits),
    };
  }

  function record() {
    const s = snapshot();
    history.push({ generation, best: s.best, avg: s.avg });
    return s;
  }

  const initialSnapshot = record();

  function step() {
    scored.sort((a, b) => b.fit - a.fit);

    const eliteCount = Math.max(1, Math.floor(params.elitismRate * params.populationSize));
    const newPop = scored.slice(0, eliteCount).map((s) => [...s.ch]);

    while (newPop.length < params.populationSize) {
      const p1 = tournamentSelect(scored, params.tournamentSize, rng);
      const p2 = tournamentSelect(scored, params.tournamentSize, rng);
      let child = rng() < params.crossoverRate ? orderCrossover(p1.ch, p2.ch, rng) : [...p1.ch];
      if (rng() < params.mutationRate) child = swapMutation(child, rng);
      // Onarım: çaprazlama/mutasyon sonrası bağımlılıkları garanti et
      newPop.push(repairOrder(child, deps));
    }

    population = newPop;
    scored = population.map((ch) => {
      const m = evaluate(ch);
      return { ch, fit: m.fitness, cost: m.cost, time: m.time };
    });
    generation++;
    record();
    return generation;
  }

  function isDone() {
    return generation >= params.generations;
  }

  function result() {
    const sorted = [...scored].sort((a, b) => b.fit - a.fit);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    const fits = scored.map((s) => s.fit);
    const avgFit = fits.reduce((a, b) => a + b, 0) / fits.length;

    // Çeşitlilik: benzersiz kromozom oranı
    const uniq = new Set(scored.map((s) => s.ch.join(','))).size;
    const diversity = uniq / scored.length;

    // Geçerlilik oranı (onarım sonrası tüm bireyler geçerli olmalı)
    const validRatio = scored.filter((s) => isValidOrder(s.ch, deps)).length / scored.length;

    // Yakınsama nesli: final en iyi fitness'ın %99'una ilk ulaşılan nesil
    const finalBest = best.fit;
    const target = finalBest * 0.99;
    let convergenceGen = history.length - 1;
    for (let i = 0; i < history.length; i++) {
      if (history[i].best >= target) {
        convergenceGen = i;
        break;
      }
    }

    return {
      bestOrder: best.ch,
      bestCost: best.cost,
      bestTime: best.time,
      bestFitness: best.fit,
      worstFitness: worst.fit,
      avgFitness: avgFit,
      initialBestFitness: initialSnapshot.best,
      initialAvgFitness: initialSnapshot.avg,
      generations: generation,
      diversity,
      validRatio,
      convergenceGen,
      history,
      runtime: performance.now() - t0,
    };
  }

  return { step, isDone, result, getGeneration: () => generation, history };
}

// Karşılaştırma ekranı için senkron tam çalıştırma
export function runFullGA({ tasks, ctx, params, seed }) {
  const ga = createGeneticAlgorithm({ tasks, ctx, params, seed });
  while (!ga.isDone()) ga.step();
  return ga.result();
}