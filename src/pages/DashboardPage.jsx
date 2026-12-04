import { useOutletContext } from 'react-router-dom';
import DashboardConquiPage from './DashboardConquiPage';
import DirectorDashboardPage from './DirectorDashboardPage';
import InicioConsejeroPage from './InicioConsejeroPage';

// El inicio depende del rol: conquistador, consejero (su sábado y su unidad) o dirección y secretaría (métricas).
export default function DashboardPage() {
  const contexto = useOutletContext() || {};
  if (contexto.usuario?.rol === 'CONQUISTADOR') {
    return <DashboardConquiPage />;
  }
  if (contexto.usuario?.rol === 'CONSEJERO') {
    return <InicioConsejeroPage />;
  }
  return <DirectorDashboardPage />;
}
