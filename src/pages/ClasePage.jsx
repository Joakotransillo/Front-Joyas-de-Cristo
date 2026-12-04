import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronRight, ClipboardCheck, RefreshCw, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import AvisosClase from '../components/AvisosClase';
import FotoPerfil from '../components/FotoPerfil';
import Piedra from '../components/Piedra';
import EvaluacionModal from '../components/EvaluacionModal';
import { obtenerPerfil } from '../services/authService';
import { obtenerMiClase } from '../services/consejeroService';
import { colorDeClase } from '../styles/temaClase';
import './ClasePage.css';

/**
 * Panel del consejero: los chicos de la clase que guía (la de su cuadernillo), de cualquier unidad,
 * con su avance, acceso a la evaluación presencial del sábado y el tablón de avisos de la clase.
 */
export default function ClasePage() {
  const [perfil, setPerfil] = useState(null);
  const [unidad, setUnidad] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [evaluando, setEvaluando] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    Promise.all([obtenerMiClase(), obtenerPerfil().catch(() => null)])
      .then(([datos, usuario]) => {
        if (!activo) return;
        setUnidad(datos);
        setPerfil(usuario);
      })
      .catch((fallo) => {
        if (activo) setError(fallo?.response?.data?.mensaje || 'No pudimos cargar tu clase. Revisá la conexión e intentá de nuevo.');
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intento]);

  // Recarga el avance después de firmar, sin mostrar la pantalla de carga.
  const recargar = useCallback(() => {
    obtenerMiClase().then(setUnidad).catch(() => {});
  }, []);

  const cerrarEvaluacion = useCallback(() => setEvaluando(null), []);

  const alFirmar = useCallback(({ conquistador, cantidad }) => {
    setEvaluando(null);
    const nombre = conquistador.nombre_completo?.trim().split(/\s+/)[0] || 'el conquistador';
    setAviso(cantidad === 0
      ? `Esos requisitos de ${nombre} ya estaban firmados.`
      : `Firmaste ${cantidad} ${cantidad === 1 ? 'requisito' : 'requisitos'} de ${nombre}.`);
    recargar();
  }, [recargar]);

  if (cargando || error || !unidad) {
    return (
      <AppShell perfil={perfil}>
        <div className="uni uni--state" role={cargando ? 'status' : undefined}>
          {cargando ? (
            <>
              <span className="uni-spinner" aria-hidden="true" />
              <p>Cargando tu clase...</p>
            </>
          ) : (
            <>
              <h1>No pudimos abrir tu clase</h1>
              <p role="alert">{error || 'No encontramos los datos de tu clase.'}</p>
              <button type="button" className="uni-button" onClick={() => setIntento((actual) => actual + 1)}>
                <RefreshCw size={18} aria-hidden="true" />Intentar de nuevo
              </button>
            </>
          )}
        </div>
      </AppShell>
    );
  }

  const conquistadores = Array.isArray(unidad.conquistadores) ? unidad.conquistadores : [];
  const conRequisitos = conquistadores.filter((item) => item.avance?.total_requisitos > 0);
  const promedio = conRequisitos.length
    ? Math.round(conRequisitos.reduce((suma, item) => suma + (item.avance.porcentaje || 0), 0) / conRequisitos.length)
    : 0;

  return (
    <AppShell perfil={perfil}>
      <div className="uni" style={{ '--clase-guia': colorDeClase(unidad.clase) }}>
        <header className="uni-head">
          <span className="uni-head__eyebrow"><Users size={16} aria-hidden="true" />Mi clase</span>
          <h1><i className="uni-head__insignia" aria-hidden="true" />Clase {unidad.clase?.nombre}</h1>
          <div className="uni-stats">
            <div><strong>{conquistadores.length}</strong><span>{conquistadores.length === 1 ? 'conquistador' : 'conquistadores'}</span></div>
            <div><strong>{promedio}%</strong><span>avance promedio</span></div>
          </div>
        </header>

        {aviso && (
          <p className="uni-aviso" role="status">
            <Check size={18} aria-hidden="true" />{aviso}
            <button type="button" onClick={() => setAviso('')} aria-label="Cerrar aviso">×</button>
          </p>
        )}

        {conquistadores.length === 0 ? (
          <div className="uni-empty">
            <Users size={22} aria-hidden="true" />
            <p>Tu clase todavía no tiene conquistadores. Cuando la dirección asigne a alguien a esta clase, aparece acá.</p>
          </div>
        ) : (
          <ul className="uni-grid">
            {conquistadores.map((item) => {
              const color = colorDeClase(item.clase);
              const avance = item.avance || {};
              const tieneRequisitos = avance.total_requisitos > 0;
              return (
                <li key={item.id} className="uni-card" style={{ '--clase': color }}>
                  <Link className="uni-card__top" to={`/clase/${item.id}`} aria-label={`Ver la ficha de ${item.nombre_completo}`}>
                    <span className="uni-avatar" aria-hidden="true"><FotoPerfil usuario={item} /></span>
                    <div className="uni-card__who">
                      <strong>{item.nombre_completo}</strong>
                      <span>
                        {item.unidad
                          ? <><Piedra unidad={item.unidad} size={18} />{'Unidad ' + item.unidad.nombre}</>
                          : 'Sin unidad'}
                        {typeof item.especialidades_completadas === 'number' && (
                          ' · ' + item.especialidades_completadas + (item.especialidades_completadas === 1 ? ' especialidad' : ' especialidades')
                        )}
                      </span>
                    </div>
                    <span className="uni-card__pct">{avance.porcentaje || 0}%</span>
                    <ChevronRight className="uni-card__ir" size={18} aria-hidden="true" />
                  </Link>
                  <div
                    className="uni-bar"
                    role="progressbar"
                    aria-label={'Avance de ' + item.nombre_completo}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={avance.porcentaje || 0}
                  >
                    <span style={{ width: `${avance.porcentaje || 0}%` }} />
                  </div>
                  {tieneRequisitos ? (
                    <div className="uni-card__foot">
                      <small>{avance.requisitos_completados} de {avance.total_requisitos} requisitos firmados</small>
                      <button type="button" className="uni-button uni-button--small" onClick={() => { setAviso(''); setEvaluando(item); }}>
                        <ClipboardCheck size={17} aria-hidden="true" />Evaluar
                      </button>
                    </div>
                  ) : (
                    <small className="uni-card__note">
                      {item.clase ? `El cuadernillo de ${item.clase.nombre} todavía no tiene requisitos cargados.` : 'Necesita una clase asignada para evaluarlo.'}
                    </small>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <AvisosClase />
      </div>

      {evaluando && (
        <EvaluacionModal conquistador={evaluando} onCerrar={cerrarEvaluacion} onFirmado={alFirmar} />
      )}
    </AppShell>
  );
}
