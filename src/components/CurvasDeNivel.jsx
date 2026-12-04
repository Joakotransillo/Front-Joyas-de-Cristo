/** Curvas de nivel de mapa, como fondo apenas visible. Se estiran al ancho sin engrosar el trazo. */
export default function CurvasDeNivel({ className = '' }) {
  return (
    <svg className={`jc-curvas ${className}`.trim()} viewBox="0 0 390 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
        <path vectorEffect="non-scaling-stroke" d="M-20 70c60-30 120 10 180-12s110-46 160-10 70 30 100 14" />
        <path vectorEffect="non-scaling-stroke" d="M-20 110c70-28 130 16 190-6s100-40 150-6 80 26 110 10" />
        <path vectorEffect="non-scaling-stroke" d="M-20 150c60-20 140 22 200 2s90-34 140-2 90 24 120 8" />
        <path vectorEffect="non-scaling-stroke" d="M60 300c0-40 50-62 100-52s82 46 60 76-90 40-130 22-30-26-30-46z" />
        <path vectorEffect="non-scaling-stroke" d="M86 300c2-26 36-40 70-32s56 30 40 50-60 26-86 14-26-16-24-32z" />
        <path vectorEffect="non-scaling-stroke" d="M114 300c4-12 20-18 38-14s28 14 20 24-30 12-44 6-16-8-14-16z" />
        <path vectorEffect="non-scaling-stroke" d="M-20 430c80-18 120 24 200 6s120-40 180-8 40 20 60 14" />
        <path vectorEffect="non-scaling-stroke" d="M-20 470c90-14 130 26 210 8s110-34 170-4 40 18 60 12" />
      </g>
    </svg>
  );
}
