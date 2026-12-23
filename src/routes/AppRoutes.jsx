import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import OlvideContrasenaPage from '../pages/OlvideContrasenaPage';
import NuevaContrasenaPage from '../pages/NuevaContrasenaPage';
import ConfiguracionPage from '../pages/ConfiguracionPage';
import EspecialidadesPage from '../pages/EspecialidadesPage';
import EspecialidadDetallePage from '../pages/EspecialidadDetallePage';
import EspecialidadesCategoriaPage from '../pages/EspecialidadesCategoriaPage';
import EspecialidadEditorPage from '../pages/EspecialidadEditorPage';
import PerfilPage from '../pages/PerfilPage';
import BibliotecaPage from '../pages/BibliotecaPage';
import BibliotecaCategoriaPage from '../pages/BibliotecaCategoriaPage';
import PuntosPage from '../pages/PuntosPage';
import FichaConquistadorPage from '../pages/FichaConquistadorPage';
import ClasePage from '../pages/ClasePage';
import SolicitudesPage from '../pages/SolicitudesPage';
import UsuariosPage from '../pages/UsuariosPage';
import PlanillasMedicasPage from '../pages/PlanillasMedicasPage';
import PlanillaMedicaPage from '../pages/PlanillaMedicaPage';
import TesoreriaPage from '../pages/TesoreriaPage';
import CalendarioPage from '../pages/CalendarioPage';
import AsistenciaPage from '../pages/AsistenciaPage';
import DashboardPage from '../pages/DashboardPage';
import DirectorDashboardPage from '../pages/DirectorDashboardPage';
import CuadernilloPage from '../pages/CuadernilloPage';
import CuadernillosEditorPage from '../pages/CuadernillosEditorPage';
import NotFoundPage from '../pages/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';

const ROLES_PLATAFORMA = ['DIRECTOR', 'CONSEJERO', 'CONQUISTADOR'];

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/solicitar-cuenta" element={<RegisterPage />} />
      <Route path="/olvide-contrasena" element={<OlvideContrasenaPage />} />
      <Route path="/restablecer-contrasena" element={<NuevaContrasenaPage />} />

      {/* Vistas privadas: sesión y rol validados contra el backend. */}
      <Route element={<ProtectedRoute rolesPermitidos={ROLES_PLATAFORMA} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/configuracion" element={<ConfiguracionPage />} />
        {/* Perfil propio y de otros (quién ve a quién lo decide el back). */}
        <Route path="/perfil" element={<PerfilPage />} />
        <Route path="/perfil/:id" element={<PerfilPage />} />
        <Route path="/especialidades" element={<EspecialidadesPage />} />
        <Route path="/especialidades/categoria/:sigla" element={<EspecialidadesCategoriaPage />} />
        <Route path="/especialidades/:id" element={<EspecialidadDetallePage />} />
        <Route path="/medallero" element={<Navigate to="/perfil" replace />} />
        <Route path="/puntos" element={<PuntosPage />} />
        {/* Libros y videos del club: la ven todos; cargan la dirección y el secretario. */}
        <Route path="/biblioteca" element={<BibliotecaPage />} />
        <Route path="/biblioteca/:seccion/:id" element={<BibliotecaCategoriaPage />} />
      </Route>

      {/* Cuadernillo privado para conquistadores. */}
      <Route element={<ProtectedRoute rolesPermitidos={['CONQUISTADOR']} />}>
        <Route path="/cuadernillo" element={<CuadernilloPage />} />
      </Route>

      {/* Panel de unidad y evaluación del sábado para consejeros. */}
      <Route element={<ProtectedRoute rolesPermitidos={['CONSEJERO']} />}>
        <Route path="/clase" element={<ClasePage />} />
        <Route path="/clase/:id" element={<FichaConquistadorPage />} />
        <Route path="/unidad" element={<Navigate to="/clase" replace />} />
      </Route>

      {/* Lo que comparten la dirección y el secretario (un consejero con ese permiso):
          solicitudes, usuarios (el secretario solo los ve), planillas médicas y el resumen. */}
      <Route element={<ProtectedRoute rolesPermitidos={['DIRECTOR']} permitirSecretario />}>
        <Route path="/solicitudes" element={<SolicitudesPage />} />
        <Route path="/usuarios" element={<UsuariosPage />} />
        <Route path="/planillas-medicas" element={<PlanillasMedicasPage />} />
        <Route path="/planillas-medicas/:id" element={<PlanillaMedicaPage />} />
        <Route path="/resumen" element={<DirectorDashboardPage />} />
      </Route>

      {/* Tesorería: la carga el tesorero (un consejero con ese permiso); la dirección la ve. */}
      {/* Editar los cuadernillos de clase y las especialidades: solo la dirección. */}
      <Route element={<ProtectedRoute rolesPermitidos={['DIRECTOR']} />}>
        <Route path="/cuadernillos" element={<CuadernillosEditorPage />} />
        <Route path="/especialidades/nueva" element={<EspecialidadEditorPage />} />
        <Route path="/especialidades/:id/editar" element={<EspecialidadEditorPage />} />
      </Route>

      <Route element={<ProtectedRoute rolesPermitidos={['DIRECTOR']} permitirTesorero />}>
        <Route path="/tesoreria" element={<TesoreriaPage />} />
      </Route>

      {/* Asistencia del sábado: consejeros (su clase) y dirección. */}
      <Route element={<ProtectedRoute rolesPermitidos={['CONSEJERO', 'DIRECTOR']} />}>
        <Route path="/asistencia" element={<AsistenciaPage />} />
      </Route>

      {/* Calendario del club: lo ven consejeros y dirección (la dirección carga los eventos). */}
      <Route element={<ProtectedRoute rolesPermitidos={['CONSEJERO', 'DIRECTOR']} />}>
        <Route path="/calendario" element={<CalendarioPage />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Ruta 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}