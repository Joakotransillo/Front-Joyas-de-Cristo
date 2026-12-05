import { Award, Briefcase, Church, CookingPot, FlaskConical, HandHeart, Leaf, Medal, Palette, Sprout, Tent } from 'lucide-react';

// Datos visuales de cada categoría del manual. El nombre y el color vienen del servidor;
// acá quedan el ícono (para las que no tienen foto del parche) y un color de respaldo.
const CATEGORIAS = {
  AD: { color: '#1F3F7A', Icono: HandHeart },
  HM: { color: '#2C78AD', Icono: Palette },
  AA: { color: '#7A4E2A', Icono: Sprout },
  AM: { color: '#2A5BD7', Icono: Church },
  AP: { color: '#B23A35', Icono: Briefcase },
  AR: { color: '#2E7D46', Icono: Tent },
  CS: { color: '#6B46A8', Icono: FlaskConical },
  EN: { color: '#5E6670', Icono: Leaf },
  HD: { color: '#E0B11E', Icono: CookingPot },
  ME: { color: '#2F2B3A', Icono: Award }
};

const RESPALDO = { color: '#5E6670', Icono: Medal };

function luminancia(hex) {
  const limpio = String(hex || '').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(limpio)) return 0;
  const [r, g, b] = [0, 2, 4].map((inicio) => {
    const canal = parseInt(limpio.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Color de la categoría, su ícono y con qué color escribir encima (blanco, o tinta en los colores claros como el amarillo). */
export function temaDeCategoria({ sigla, color } = {}) {
  const base = CATEGORIAS[sigla] || RESPALDO;
  const fondo = color || base.color;
  const claro = luminancia(fondo) > 0.35;
  return {
    color: fondo,
    Icono: base.Icono,
    texto: claro ? '#3D2E00' : '#FFFFFF',
    // Para dibujar sobre blanco (ícono, código): en los colores claros se oscurece para que se lea.
    tinta: claro ? `color-mix(in srgb, ${fondo} 55%, #3D2E00)` : fondo
  };
}

/** El tema de la categoría de una especialidad, con los campos que manda el servidor. */
export function temaDeEspecialidad(especialidad = {}) {
  return temaDeCategoria({ sigla: especialidad.categoria_sigla, color: especialidad.categoria_color });
}
