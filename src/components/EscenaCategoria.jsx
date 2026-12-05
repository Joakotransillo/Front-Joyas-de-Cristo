import { useId } from 'react';

// Ilustración de cada categoría de especialidades (no hay fotos oficiales).
// Se dibujan en 168×120 y se recortan para llenar el espacio que les toque.
// Es decorativa: los lectores de pantalla la ignoran.
const ESCENAS = {
  AD: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#B9CEEC" />
      <stop offset="1" stopColor="#EEF3FA" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <g fill="#fff" opacity=".9">
      <ellipse cx="34" cy="22" rx="16" ry="5" />
      <ellipse cx="44" cy="18" rx="10" ry="5" />
      <ellipse cx="132" cy="34" rx="12" ry="4" />
      </g>
      <path d="M0 80h10v-10l6-5 6 5v10h8v-14h12v14h6v-8l7-6 7 6v8h20v-12l8-6 8 6v12h14v-16h10v16h12v-9l6-5 6 5v9h14v8H0z" fill="#A6BCE0" />
      <path d="M0 86q84-8 168 0v34H0z" fill="#D5DFEF" />
      <path d="M0 102q84-6 168 2v16H0z" fill="#C3D1E8" />
      <path d="M8 100l22-34 22 34z" fill="#3E63A6" />
      <path d="M30 66l22 34H38z" fill="#2B4C88" />
      <path d="M26 100l4-14 4 14z" fill="#1F3F7A" />
      <ellipse cx="92" cy="104" rx="42" ry="4.5" fill="#1F3F7A" opacity=".18" />
      <path d="M50 86h18v18H50z" fill="#BF9564" />
      <path d="M50 86l6-3h18l-6 3z" fill="#D6B486" />
      <path d="M68 72h36v32H68z" fill="#C9A273" />
      <path d="M104 72l12-6v32l-12 6z" fill="#A47C4C" />
      <path d="M68 72l12-6h36l-12 6z" fill="#DDBD90" />
      <path d="M84 72h4v32h-4z" fill="#E8D3AC" />
      <path d="M84 72l12-6h4l-12 6z" fill="#EFDFC0" />
      <path d="M74 50h26v22H74z" fill="#D2AC7C" />
      <path d="M100 50l9-5v22l-9 5z" fill="#AD8554" />
      <path d="M74 50l9-5h26l-9 5z" fill="#E4C69C" />
      <path d="M87 67c-7-4.5-8.5-9.5-4.5-12 2-1.3 4.5-.3 4.5 2 0-2.3 2.5-3.3 4.5-2 4 2.5 2.5 7.5-4.5 12z" fill="#1F3F7A" />
      <rect x="122" y="76" width="18" height="28" rx="4" fill="#3E6FC2" />
      <rect x="135" y="76" width="5" height="28" rx="2" fill="#2B57A3" />
      <rect x="125" y="80" width="3" height="18" rx="1.5" fill="#fff" opacity=".45" />
      <rect x="127" y="71" width="8" height="6" rx="1.5" fill="#1F3F7A" />
      <path d="M108 22q4-3 8 0q3-2 6 0M120 14q3-2.5 6 0q2.5-2 5 0" stroke="#5B739E" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  HM: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#CBE5F6" />
      <stop offset="1" stopColor="#F1F8FD" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <rect x="110" y="30" width="50" height="3" fill="#8A5A33" />
      <rect x="114" y="18" width="8" height="12" rx="1.5" fill="#D9792B" />
      <rect x="126" y="14" width="7" height="16" rx="1.5" fill="#2E7D46" />
      <circle cx="146" cy="23" r="7" fill="#B23A35" />
      <path d="M140 21q6-3 12 2M141 26q6-4 11 0" stroke="#8E2A26" strokeWidth="1" fill="none" />
      <path d="M54 22l-16 84M54 22l16 84M54 22v82" stroke="#8A5A33" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 84h28" stroke="#6F4524" strokeWidth="3" />
      <rect x="80" y="32" width="3" height="42" fill="#000" opacity=".08" />
      <rect x="30" y="30" width="50" height="42" fill="#fff" stroke="#E6D3BC" strokeWidth="2" />
      <rect x="33" y="33" width="44" height="36" fill="#BFE0F5" />
      <circle cx="68" cy="42" r="5" fill="#F5C063" />
      <path d="M33 69l12-17 8 9 9-13 15 21z" fill="#2C78AD" />
      <path d="M45 52l-3 5 5-1z" fill="#fff" />
      <path d="M62 48l-3 5 5-1z" fill="#fff" />
      <path d="M33 69q22-7 44 0z" fill="#4F8A3C" />
      <rect x="28" y="72" width="54" height="4" rx="1" fill="#8A5A33" />
      <path d="M0 96h168v24H0z" fill="#B57F4F" />
      <rect x="0" y="96" width="168" height="4" fill="#CF9A68" />
      <path d="M0 108h168M60 100v20M128 100v20" stroke="#9A6A3E" strokeWidth="1.2" />
      <ellipse cx="130" cy="98" rx="15" ry="2.5" fill="#000" opacity=".15" />
      <path d="M122 72l-6-30" stroke="#8A5A33" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M116 42l-1.6-8" stroke="#2C78AD" strokeWidth="4" strokeLinecap="round" />
      <path d="M128 72l-1-34" stroke="#8A5A33" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M127 38l-.3-8" stroke="#D9792B" strokeWidth="4" strokeLinecap="round" />
      <path d="M134 72l6-28" stroke="#8A5A33" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M140 44l1.8-8" stroke="#B23A35" strokeWidth="4" strokeLinecap="round" />
      <path d="M118 68h26v26q0 4-4 4h-18q-4 0-4-4z" fill="#BFE3F4" opacity=".85" stroke="#2C78AD" strokeWidth="1.5" />
      <path d="M119 80h24" stroke="#7FB8DE" strokeWidth="1.5" />
      <rect x="121" y="72" width="3" height="20" rx="1.5" fill="#fff" opacity=".6" />
      <path d="M70 112c-10-6-2-16 14-16 16 0 22 6 18 11-3 3-8 1-10 4-2 4-8 6-22 1z" fill="#F3E4C8" stroke="#C9A273" strokeWidth="1.2" />
      <circle cx="80" cy="102" r="2.6" fill="#2C78AD" />
      <circle cx="88" cy="101" r="2.6" fill="#B23A35" />
      <circle cx="95" cy="103" r="2.6" fill="#F5C063" />
      <circle cx="76" cy="107" r="2.6" fill="#2E7D46" />
      <ellipse cx="90" cy="108" rx="2.6" ry="1.8" fill="#B57F4F" />
    </>
  ),
  AA: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F7DDB3" />
      <stop offset="1" stopColor="#FCF3E4" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <circle cx="40" cy="30" r="17" fill="#F5C063" opacity=".35" />
      <circle cx="40" cy="30" r="10" fill="#F0A83C" />
      <g fill="#fff" opacity=".85">
      <ellipse cx="84" cy="22" rx="14" ry="4" />
      <ellipse cx="92" cy="18" rx="8" ry="4" />
      </g>
      <path d="M0 62q30-14 60-6t60-4 48 6v14H0z" fill="#CDB68C" />
      <path d="M0 66v10M10 66v10M20 66v10M30 66v10M40 66v10M0 69h44" stroke="#6F4524" strokeWidth="1.6" />
      <path d="M112 50h32v22h-32z" fill="#9C5B33" />
      <path d="M134 50h10v22h-10z" fill="#7D4526" />
      <path d="M108 52l20-16 20 16z" fill="#5C3A1E" />
      <rect x="125" y="44" width="6" height="5" fill="#F3D9A8" />
      <rect x="120" y="58" width="12" height="14" fill="#5C3A1E" />
      <path d="M120 58l12 14M132 58l-12 14" stroke="#D9B98A" strokeWidth="1.2" />
      <rect x="148" y="42" width="12" height="30" fill="#C2B39C" />
      <path d="M148 42a6 6 0 0 1 12 0z" fill="#8F8270" />
      <path d="M148 52h12M148 62h12" stroke="#A89A84" />
      <rect x="155" y="42" width="5" height="30" fill="#A89A84" opacity=".6" />
      <path d="M0 72h168v48H0z" fill="#A9784A" />
      <path d="M84 72L-30 120h22zM84 72L10 120h20zM84 72L52 120h18zM84 72L94 120h18zM84 72L134 120h20zM84 72L176 120h22z" fill="#7A4E2A" />
      <path transform="translate(22 118) scale(1.4)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(44 98) scale(1)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(58 86) scale(0.7)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(66 118) scale(1.4)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(73 98) scale(1)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(77 86) scale(0.7)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(108 118) scale(1.4)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(100 98) scale(1)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(95 86) scale(0.7)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(148 118) scale(1.4)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(126 98) scale(1)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path transform="translate(112 86) scale(0.7)" d="M0 0c0-5 4-8 7-8-1 4-3 6-7 8zM0 0c0-4-3-6-6-6 1 3 3 5 6 6z" fill="#5E9A48" />
      <path d="M6 120q2-18 6-32M14 120q0-16-2-30M160 120q-2-16 2-28" stroke="#C99A4A" strokeWidth="1.6" fill="none" />
      <ellipse cx="12" cy="86" rx="2.4" ry="6" fill="#E2B25E" transform="rotate(14 12 86)" />
      <ellipse cx="12" cy="88" rx="2.4" ry="6" fill="#E2B25E" transform="rotate(-8 12 88)" />
      <ellipse cx="162" cy="90" rx="2.4" ry="6" fill="#E2B25E" transform="rotate(10 162 90)" />
    </>
  ),
  AM: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#C6D5F6" />
      <stop offset="1" stopColor="#F1F5FD" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <circle cx="84" cy="34" r="30" fill="#fff" opacity=".35" />
      <g fill="#fff" opacity=".9">
      <ellipse cx="28" cy="24" rx="14" ry="4.5" />
      <ellipse cx="36" cy="20" rx="8" ry="4" />
      <ellipse cx="140" cy="20" rx="12" ry="4" />
      </g>
      <path d="M0 76q42-18 84-8t84-6v58H0z" fill="#A6CB95" />
      <path d="M0 92q60-10 168 0v28H0z" fill="#7FB070" />
      <rect x="26" y="70" width="3" height="16" fill="#6F4524" />
      <circle cx="27.5" cy="64" r="11" fill="#4F8A3C" />
      <circle cx="24" cy="60" r="5.5" fill="#6FA85A" />
      <rect x="139" y="68" width="3" height="16" fill="#6F4524" />
      <circle cx="140.5" cy="62" r="12" fill="#4F8A3C" />
      <circle cx="137" cy="57" r="6" fill="#6FA85A" />
      <path d="M80 92h8l16 28H64z" fill="#EFE6CF" />
      <rect x="62" y="56" width="44" height="36" fill="#F7F8FC" />
      <rect x="92" y="56" width="14" height="36" fill="#DDE4F4" />
      <path d="M58 58l26-20v20z" fill="#2A5BD7" />
      <path d="M84 38l26 20H84z" fill="#1E44A8" />
      <rect x="78" y="22" width="12" height="18" fill="#F7F8FC" />
      <rect x="85" y="22" width="5" height="18" fill="#DDE4F4" />
      <path d="M76 24l8-12 8 12z" fill="#1E44A8" />
      <path d="M76 24l8-12v12z" fill="#2A5BD7" />
      <path d="M84 3v9M80.5 6.5h7" stroke="#C99A06" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="84" cy="31" r="2.6" fill="#2A5BD7" />
      <path d="M78 92v-14a6 6 0 0 1 12 0v14z" fill="#2A5BD7" />
      <path d="M84 72v20" stroke="#1E44A8" strokeWidth="1" />
      <path d="M67 78v-7a3 3 0 0 1 6 0v7zM95 78v-7a3 3 0 0 1 6 0v7z" fill="#8FB0F0" />
      <path d="M44 116v-11a4.5 4.5 0 0 1 9 0v11z" fill="#D9792B" />
      <circle cx="48.5" cy="96" r="4" fill="#8A5A33" />
      <path d="M56 116v-8a3.5 3.5 0 0 1 7 0v8z" fill="#2E7D46" />
      <circle cx="59.5" cy="101" r="3" fill="#E8B48A" />
      <path d="M114 116v-11a4.5 4.5 0 0 1 9 0v11z" fill="#B23A35" />
      <circle cx="118.5" cy="96" r="4" fill="#E8B48A" />
      <path d="M110 30q4-3 8 0q3-2 6 0M122 22q3-2.5 6 0q2.5-2 5 0" stroke="#5B6FA8" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  AP: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F7E1DE" />
      <stop offset="1" stopColor="#FCF2F0" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <defs>
      <pattern id={`${u}p`} width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1" fill="#C99A8A" />
      </pattern>
      </defs>
      <rect x="16" y="10" width="136" height="60" rx="3" fill="#E7C2B4" />
      <rect x="16" y="10" width="136" height="60" rx="3" fill={`url(#${u}p)`} />
      <rect x="16" y="70" width="136" height="3" fill="#000" opacity=".07" />
      <rect x="34" y="22" width="4" height="36" rx="1.5" fill="#9C6A3E" />
      <path d="M26 17h18v9H26z" fill="#6B7280" />
      <path d="M26 17h18v3H26z" fill="#9AA1AB" />
      <path d="M44 17l6-3v9l-6 3z" fill="#4B5260" />
      <path d="M58 24v32" stroke="#7D8590" strokeWidth="5" strokeLinecap="round" />
      <circle cx="58" cy="21" r="6.5" fill="#7D8590" />
      <rect x="56" y="13" width="4" height="7" fill="#E7C2B4" />
      <circle cx="58" cy="58" r="4.5" fill="#7D8590" />
      <circle cx="58" cy="58" r="2" fill="#E7C2B4" />
      <path d="M56.5 26v26" stroke="#A6ADB7" strokeWidth="1" />
      <path d="M72 24h36v10l-36 10z" fill="#B7BDC6" />
      <path d="M72 24h36v3H72z" fill="#D2D7DE" />
      <path d="M72 44l3-3 3 2 3-3 3 2 3-3 3 2 3-3 3 2 3-3 3 2 3-3" stroke="#8C939D" fill="none" strokeWidth="1" />
      <path d="M106 20h12a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-12z" fill="#B23A35" />
      <rect x="110" y="25" width="7" height="8" rx="2" fill="#E7C2B4" />
      <path d="M136 20v18" stroke="#B23A35" strokeWidth="6" strokeLinecap="round" />
      <path d="M134.5 22v14" stroke="#D45A54" strokeWidth="1.2" />
      <path d="M136 38v18" stroke="#9AA1AB" strokeWidth="2" />
      <path d="M0 86h168v34H0z" fill="#8A5A33" />
      <rect x="0" y="86" width="168" height="5" fill="#A8743F" />
      <path d="M0 102h168" stroke="#734A29" />
      <ellipse cx="60" cy="88" rx="26" ry="2.5" fill="#000" opacity=".2" />
      <path d="M42 86a18 17 0 0 1 36 0z" fill="#B23A35" />
      <path d="M60 69a18 17 0 0 1 18 17H65q1-10-5-17z" fill="#8E2A26" />
      <path d="M60 69v17" stroke="#D45A54" strokeWidth="3" />
      <path d="M47 80q2-7 9-10" stroke="#fff" strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round" />
      <rect x="36" y="84" width="48" height="5" rx="2.5" fill="#8E2A26" />
      <ellipse cx="122" cy="88" rx="24" ry="2.5" fill="#000" opacity=".2" />
      <path d="M114 68v-6h16v6" stroke="#5A2220" strokeWidth="3" fill="none" />
      <rect x="100" y="68" width="44" height="20" rx="2" fill="#B23A35" />
      <rect x="100" y="68" width="44" height="6" fill="#8E2A26" />
      <rect x="119" y="72" width="6" height="5" rx="1" fill="#E0B11E" />
      <rect x="103" y="80" width="38" height="1.5" fill="#fff" opacity=".25" />
      <circle cx="20" cy="104" r="10" fill="none" stroke="#7D8590" strokeWidth="5" strokeDasharray="4 3.4" />
      <circle cx="20" cy="104" r="8" fill="#7D8590" />
      <circle cx="20" cy="104" r="3" fill="#8A5A33" />
    </>
  ),
  AR: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#BFE2EE" />
      <stop offset="1" stopColor="#F4F1E2" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <defs>
      <radialGradient id={`${u}f`}>
      <stop offset="0" stopColor="#F5C063" stopOpacity=".75" />
      <stop offset="1" stopColor="#F5C063" stopOpacity="0" />
      </radialGradient>
      </defs>
      <circle cx="128" cy="28" r="19" fill="#F5C063" opacity=".3" />
      <circle cx="128" cy="28" r="12" fill="#F5C063" />
      <g fill="#fff" opacity=".9">
      <ellipse cx="40" cy="20" rx="15" ry="4.5" />
      <ellipse cx="48" cy="16" rx="8" ry="4" />
      </g>
      <path d="M0 64l26-24 18 14 28-32 30 34 20-14 46 26v20H0z" fill="#A9CDB7" />
      <path d="M72 22l-9 10 5-1 4 4 4-4 5 1z" fill="#fff" />
      <path d="M26 40l-6 6h4l2 3 3-3h3z" fill="#fff" />
      <path d="M0 78q30-16 60-8t56-4 52 6v14H0z" fill="#5E9E70" />
      <path d="M0 88q40-6 84 0 30 3 84 2v30H0z" fill="#2E7D46" />
      <path d="M0 104q60-6 168 2v14H0z" fill="#276B3C" />
      <ellipse cx="136" cy="93" rx="30" ry="5" fill="#8CC6D6" />
      <path d="M120 92h14M140 95h14" stroke="#fff" strokeWidth="1.2" opacity=".7" />
      <path transform="translate(2 52) scale(0.9)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#1E5A31" />
      <path transform="translate(24 70) scale(0.55)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#1E5A31" />
      <path transform="translate(150 64) scale(0.55)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#1E5A31" />
      <ellipse cx="84" cy="108" rx="30" ry="3" fill="#000" opacity=".18" />
      <path d="M58 108l26-42 26 42z" fill="#D9792B" />
      <path d="M84 66l26 42H94z" fill="#B45F1C" />
      <path d="M78 108l6-22 6 22z" fill="#5C2E0C" />
      <path d="M58 108l-8 5M110 108l8 5" stroke="#7A4E2A" strokeWidth="1.2" />
      <circle cx="134" cy="110" r="18" fill={`url(#${u}f)`} />
      <path d="M134 112q-9-8-2-20 2 6 5 6 4-6 1-12 9 8 5 20-3 6-9 6z" fill="#E8622C" />
      <path d="M134 112q-4-4-1-10 2 4 4 3 2 4-3 7z" fill="#F5C063" />
      <path d="M124 114l20-5M124 109l20 5" stroke="#6F4524" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M88 30q4-3 8 0q3-2 6 0M100 22q3-2.5 6 0q2.5-2 5 0" stroke="#4F7F6A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  CS: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#E6DCF5" />
      <stop offset="1" stopColor="#F7F3FC" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <rect x="14" y="14" width="56" height="38" rx="4" fill="#2F2150" />
      <rect x="17" y="17" width="50" height="32" rx="2" fill="#3C2B66" />
      <path d="M19 36h10l4-10 5 17 4-12 3 5h20" stroke="#9EE6C4" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
      <circle cx="62" cy="23" r="2" fill="#E8622C" />
      <rect x="104" y="32" width="56" height="3" fill="#A58BCB" />
      <rect x="110" y="20" width="8" height="12" rx="1.5" fill="#C9B4F0" />
      <rect x="112" y="17" width="4" height="3" fill="#6B46A8" />
      <rect x="122" y="15" width="9" height="17" rx="2" fill="#8C6CC4" />
      <rect x="124" y="12" width="5" height="3" fill="#4B3279" />
      <rect x="136" y="22" width="7" height="10" rx="1.5" fill="#D9792B" opacity=".85" />
      <circle cx="152" cy="27" r="5" fill="#9EE6C4" opacity=".8" />
      <path d="M0 94h168v26H0z" fill="#4B3279" />
      <rect x="0" y="94" width="168" height="4" fill="#6B46A8" />
      <ellipse cx="32" cy="94" rx="20" ry="2.5" fill="#000" opacity=".2" />
      <rect x="16" y="88" width="32" height="6" rx="2" fill="#2F2150" />
      <path d="M40 88c9-11 9-28-2-38" stroke="#4B3279" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M21 52l15-15 5.5 5.5-15 15z" fill="#6B46A8" />
      <path d="M32 34l5-5 5.5 5.5-5 5z" fill="#2F2150" />
      <rect x="20" y="72" width="22" height="3" fill="#2F2150" />
      <path d="M24 60l-3 6" stroke="#8C6CC4" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="82" cy="95" rx="26" ry="2.5" fill="#000" opacity=".2" />
      <path d="M74 46h16v18l16 28q2 4-3 4H61q-5 0-3-4l16-28z" fill="#fff" fillOpacity=".9" stroke="#6B46A8" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M66 76h32l9 16q1.5 3-2 3H59q-3.5 0-2-3z" fill="#8C6CC4" />
      <path d="M66 76h32" stroke="#C9B4F0" strokeWidth="2" />
      <circle cx="78" cy="68" r="3" fill="#C9B4F0" />
      <circle cx="86" cy="60" r="2" fill="#C9B4F0" />
      <circle cx="82" cy="52" r="1.6" fill="#C9B4F0" />
      <path d="M71 46h22" stroke="#6B46A8" strokeWidth="4" strokeLinecap="round" />
      <path d="M77 50v12l-10 18" stroke="#fff" strokeWidth="2" fill="none" opacity=".9" strokeLinecap="round" />
      <rect x="114" y="76" width="40" height="4" fill="#8C6CC4" />
      <rect x="122" y="58" width="6" height="34" rx="3" fill="#fff" stroke="#6B46A8" strokeWidth="1.2" />
      <rect x="122.6" y="76" width="4.8" height="15.4" rx="2.4" fill="#D9792B" />
      <rect x="132" y="58" width="6" height="34" rx="3" fill="#fff" stroke="#6B46A8" strokeWidth="1.2" />
      <rect x="132.6" y="70" width="4.8" height="21.4" rx="2.4" fill="#2E7D46" />
      <rect x="142" y="58" width="6" height="34" rx="3" fill="#fff" stroke="#6B46A8" strokeWidth="1.2" />
      <rect x="142.6" y="80" width="4.8" height="11.4" rx="2.4" fill="#2C78AD" />
      <rect x="114" y="82" width="40" height="4" fill="#A58BCB" />
      <rect x="115" y="80" width="3" height="14" fill="#6B46A8" />
      <rect x="150" y="80" width="3" height="14" fill="#6B46A8" />
    </>
  ),
  EN: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#CDD4DC" />
      <stop offset="1" stopColor="#F2F4F6" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <circle cx="132" cy="26" r="18" fill="#FFF7E0" opacity=".5" />
      <circle cx="132" cy="26" r="11" fill="#FFF3CF" />
      <g fill="#fff" opacity=".85">
      <ellipse cx="40" cy="18" rx="14" ry="4" />
      <ellipse cx="48" cy="14" rx="8" ry="4" />
      </g>
      <path d="M0 64l30-30 20 16 32-34 30 30 18-12 38 30v14H0z" fill="#A3ACB6" />
      <path d="M82 16l-9 10 5-1 4 4 4-4 5 1z" fill="#fff" />
      <path d="M30 34l-6 6h4l2 3 3-3h3z" fill="#fff" />
      <path d="M82 16l16 16 14 0-30-16z" fill="#8E98A3" opacity=".5" />
      <path d="M0 76q28-14 60-6t60-6 48 8v14H0z" fill="#7D8792" />
      <path transform="translate(4 56) scale(0.5)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path transform="translate(18 62) scale(0.42)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path transform="translate(30 58) scale(0.5)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path transform="translate(98 60) scale(0.45)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path transform="translate(112 56) scale(0.5)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path transform="translate(126 62) scale(0.4)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#4A535D" />
      <path d="M0 86q84-6 168 0v10H0z" fill="#C9D3DD" />
      <path d="M20 90h22M60 92h30M110 90h24" stroke="#fff" strokeWidth="1.2" opacity=".8" />
      <path d="M0 98q50-6 100 0t68 0v22H0z" fill="#5E6670" />
      <path d="M0 110q84-6 168 2v8H0z" fill="#4A525B" />
      <path transform="translate(140 66) scale(0.85)" d="M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z" fill="#3F464E" />
      <path d="M10 120c2-18 14-30 32-32-2 18-14 30-32 32z" fill="#7F9A82" />
      <path d="M10 120l26-26" stroke="#5E7A62" strokeWidth="1.4" />
      <path d="M30 120c0-10 6-16 14-18 0 8-6 14-14 18z" fill="#93AC94" />
      <path d="M118 102c-6-6-10 0-6 4 2 2 6 1 6-4zM118 102c6-6 10 0 6 4-2 2-6 1-6-4z" fill="#D9792B" />
      <path d="M118 98v8" stroke="#3F464E" strokeWidth="1.2" />
      <path d="M60 30q4-3 8 0q3-2 6 0M72 22q3-2.5 6 0q2.5-2 5 0" stroke="#5E6670" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  HD: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF2C2" />
      <stop offset="1" stopColor="#FFF9E8" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <defs>
      <pattern id={`${u}t`} width="14" height="14" patternUnits="userSpaceOnUse">
      <path d="M14 0H0v14" fill="none" stroke="#F1DE9C" strokeWidth="1" />
      </pattern>
      </defs>
      <rect width="168" height="80" fill={`url(#${u}t)`} />
      <rect x="112" y="10" width="44" height="34" rx="2" fill="#CFE8F5" stroke="#fff" strokeWidth="3" />
      <path d="M134 10v34M112 27h44" stroke="#fff" strokeWidth="2" />
      <path d="M116 40l10-12 8 8 6-6 12 10z" fill="#9CCBA8" opacity=".8" />
      <path d="M108 7h9q-2 20 4 39h-13z" fill="#E0B11E" />
      <path d="M160 7h-9q2 20-4 39h13z" fill="#E0B11E" />
      <path d="M106 7h56" stroke="#9C7A1E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 16h44" stroke="#9C7A1E" strokeWidth="2" />
      <path d="M20 16v20" stroke="#B57F4F" strokeWidth="2" />
      <ellipse cx="20" cy="40" rx="3.5" ry="5" fill="#B57F4F" />
      <path d="M34 16v22" stroke="#8C939D" strokeWidth="2" />
      <path d="M29 38a5 5 0 0 0 10 0z" fill="#8C939D" />
      <path d="M48 16v12" stroke="#8C939D" strokeWidth="2" />
      <path d="M48 28c-4 4-4 12 0 14 4-2 4-10 0-14zM48 28v14" fill="none" stroke="#8C939D" strokeWidth="1.2" />
      <path d="M0 80h168v40H0z" fill="#C99A06" />
      <rect x="0" y="80" width="168" height="8" fill="#E0B11E" />
      <rect x="0" y="80" width="168" height="2.5" fill="#F2C94C" />
      <path d="M56 88v32M112 88v32" stroke="#A47D05" strokeWidth="1.5" />
      <g fill="#7A5C00">
      <circle cx="50" cy="98" r="1.8" />
      <circle cx="62" cy="98" r="1.8" />
      <circle cx="106" cy="98" r="1.8" />
      <circle cx="118" cy="98" r="1.8" />
      </g>
      <path d="M54 44q-5-6 0-12t0-12M66 40q-5-6 0-12t0-12M78 44q-5-6 0-12t0-12" stroke="#D9C27A" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".8" />
      <ellipse cx="66" cy="81" rx="26" ry="2.4" fill="#000" opacity=".2" />
      <path d="M44 60h44v14q0 6-6 6H50q-6 0-6-6z" fill="#A9B0B9" />
      <path d="M74 60h14v14q0 6-6 6h-8z" fill="#868D97" />
      <rect x="48" y="63" width="3" height="13" rx="1.5" fill="#fff" opacity=".55" />
      <path d="M42 60q24-12 48 0z" fill="#868D97" />
      <rect x="62" y="49" width="8" height="5" rx="2" fill="#3F464E" />
      <path d="M44 66h-6M88 66h6" stroke="#3F464E" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="126" cy="81" rx="28" ry="2" fill="#000" opacity=".18" />
      <rect x="100" y="72" width="52" height="8" rx="3" fill="#B57F4F" />
      <rect x="100" y="72" width="52" height="2" rx="1" fill="#CF9A68" />
      <path d="M106 72q10-6 24-6-10 4-24 6z" fill="#E8792B" />
      <path d="M130 66l5-4M130 66l6 0" stroke="#4F8A3C" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="143" cy="67" r="5" fill="#D9443A" />
      <circle cx="141.5" cy="65.5" r="1.4" fill="#fff" opacity=".6" />
      <path d="M141 62.5l2 1 2-1" stroke="#4F8A3C" strokeWidth="1.4" />
    </>
  ),
  ME: (u) => (
    <>
      <defs>
      <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#24212D" />
      <stop offset="1" stopColor="#3E3950" />
      </linearGradient>
      <radialGradient id={`${u}l`} cx=".62" cy=".55" r=".55">
      <stop offset="0" stopColor="#FFE9A8" stopOpacity=".35" />
      <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${u}b`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#3C7A50" />
      <stop offset="1" stopColor="#245437" />
      </linearGradient>
      </defs>
      <rect width="168" height="120" fill={`url(#${u}c)`} />
      <rect width="168" height="120" fill={`url(#${u}l)`} />
      <g fill="#FFE9A8">
      <circle cx="18" cy="16" r="1" opacity=".7" />
      <circle cx="44" cy="8" r=".8" opacity=".5" />
      <circle cx="150" cy="14" r="1.1" opacity=".7" />
      <circle cx="160" cy="44" r=".8" opacity=".5" />
      <circle cx="10" cy="62" r=".8" opacity=".4" />
      </g>
      <path d="M-6 18L22-6L110 126L82 140z" fill={`url(#${u}b)`} />
      <path d="M-2 21L23-1M78 133L106 111" stroke="#1B4029" strokeWidth="1" />
      <path d="M2 14L25-6M80 128L107 106" stroke="#8FC29E" strokeWidth="1" strokeDasharray="2.5 2" opacity=".7" />
      <path d="M-1 22L84 130M17 1L104 113" stroke="#8FC29E" strokeWidth="1" strokeDasharray="2.5 2" opacity=".55" />
      <g stroke="#fff" strokeWidth="1.6">
      <circle cx="14" cy="22" r="7" fill="#2C78AD" />
      <circle cx="30" cy="40" r="7" fill="#B23A35" />
      <circle cx="46" cy="60" r="7" fill="#E0B11E" />
      <circle cx="62" cy="80" r="7" fill="#6B46A8" />
      </g>
      <g fill="#fff" opacity=".85">
      <path d="M14 18.5l1 2.2 2.4.2-1.8 1.6.6 2.3-2.2-1.3-2.2 1.3.6-2.3-1.8-1.6 2.4-.2z" />
      <path d="M28 37h4v6h-4z" />
      <circle cx="46" cy="60" r="2.6" />
      <path d="M59.5 82.5l2.5-5 2.5 5z" />
      </g>
      <ellipse cx="114" cy="98" rx="40" ry="6" fill="#000" opacity=".3" />
      <ellipse cx="114" cy="66" rx="42" ry="30" fill="#E0B11E" />
      <ellipse cx="114" cy="66" rx="42" ry="30" fill="none" stroke="#A8800F" strokeWidth="1.2" />
      <ellipse cx="114" cy="66" rx="35" ry="24" fill="#B23A35" />
      <ellipse cx="114" cy="66" rx="38.5" ry="27" fill="none" stroke="#FFF3C4" strokeWidth="1" strokeDasharray="2.5 2" opacity=".9" />
      <path d="M86 58q28-16 56 0" fill="none" stroke="#F4D35E" strokeWidth="3" strokeLinecap="round" opacity=".9" />
      <path d="M90 80q24 10 48 0" fill="none" stroke="#F4D35E" strokeWidth="3" strokeLinecap="round" opacity=".9" />
      <path d="M114 54l3.2 6.6 7.2.8-5.4 4.9 1.5 7.1-6.5-3.7-6.5 3.7 1.5-7.1-5.4-4.9 7.2-.8z" fill="#fff" />
      <path d="M94 66l1.6 3.3 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#FFF3C4" />
      <path d="M134 66l1.6 3.3 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#FFF3C4" />
      <path d="M86 44q-6 6-6 14M142 44q6 6 6 14" stroke="#FFE9A8" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".5" />
    </>
  ),
};

export const SIGLAS_CON_ESCENA = Object.keys(ESCENAS);

export default function EscenaCategoria({ sigla, className = '' }) {
  const u = 'esc' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const dibujar = ESCENAS[sigla] || ESCENAS.EN;
  return (
    <svg
      className={className}
      viewBox="0 0 168 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {dibujar(u)}
    </svg>
  );
}
