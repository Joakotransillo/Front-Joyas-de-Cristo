import CampScene, { PALETAS } from './CampScene';
import useMomentoDelDia from '../hooks/useMomentoDelDia';
import './EscenaEncabezado.css';

function hoyLegible() {
  const texto = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Encabezado con el paisaje del campamento: el cielo sigue la hora real del club.
 * Lleva la fecha de hoy en una pastilla, el título y una línea corta debajo.
 */
export default function EscenaEncabezado({ titulo, subtitulo, carpa, children }) {
  const { momento } = useMomentoDelDia();
  const paleta = PALETAS[momento] || PALETAS.dia;

  return (
    <section
      className="jc-escena"
      data-momento={momento}
      style={{ '--cielo-arriba': paleta.cieloArriba, '--cielo-abajo': paleta.cieloAbajo }}
    >
      <span className="jc-escena__astro" aria-hidden="true" />
      <CampScene momento={momento} conCielo={false} carpa={carpa} className="jc-escena__paisaje jc-escena__paisaje--celular" />
      <CampScene momento={momento} conCielo={false} panoramica carpa={carpa} className="jc-escena__paisaje jc-escena__paisaje--ancha" />
      <div className="jc-escena__texto">
        <span className="jc-escena__fecha">{hoyLegible()}</span>
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {children}
    </section>
  );
}
