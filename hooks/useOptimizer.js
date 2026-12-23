import { useRef, useState, useCallback } from 'react';
import { createGeneticAlgorithm } from '../algorithms/geneticAlgorithm.js';

const EMPTY = {
  running: false,
  done: false,
  generation: 0,
  history: [],
  result: null,
};

export function useOptimizer() {
  const [state, setState] = useState(EMPTY);
  const gaRef = useRef(null);
  const rafRef = useRef(null);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setState((s) => ({ ...s, running: false }));
  }, []);

  const start = useCallback(({ tasks, ctx, params, seed }) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const ga = createGeneticAlgorithm({ tasks, ctx, params, seed });
    gaRef.current = ga;
    setState({ ...EMPTY, running: true, history: [] });

    const loop = () => {
      const t0 = performance.now();
      // 12ms'lik dilimlerde nesil ilerlet (UI donmasın)
      while (!ga.isDone() && performance.now() - t0 < 12) {
        ga.step();
      }
      const h = ga.history.slice();
      if (ga.isDone()) {
        const res = ga.result();
        setState({
          running: false,
          done: true,
          generation: res.generations,
          history: h,
          result: res,
        });
        rafRef.current = null;
        return;
      }
      setState({
        running: true,
        done: false,
        generation: ga.getGeneration(),
        history: h,
        result: null,
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const reset = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    gaRef.current = null;
    setState(EMPTY);
  }, []);

  return { ...state, start, stop, reset };
}