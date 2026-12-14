import { useEffect, useState } from 'react';
import { obtenerPerfil } from '../services/authService';

/** El perfil de quien está usando la app (para el menú). null mientras carga o si falla. */
export function usePerfil() {
  const [perfil, setPerfil] = useState(null);
  useEffect(() => {
    let activo = true;
    obtenerPerfil().then((usuario) => { if (activo) setPerfil(usuario); }).catch(() => {});
    return () => { activo = false; };
  }, []);
  return perfil;
}
