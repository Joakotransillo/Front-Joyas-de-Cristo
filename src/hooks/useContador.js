import { useEffect, useState } from 'react';

const quieto = () => typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Cuenta desde 0 hasta el valor al aparecer (una sola vez por valor), con freno suave al final.
 * Si la persona pidió menos movimiento, muestra el número de una.
 */
export default function useContador(valor, duracion = 1100) {
  const destino = Number(valor) || 0;
  const [actual, setActual] = useState(() => (quieto() ? destino : 0));

  useEffect(() => {
    if (quieto() || destino === 0) {
      setActual(destino);
      return undefined;
    }
    let cuadro;
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - inicio) / duracion);
      const suave = 1 - (1 - t) ** 3;
      setActual(Math.round(destino * suave));
      if (t < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [destino, duracion]);

  return actual;
}
