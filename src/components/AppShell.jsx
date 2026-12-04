import { Award, BookOpen, ClipboardList, House, Inbox, Medal, Settings, UserCog, Users } from 'lucide-react';
import { Link, NavLink, useOutletContext } from 'react-router-dom';
import brandLogo from '../assets/joyas-de-cristo-logo-256.png';
import { temaParaPerfil } from '../styles/temaClase';
import FotoPerfil from './FotoPerfil';
import './AppShell.css';

// Secciones del menú. `roles` limita quién las ve; sin `roles`, las ven todos.
// Biblioteca se suma cuando exista su pantalla.
const SECCIONES = [
  { to: '/dashboard', etiqueta: 'Inicio', Icono: House, roles: ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR', 'SECRETARIA'] },
  { to: '/clase', etiqueta: 'Mi clase', Icono: Users, roles: ['CONSEJERO'] },
  { to: '/solicitudes', etiqueta: 'Solicitudes', Icono: Inbox, roles: ['DIRECTOR', 'SECRETARIA'] },
  { to: '/asistencia', etiqueta: 'Asistencia', Icono: ClipboardList, roles: ['CONSEJERO', 'SECRETARIA', 'DIRECTOR'] },
  { to: '/usuarios', etiqueta: 'Usuarios', Icono: UserCog, roles: ['DIRECTOR', 'SECRETARIA'] },
  { to: '/cuadernillo', etiqueta: 'Cuadernillo', Icono: BookOpen, roles: ['CONQUISTADOR'] },
  // En la barra del celular solo para quienes la usan a diario (entran hasta 5 secciones).
  { to: '/especialidades', etiqueta: 'Especialidades', Icono: Medal, barra: ['CONQUISTADOR', 'CONSEJERO'] },
  { to: '/medallero', etiqueta: 'Medallero', Icono: Award, roles: ['CONQUISTADOR'] }
];
// En la barra del celular se usa la etiqueta corta para que entren las cinco secciones.
const CONFIGURACION = { to: '/configuracion', etiqueta: 'Configuración', corta: 'Ajustes', Icono: Settings };

export { iniciales } from './FotoPerfil';

/**
 * Estructura de las pantallas internas: menú lateral en computadora y barra inferior en celular.
 * Para un conquistador, toda la interfaz toma el color de su clase.
 */
export default function AppShell({ perfil, children }) {
  const nombre = perfil?.nombre_completo || '';
  // Mientras la pantalla carga el perfil, el rol sale de la sesión ya verificada (ProtectedRoute),
  // así el menú no muestra por un instante las secciones de otro rol.
  const sesion = useOutletContext();
  const rol = perfil?.rol || sesion?.usuario?.rol || null;
  const secciones = rol ? SECCIONES.filter((seccion) => !seccion.roles || seccion.roles.includes(rol)) : [];

  return (
    <div className="shell" style={temaParaPerfil(perfil)}>
      <aside className="shell-side">
        <Link className="shell-side__brand" to="/dashboard">
          <img src={brandLogo} alt="" width="40" height="40" />
          <span>
            <strong>Joyas de Cristo</strong>
            <small>Club de Conquistadores</small>
          </span>
        </Link>

        <nav className="shell-side__nav" aria-label="Secciones">
          {secciones.map(({ to, etiqueta, Icono }) => (
            <NavLink key={to} to={to} className="shell-side__link">
              <Icono size={20} aria-hidden="true" />
              {etiqueta}
            </NavLink>
          ))}
        </nav>

        <NavLink className="shell-side__me" to={CONFIGURACION.to}>
          <span className="shell-avatar"><FotoPerfil usuario={perfil} /></span>
          <span className="shell-side__me-copy">
            <strong>{nombre || 'Mi cuenta'}</strong>
            <small>Configuración</small>
          </span>
          <Settings size={18} className="shell-side__me-icon" aria-hidden="true" />
        </NavLink>
      </aside>

      <div className="shell-main">{children}</div>

      <nav className="shell-tabs" aria-label="Secciones">
        {[...secciones.filter((seccion) => !seccion.barra || seccion.barra.includes(rol)), CONFIGURACION].map(({ to, etiqueta, corta, Icono }) => (
          <NavLink key={to} to={to} className="shell-tabs__link" aria-label={etiqueta}>
            <span className="shell-tabs__icon" aria-hidden="true"><Icono size={21} /></span>
            <span aria-hidden="true">{corta || etiqueta}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
