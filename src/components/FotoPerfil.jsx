import { useEffect, useState } from 'react';
import { obtenerFotoUrl } from '../services/fotoService';

export function iniciales(nombre = '') {
  return nombre.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((parte) => parte[0]).join('').toUpperCase() || 'JC';
}

/**
 * Contenido de un avatar: la foto del integrante si tiene una, o sus iniciales.
 * Va dentro del círculo de cada pantalla (que define tamaño y color), por ejemplo:
 * <span className="uni-avatar"><FotoPerfil usuario={item} /></span>
 */
export default function FotoPerfil({ usuario }) {
  const id = usuario?.id;
  const version = usuario?.foto_version;
  const [foto, setFoto] = useState({ clave: null, url: null });
  const clave = id && version ? `${id}:${version}` : null;

  useEffect(() => {
    if (!clave) return undefined;
    let activo = true;
    obtenerFotoUrl(id, version).then((url) => {
      if (activo) setFoto({ clave, url });
    });
    return () => { activo = false; };
  }, [clave, id, version]);

  // Mientras llega la foto (o si se quitó) se ven las iniciales.
  if (clave && foto.clave === clave && foto.url) {
    return <img className="jc-foto" src={foto.url} alt="" draggable="false" />;
  }
  return iniciales(usuario?.nombre_completo);
}
