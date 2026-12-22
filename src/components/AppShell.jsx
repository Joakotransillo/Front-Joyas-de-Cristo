import { BookOpen, CircleUser, CalendarDays, ClipboardList, House, Inbox, LayoutDashboard, Library, Medal, NotebookPen, Settings, Stethoscope, Trophy, UserCog, Users, Wallet } from 'lucide-react';
import { Link, NavLink, useOutletContext } from 'react-router-dom';
import brandLogo from '../assets/joyas-de-cristo-logo-256.png';
import { temaParaPerfil } from '../styles/temaClase';
import CurvasDeNivel from './CurvasDeNivel';
import FotoPerfil from './FotoPerfil';
import './AppShell.css';

// Secciones del menú. `roles` limita quién las ve; sin `roles`, las ven todos.
// Biblioteca se suma cuando exista su pantalla.
const SECCIONES = [
  { to: '/dashboard', etiqueta: 'Inicio', Icono: House, roles: ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'] },
  { to: '/clase', etiqueta: 'Mi clase', Icono: Users, roles: ['CONSEJERO'] },
  // secretario / tesorero: también lo ve el consejero con ese permiso (en el celular, desde su inicio).
  { to: '/resumen', etiqueta: 'Resumen del club', Icono: LayoutDashboard, roles: [], secretario: true },
  { to: '/solicitudes', etiqueta: 'Solicitudes', Icono: Inbox, roles: ['DIRECTOR'], secretario: true },
  { to: '/asistencia', etiqueta: 'Asistencia', Icono: ClipboardList, roles: ['CONSEJERO', 'DIRECTOR'] },
  // En el celular se llega desde Asistencia (consejeros y dirección) o desde el inicio (conquistadores).
  { to: '/puntos', etiqueta: 'Puntos', Icono: Trophy, roles: ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'], barra: [] },
  { to: '/usuarios', etiqueta: 'Usuarios', Icono: UserCog, roles: ['DIRECTOR'], secretario: true },
  // En el celular se llega desde el inicio, con la tarjeta del próximo evento.
  { to: '/calendario', etiqueta: 'Calendario', Icono: CalendarDays, roles: ['DIRECTOR', 'CONSEJERO'], barra: [] },
  // En el celular se llega desde Usuarios (en la barra entran hasta 5 secciones).
  { to: '/planillas-medicas', etiqueta: 'Planillas médicas', Icono: Stethoscope, roles: ['DIRECTOR'], barra: [], secretario: true },
  // En el celular se llega desde el inicio, con la tarjeta de la caja.
  { to: '/tesoreria', etiqueta: 'Tesorería', Icono: Wallet, roles: ['DIRECTOR'], barra: [], tesorero: true },
  { to: '/cuadernillo', etiqueta: 'Cuadernillo', Icono: BookOpen, roles: ['CONQUISTADOR'] },
  // El editor de cuadernillos: en el celular se llega desde el inicio del director.
  { to: '/cuadernillos', etiqueta: 'Cuadernillos', Icono: NotebookPen, roles: ['DIRECTOR'], barra: [] },
  // En la barra del celular solo para quienes la usan a diario (entran hasta 5 secciones).
  { to: '/especialidades', etiqueta: 'Especialidades', Icono: Medal, barra: ['CONQUISTADOR', 'CONSEJERO'] },
  // Consejeros y dirección también hacen especialidades; en el celular llegan desde Especialidades.
  // Su perfil: clases completadas y parches de especialidades (antes, el Medallero).
  // En el celular se llega desde el inicio (la barra ya tiene cinco secciones).
  { to: '/biblioteca', etiqueta: 'Biblioteca', Icono: Library, roles: ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'], barra: [] },
  { to: '/perfil', etiqueta: 'Mi perfil', corta: 'Perfil', Icono: CircleUser, roles: ['CONQUISTADOR', 'CONSEJERO', 'DIRECTOR'], barra: ['CONQUISTADOR'] }
];
// En la barra del celular se usa la etiqueta corta para que entren las cinco secciones.
const CONFIGURACION = { to: '/configuracion', etiqueta: 'Configuración', corta: 'Ajustes', Icono: Settings };

export { iniciales } from './FotoPerfil';

const PINO = 'M15 0L4 18h6L1 32h8L0 46h30l-9-14h8l-9-14h6zM13 46h4v7h-4z';
const PINOS = [[6, 128, 0.9], [30, 146, 0.6], [196, 120, 1], [222, 140, 0.7]];

// Silueta de montañas y pinos al pie del menú: oscurece el color del menú, así sirve para cualquier clase.
function PaisajeMenu() {
  return (
    <svg className="shell-side__paisaje" viewBox="0 0 248 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d="M0 118l38-40 28 22 52-58 50 52 30-22 50 36v112H0z" fill="#000" opacity=".1" />
      <path d="M118 42l-12 14 7-2 5 6 6-6 7 2z" fill="#fff" opacity=".12" />
      <path d="M0 160q60-34 124-12t124-8v80H0z" fill="#000" opacity=".12" />
      <g fill="#000" opacity=".2">
        {PINOS.map(([x, y, escala]) => (
          <path key={x} transform={`translate(${x} ${y}) scale(${escala})`} d={PINO} />
        ))}
      </g>
      <path d="M0 196q124-22 248 0v24H0z" fill="#000" opacity=".18" />
    </svg>
  );
}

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
  const usuario = perfil ?? sesion?.usuario;
  const esSecretario = rol === 'CONSEJERO' && usuario?.es_secretario === true;
  const esTesorero = rol === 'CONSEJERO' && usuario?.es_tesorero === true;
  const porRol = (seccion) => !seccion.roles || seccion.roles.includes(rol);
  const porPermiso = (seccion) => (seccion.secretario && esSecretario) || (seccion.tesorero && esTesorero);
  const secciones = rol ? SECCIONES.filter((seccion) => porRol(seccion) || porPermiso(seccion)) : [];

  return (
    <div className="shell" style={temaParaPerfil(perfil)}>
      <aside className="shell-side">
        <CurvasDeNivel className="shell-side__curvas" />
        <PaisajeMenu />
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
        {/* Lo del secretario y el tesorero no entra en la barra del consejero (ya tiene cinco): llega desde su inicio. */}
        {[...secciones.filter((seccion) => porRol(seccion) && (!seccion.barra || seccion.barra.includes(rol))), CONFIGURACION].map(({ to, etiqueta, corta, Icono }) => (
          <NavLink key={to} to={to} className="shell-tabs__link" aria-label={etiqueta}>
            <span className="shell-tabs__icon" aria-hidden="true"><Icono size={21} /></span>
            <span aria-hidden="true">{corta || etiqueta}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
