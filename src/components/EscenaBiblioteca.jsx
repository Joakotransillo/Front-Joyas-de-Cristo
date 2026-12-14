import { useId } from 'react';

// Ilustración de cada categoría de la biblioteca y la videoteca (como las de especialidades).
// Las categorías se pueden crear y renombrar, así que la escena se elige por palabras del nombre;
// si no coincide ninguna, va una genérica de la sección. Se dibujan en 168×120 y son decorativas.

const fondo = (u, arriba, abajo) => (
  <>
    <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={arriba} />
        <stop offset="1" stopColor={abajo} />
      </linearGradient>
    </defs>
    <rect width="168" height="120" fill={`url(#${u}c)`} />
  </>
);

const destello = (x, y, r, color) => (
  <path d={`M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z`} fill={color} />
);

const ESCENAS = {
  // Curso de lectura: libro abierto sobre la mesa, con una taza.
  lectura: (u) => (
    <>
      {fondo(u, '#F6D9B4', '#FCF0DF')}
      <circle cx="128" cy="30" r="22" fill="#FFF6E2" opacity=".7" />
      <circle cx="128" cy="30" r="12" fill="#FFF6E2" />
      {destello(30, 28, 6, '#E3A34B')}
      {destello(48, 16, 4, '#E8B86E')}
      {destello(112, 52, 4, '#E8B86E')}
      <rect y="92" width="168" height="28" fill="#C88B57" />
      <rect y="92" width="168" height="4" fill="#A9703F" />
      <path d="M30 90c20-7 40-5 54 3 14-8 34-10 54-3V64l-4-2v24c-16-5-34-3-50 4-16-7-34-9-50-4V62l-4 2z" fill="#1F5A43" />
      <path d="M84 88c-14-8-30-9-46-4V60c16-4 32-3 46 5z" fill="#FFFDF8" />
      <path d="M84 88c14-8 30-9 46-4V60c-16-4-32-3-46 5z" fill="#FFFFFF" />
      <path d="M84 65v23" stroke="#E2D5BD" strokeWidth="1.5" />
      <g stroke="#D9C9AC" strokeWidth="1.4" strokeLinecap="round" fill="none">
        <path d="M45 67q16-3 32 1M45 72q16-3 32 1M45 77q16-3 32 1M45 82q10-2 20 0" />
        <path d="M91 68q16-4 32-1M91 73q16-4 32-1M91 78q16-4 32-1" />
      </g>
      <rect x="142" y="74" width="14" height="18" rx="3" fill="#D9792B" />
      <path d="M156 78h2.5a4 4 0 010 8H156" stroke="#D9792B" strokeWidth="2.5" fill="none" />
      <path d="M146 70q-3-4 0-8M152 70q-3-4 0-8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".9" />
    </>
  ),
  // Manuales: pila de libros con una brújula y una soga.
  manuales: (u) => (
    <>
      {fondo(u, '#D3E6D7', '#EEF5EF')}
      <path d="M0 74q30-18 58-6t56-4 54 2v54H0z" fill="#C3DACA" />
      <rect y="102" width="168" height="18" fill="#A9C8B2" />
      <rect x="34" y="90" width="84" height="12" rx="2" fill="#3E6E8E" />
      <rect x="112" y="92" width="5" height="8" fill="#F3EFE4" />
      <rect x="40" y="94" width="30" height="2" rx="1" fill="#fff" opacity=".5" />
      <rect x="42" y="78" width="74" height="12" rx="2" fill="#D9792B" />
      <rect x="44" y="80" width="5" height="8" fill="#F3EFE4" />
      <rect x="80" y="82" width="26" height="2" rx="1" fill="#fff" opacity=".5" />
      <rect x="38" y="66" width="80" height="12" rx="2" fill="#1F5A43" />
      <rect x="112" y="68" width="5" height="8" fill="#F3EFE4" />
      <rect x="46" y="70" width="34" height="2" rx="1" fill="#fff" opacity=".45" />
      <circle cx="78" cy="53" r="12" fill="#F3EFE4" stroke="#8A5A33" strokeWidth="3" />
      <path d="M78 44l3.4 9h-6.8z" fill="#B23A35" />
      <path d="M78 62l3.4-9h-6.8z" fill="#5E6963" />
      <circle cx="78" cy="53" r="1.8" fill="#8A5A33" />
      <rect x="76" y="38" width="4" height="4" rx="1" fill="#8A5A33" />
      <g fill="none" stroke="#B8915F" strokeWidth="3">
        <ellipse cx="142" cy="96" rx="16" ry="6" />
        <ellipse cx="142" cy="92" rx="13" ry="5" />
        <ellipse cx="142" cy="88" rx="10" ry="4" />
      </g>
      <path d="M126 96q-8 6-18 6" stroke="#B8915F" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  // Cuadernillos de clase: cuaderno con los colores de las seis clases y un lápiz.
  cuadernillos: (u) => (
    <>
      {fondo(u, '#D7E3F4', '#F1F5FB')}
      <rect x="50" y="16" width="70" height="92" rx="5" fill="#2B4C88" />
      <rect x="56" y="16" width="64" height="92" rx="4" fill="#fff" />
      <g fill="none" stroke="#9AA6B8" strokeWidth="2">
        {[26, 38, 50, 62, 74, 86, 98].map((y) => <path key={y} d={`M51 ${y}h9`} />)}
      </g>
      <rect x="66" y="26" width="44" height="6" rx="3" fill="#2B4C88" opacity=".85" />
      <g stroke="#DCE3EE" strokeWidth="1.5">
        <path d="M66 42h44M66 50h44M66 58h34" />
      </g>
      {['#3B5BA9', '#B23A35', '#2E7D46', '#4F8A9A', '#7A4E8C', '#C9A227'].map((color, indice) => (
        <circle key={color} cx={70 + (indice % 3) * 14} cy={74 + Math.floor(indice / 3) * 14} r="5.5" fill={color} />
      ))}
      <g transform="rotate(32 136 70)">
        <rect x="131" y="34" width="10" height="56" rx="2" fill="#E8B23A" />
        <rect x="131" y="34" width="10" height="7" rx="2" fill="#E59AA0" />
        <rect x="131" y="40" width="10" height="3" fill="#B7BDC6" />
        <path d="M131 90h10l-5 11z" fill="#F3D9B1" />
        <path d="M134.5 97.5h3l-1.5 3.5z" fill="#3A3A3A" />
      </g>
    </>
  ),
  // Especialidades: banda con parches cosidos.
  especialidades: (u) => (
    <>
      {fondo(u, '#EFE7D6', '#FAF6EE')}
      <path d="M38 -6l40 0 54 132-40 0z" fill="#2E7D46" />
      <path d="M44 -6l4 0 54 132-4 0zM68 -6l4 0 54 132-4 0z" fill="#fff" opacity=".18" />
      {[
        [66, 22, '#D9792B', '#FFF3DF'],
        [82, 54, '#3E6E8E', '#E3EEF6'],
        [98, 88, '#B23A35', '#FBE7E3']
      ].map(([x, y, color, claro]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="13" fill={color} />
          <circle cx={x} cy={y} r="10" fill={claro} />
          <circle cx={x} cy={y} r="11.5" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2 1.6" />
        </g>
      ))}
      <path d="M66 15l2 4.2 4.6.5-3.4 3.1 1 4.6-4.2-2.4-4.2 2.4 1-4.6-3.4-3.1 4.6-.5z" fill="#D9792B" />
      <path d="M76 54l6-6 6 6-6 6z" fill="#3E6E8E" />
      <path d="M98 82c4 4 6 7 0 12-6-5-4-8 0-12z" fill="#B23A35" />
      <g transform="translate(132 34)">
        <path d="M0-14l12 7v14L0 14l-12-7V-7z" fill="#7A4E8C" />
        <path d="M0-10l8.6 5v10L0 10l-8.6-5V-5z" fill="#F1E6F5" />
        <circle r="4" fill="#7A4E8C" />
      </g>
      <g transform="translate(140 84)">
        <circle r="12" fill="#C9A227" />
        <circle r="9" fill="#FFF6D6" />
        <path d="M-4 3l4-8 4 8z" fill="#C9A227" />
      </g>
    </>
  ),
  // Elena de White: libro antiguo abierto, pluma en el tintero y una vela.
  elena: (u) => (
    <>
      {fondo(u, '#E9D9BD', '#F7EFE0')}
      <circle cx="132" cy="40" r="26" fill="#FFF4D6" opacity=".7" />
      <rect y="94" width="168" height="26" fill="#8A5A33" />
      <rect y="94" width="168" height="4" fill="#6E4526" />
      <path d="M22 92c20-7 38-6 52 2 14-8 32-9 52-2V66l-4-2v24c-16-5-32-4-48 3-16-7-32-8-48-3V64l-4 2z" fill="#6B3A22" />
      <path d="M74 90c-14-8-28-9-44-4V62c16-4 30-3 44 5z" fill="#F6ECD6" />
      <path d="M74 90c14-8 28-9 44-4V62c-16-4-30-3-44 5z" fill="#FAF2E1" />
      <g stroke="#CDB894" strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M36 70q14-3 30 1M36 75q14-3 30 1M36 80q14-3 30 1M36 85q8-2 16 0" />
        <path d="M82 71q14-4 30-1M82 76q14-4 30-1M82 81q14-4 30-1" />
      </g>
      <rect x="120" y="82" width="16" height="12" rx="3" fill="#2E3440" />
      <rect x="122" y="79" width="12" height="4" rx="1.5" fill="#3E4656" />
      <path d="M128 82c6-14 14-26 26-36-4 12-12 26-24 37z" fill="#FFFDF6" stroke="#CDB894" strokeWidth="1" />
      <path d="M129 82l20-30" stroke="#CDB894" strokeWidth="1" />
      <rect x="146" y="66" width="10" height="28" rx="2" fill="#FFF8EA" />
      <path d="M151 66v-4" stroke="#3A3A3A" strokeWidth="1.2" />
      <path d="M151 62c-4-4-3-9 0-13 3 4 4 9 0 13z" fill="#F08A24" />
      <path d="M151 61c-2-2-1.5-5 0-7 1.5 2 2 5 0 7z" fill="#FFD166" />
      <ellipse cx="151" cy="94" rx="9" ry="2" fill="#000" opacity=".15" />
    </>
  ),
  // Ideales: la bandera del club, el pañuelo y el pergamino del Voto y la Ley.
  ideales: (u) => (
    <>
      {fondo(u, '#D3E6F3', '#F0F7FC')}
      <path d="M0 76l34-22 26 14 34-28 38 30 36-18v68H0z" fill="#A9C6DA" opacity=".6" />
      <path d="M0 98q84-12 168 0v22H0z" fill="#8FBF8F" />
      <rect x="30" y="14" width="4" height="90" rx="2" fill="#8D99A6" />
      <circle cx="32" cy="13" r="3.5" fill="#C9A227" />
      <path d="M34 18c14-4 24 4 38 0s18-2 26 2v30c-8-4-14-6-26-2s-24-4-38 0z" fill="#1F5A43" />
      <path d="M66 26l10 16H56z" fill="#fff" />
      <path d="M66 32l5 8H61z" fill="#B23A35" />
      <ellipse cx="32" cy="104" rx="12" ry="3" fill="#000" opacity=".12" />
      <path d="M92 70h56l-28 30z" fill="#E0B11E" />
      <path d="M92 70h56l-4 5H96z" fill="#C9971A" />
      <circle cx="120" cy="80" r="5" fill="#8A5A33" />
      <circle cx="120" cy="80" r="2.2" fill="#E8C98E" />
      <g transform="rotate(-8 132 50)">
        <rect x="108" y="34" width="46" height="30" rx="2" fill="#FBF3E0" />
        <rect x="104" y="31" width="6" height="36" rx="3" fill="#E7D3A8" />
        <rect x="152" y="31" width="6" height="36" rx="3" fill="#E7D3A8" />
        <g stroke="#B89F70" strokeWidth="1.3" strokeLinecap="round">
          <path d="M114 42h34M114 48h34M114 54h24" />
        </g>
      </g>
    </>
  ),
  // Genérica de libros: un estante.
  estante: (u) => (
    <>
      {fondo(u, '#EDE3D3', '#F8F2E8')}
      <rect x="14" y="98" width="140" height="6" rx="2" fill="#8A5A33" />
      <rect x="14" y="54" width="140" height="6" rx="2" fill="#8A5A33" />
      {[
        [22, 26, 10, '#1F5A43'], [33, 22, 8, '#D9792B'], [42, 30, 12, '#3E6E8E'], [55, 24, 9, '#B23A35'],
        [66, 28, 10, '#7A4E8C'], [100, 22, 9, '#C9A227'], [110, 28, 12, '#2E7D46'], [123, 24, 8, '#3B5BA9']
      ].map(([x, alto, ancho, color]) => (
        <g key={x}>
          <rect x={x} y={54 - alto} width={ancho} height={alto} rx="1.5" fill={color} />
          <rect x={x + 2} y={54 - alto + 5} width={ancho - 4} height="2" fill="#fff" opacity=".35" />
        </g>
      ))}
      <g transform="rotate(-14 86 54)">
        <rect x="80" y="30" width="10" height="24" rx="1.5" fill="#5C6B2E" />
      </g>
      {[
        [24, 32, 11, '#D9792B'], [36, 26, 9, '#3E6E8E'], [46, 34, 12, '#1F5A43'], [60, 28, 10, '#C9A227'],
        [112, 30, 11, '#B23A35'], [124, 26, 9, '#7A4E8C'], [134, 32, 12, '#3B5BA9']
      ].map(([x, alto, ancho, color]) => (
        <g key={'b' + x}>
          <rect x={x} y={98 - alto} width={ancho} height={alto} rx="1.5" fill={color} />
          <rect x={x + 2} y={98 - alto + 6} width={ancho - 4} height="2" fill="#fff" opacity=".35" />
        </g>
      ))}
      <rect x="80" y="84" width="16" height="14" rx="3" fill="#C88B57" />
      <path d="M88 84c-8-6-10-14-4-18 2 6 4 8 4 18zM88 84c6-8 12-10 14-6-4 2-8 4-14 6zM88 84c-2-10 2-16 6-16 0 6-2 10-6 16z" fill="#2E7D46" />
    </>
  ),
  // Técnicas al aire libre: carpa y fogata al atardecer.
  aireLibre: (u) => (
    <>
      {fondo(u, '#F8BE8C', '#FDE7CF')}
      <circle cx="120" cy="44" r="16" fill="#FFE2A8" />
      <path d="M0 78l30-24 22 14 30-30 34 30 20-12 32 22v42H0z" fill="#B48A86" opacity=".55" />
      <path d="M0 86l26-14 30 10 34-20 38 22 40-12v48H0z" fill="#7F9C84" />
      <path d="M0 96q84-10 168 0v24H0z" fill="#56795A" />
      <path d="M34 100l24-40 24 40z" fill="#D9792B" />
      <path d="M58 60l24 40H70z" fill="#B05F1E" />
      <path d="M52 100l6-16 6 16z" fill="#4A2A12" />
      <path d="M58 60v-6" stroke="#6B4A2A" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="122" cy="104" rx="16" ry="3" fill="#000" opacity=".15" />
      <path d="M110 104l24-6M110 98l24 6" stroke="#7A4A26" strokeWidth="4" strokeLinecap="round" />
      <path d="M122 98c-8-6-6-14 0-22 2 6 8 8 8 14 0 5-3 8-8 8z" fill="#F08A24" />
      <path d="M122 98c-4-3-3-8 0-12 1 3 4 5 4 8 0 3-2 4-4 4z" fill="#FFD166" />
      {destello(146, 22, 3, '#fff')}
      {destello(28, 30, 2.5, '#fff')}
    </>
  ),
  // Himnos y orden cerrado: bandera en el mástil y notas musicales.
  himnos: (u) => (
    <>
      {fondo(u, '#CBE2F5', '#EEF6FC')}
      <g fill="#fff" opacity=".9">
        <ellipse cx="130" cy="24" rx="16" ry="5" />
        <ellipse cx="140" cy="20" rx="10" ry="5" />
      </g>
      <path d="M0 100q84-10 168 0v20H0z" fill="#8FBF8F" />
      <rect x="46" y="18" width="4" height="86" rx="2" fill="#8D99A6" />
      <circle cx="48" cy="17" r="3.5" fill="#C9A227" />
      <path d="M50 22c14-4 24 4 38 0s18-2 26 2v30c-8-4-14-6-26-2s-24-4-38 0z" fill="#1F5A43" />
      <path d="M50 22c14-4 24 4 38 0s18-2 26 2v6c-8-4-14-6-26-2s-24-4-38 0z" fill="#fff" opacity=".18" />
      <path d="M82 30l10 16H72z" fill="#fff" />
      <path d="M82 36l5 8H77z" fill="#B23A35" />
      <ellipse cx="48" cy="104" rx="12" ry="3" fill="#000" opacity=".12" />
      <g fill="#3E6E8E">
        <path d="M126 72v-26l18-5v24" stroke="#3E6E8E" strokeWidth="2.4" fill="none" />
        <ellipse cx="122" cy="73" rx="5" ry="3.6" />
        <ellipse cx="140" cy="66" rx="5" ry="3.6" />
        <path d="M150 92V78" stroke="#3E6E8E" strokeWidth="2.2" />
        <ellipse cx="146.5" cy="93" rx="4.2" ry="3" />
        <path d="M150 78q6 2 6 8" stroke="#3E6E8E" strokeWidth="2" fill="none" />
      </g>
    </>
  ),
  // Biblia e historias: Biblia abierta que ilumina.
  biblia: (u) => (
    <>
      {fondo(u, '#2E3B5E', '#56668F')}
      <g fill="#FFE7A3" opacity=".22">
        <path d="M84 70L40 0h22z" />
        <path d="M84 70L76 0h16z" />
        <path d="M84 70l22-70h22z" />
      </g>
      {destello(30, 26, 4, '#FFF2C7')}
      {destello(140, 34, 5, '#FFF2C7')}
      {destello(122, 14, 3, '#FFF2C7')}
      <circle cx="28" cy="70" r="1.4" fill="#fff" />
      <circle cx="150" cy="70" r="1.4" fill="#fff" />
      <path d="M30 98c20-7 38-6 54 2 16-8 34-9 54-2V72l-4-2v24c-18-5-34-4-50 3-16-7-32-8-50-3V70l-4 2z" fill="#7A2E2B" />
      <path d="M84 96c-14-8-30-9-46-4V68c16-4 32-3 46 5z" fill="#FFF8E7" />
      <path d="M84 96c14-8 30-9 46-4V68c-16-4-32-3-46 5z" fill="#FFFDF4" />
      <path d="M38 92c16-5 32-4 46 4 14-8 30-9 46-4" stroke="#D9B45A" strokeWidth="1.4" fill="none" />
      <g stroke="#E3D3AE" strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M45 75q16-3 32 1M45 80q16-3 32 1M45 85q16-3 32 1" />
        <path d="M91 76q16-4 32-1M91 81q16-4 32-1M91 86q16-4 32-1" />
      </g>
      <path d="M100 70v34l3-3 3 3V70z" fill="#B23A35" />
    </>
  ),
  // Recuerdos del club: fotos colgadas de un hilo.
  recuerdos: (u) => (
    <>
      {fondo(u, '#F4E2DA', '#FBF3EF')}
      <path d="M-4 22q88 26 176 0" stroke="#8A5A33" strokeWidth="1.6" fill="none" />
      {[
        [30, 30, -8, '#9CC3E6', '#6E9E73'],
        [84, 38, 4, '#F8C79A', '#B97A4A'],
        [138, 30, 9, '#BFD8C4', '#3E6E8E']
      ].map(([x, y, giro, cielo, suelo]) => (
        <g key={x} transform={`rotate(${giro} ${x} ${y})`}>
          <rect x={x - 22} y={y} width="44" height="52" rx="2" fill="#fff" />
          <rect x={x - 18} y={y + 4} width="36" height="34" fill={cielo} />
          <path d={`M${x - 18} ${y + 30}l10-10 8 6 10-12 8 10v12h-36z`} fill={suelo} />
          <circle cx={x + 10} cy={y + 12} r="3.5" fill="#FFF3C4" />
          <rect x={x - 3} y={y - 6} width="6" height="12" rx="1.5" fill="#C88B57" />
        </g>
      ))}
      <path d="M0 108h168v12H0z" fill="#EAD4C9" />
    </>
  ),
  // Genérica de videos: pantalla con botón de play y claqueta.
  cine: (u) => (
    <>
      {fondo(u, '#E2DEF0', '#F4F2FA')}
      <rect x="30" y="20" width="92" height="62" rx="8" fill="#2E3440" />
      <rect x="36" y="26" width="80" height="50" rx="4" fill="#5B6B8C" />
      <circle cx="76" cy="51" r="14" fill="#fff" opacity=".92" />
      <path d="M71 43v16l13-8z" fill="#D9792B" />
      <rect x="66" y="82" width="20" height="8" fill="#2E3440" />
      <rect x="52" y="90" width="48" height="5" rx="2.5" fill="#2E3440" />
      <g transform="rotate(-10 132 88)">
        <rect x="112" y="82" width="40" height="26" rx="3" fill="#2E3440" />
        <rect x="112" y="72" width="40" height="9" rx="2" fill="#F3EFE4" />
        <path d="M118 72l-4 9M128 72l-4 9M138 72l-4 9M148 72l-4 9" stroke="#2E3440" strokeWidth="4" />
        <rect x="117" y="90" width="20" height="3" rx="1.5" fill="#fff" opacity=".5" />
      </g>
    </>
  )
};

const sinAcentos = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Qué ilustración le toca a una categoría, según su sección y su nombre. */
export function escenaDeCategoria(categoria) {
  const nombre = sinAcentos(categoria?.nombre);
  if (categoria?.seccion === 'VIDEOS') {
    if (/aire libre|tecnica|nudo|campa|acamp/.test(nombre)) return 'aireLibre';
    if (/himno|orden|marcha|cancion|musica/.test(nombre)) return 'himnos';
    if (/biblia|biblic|historia|devoc/.test(nombre)) return 'biblia';
    if (/recuerdo|salida|foto|investidura/.test(nombre)) return 'recuerdos';
    return 'cine';
  }
  if (/lectura|lectur/.test(nombre)) return 'lectura';
  if (/elena|white|profecia/.test(nombre)) return 'elena';
  if (/ideal|voto|\bley\b|orden|himno/.test(nombre)) return 'ideales';
  if (/biblia|biblic|devoc|matutina/.test(nombre)) return 'biblia';
  if (/aire libre|acamp|campa/.test(nombre)) return 'aireLibre';
  if (/manual|guia|tecnica|nudo/.test(nombre)) return 'manuales';
  if (/cuadernillo|clase|tarjeta/.test(nombre)) return 'cuadernillos';
  if (/especialidad/.test(nombre)) return 'especialidades';
  return 'estante';
}

export default function EscenaBiblioteca({ categoria, className = '' }) {
  const u = 'bib' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const dibujar = ESCENAS[escenaDeCategoria(categoria)];
  return (
    <svg className={className} viewBox="0 0 168 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {dibujar(u)}
    </svg>
  );
}
