
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
  useLocation
} from "react-router-dom";

import "./App.css";
import PaginaPublica from "./PaginaPublica";
import Categorias from "./pages/Categorias";
import DetalleCategoria from "./pages/DetalleCategoria";
import Noticias from "./pages/Noticias";
import Reglamento from "./pages/Reglamento";
import PartidosDelDia from "./pages/PartidosDelDia";
import Login from "./pages/Login";
import { supabase } from "./lib/supabase";
import AdminPublicaciones from "./pages/AdminPublicaciones";
import RecuperarPassword from "./pages/RecuperarPassword";
import DetallePublicacion from "./pages/DetallePublicacion";
import AdminComentarios from "./pages/AdminComentarios";
import TablaPosiciones from "./pages/TablaPosiciones";
import TablaGoleadores from "./pages/TablaGoleadores";
import JornadasResultados from "./pages/JornadasResultados";
import EquiposCategoria from "./pages/EquiposCategoria";
import PerfilEquipo from "./pages/PerfilEquipo";
import EstadisticasJugadores from "./pages/EstadisticasJugadores";
import MejorPortero from "./pages/MejorPortero";
import AdminNotificaciones from "./pages/AdminNotificaciones";
import PushForegroundListener from "./PushForegroundListener";

function PanelAdmin() {
  const [seccion, setSeccion] = useState("Inicio");
  const navigate = useNavigate();

  async function cerrarSesion() {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas cerrar sesión?"
    );

    if (!confirmar) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("No se pudo cerrar la sesión: " + error.message);
      return;
    }

    navigate("/login", { replace: true });
  }

  const menu = [
    { nombre: "Inicio", icono: "🏠" },
    { nombre: "Ligas", icono: "🏆" },
    { nombre: "Categorías", icono: "📋" },
    { nombre: "Equipos", icono: "🛡️" },
    { nombre: "Jugadores", icono: "👥" },
    { nombre: "Partidos", icono: "⚽" },
    { nombre: "Resultados", icono: "📊" },
    { nombre: "Goleadores", icono: "🥇" },
    { nombre: "Credenciales", icono: "🪪" },
    { nombre: "Noticias", icono: "📰" },
    { nombre: "Convocatorias", icono: "📢" },
    { nombre: "Comentarios", icono: "💬" },
    { nombre: "Centro de Notificaciones", icono: "🔔" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">⚽</div>
          <div>
            <h2>LIGAS NAVOLATO</h2>
            <small>ADMINISTRACIÓN DEPORTIVA</small>
          </div>
        </div>

        <div className="menu-title">MENÚ PRINCIPAL</div>

        <nav>
          {menu.map((item) => (
            <button
              key={item.nombre}
              className={`menu-item ${
                seccion === item.nombre ? "active" : ""
              }`}
              onClick={() => setSeccion(item.nombre)}
            >
              <span>{item.icono}</span>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          TEMPORADA 2026-2027
          <strong>Formando talentos, construyendo futuro.</strong>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button onClick={() => navigate("/")}>
            Ver página pública
          </button>

          <div>
            <h3>Instituto Municipal del Deporte</h3>
            <p>Municipio de Navolato, Sinaloa</p>
          </div>

          <div
            className="admin"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <span>👤</span>

            <div>
              <strong>Administrador</strong>
              <small>Panel de control</small>
            </div>

            <button
              onClick={cerrarSesion}
              style={{
                background: "#c9232b",
                color: "white",
                border: "none",
                padding: "10px 15px",
                borderRadius: "7px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              ↪ Cerrar sesión
            </button>
          </div>
        </header>

        <section className="content">
          <div className="welcome">
            <div>
              <span className="eyebrow">TEMPORADA 2026-2027</span>
              <h1>
                {seccion === "Inicio"
                  ? "Panel de administración"
                  : seccion}
              </h1>
              <p>
                Bienvenido al sistema de las Ligas Municipales de Navolato.
              </p>
            </div>
            <div className="welcome-ball">⚽</div>
          </div>

          {seccion === "Inicio" ? (
            <>
              <h2 className="section-title">Resumen general</h2>

              <div className="stats">
                <div className="stat-card">
                  <span>🛡️</span>
                  <small>Equipos registrados</small>
                  <strong>0</strong>
                  <p>Temporada actual</p>
                </div>

                <div className="stat-card">
                  <span>👥</span>
                  <small>Jugadores registrados</small>
                  <strong>0</strong>
                  <p>Temporada actual</p>
                </div>

                <div className="stat-card">
                  <span>⚽</span>
                  <small>Partidos programados</small>
                  <strong>0</strong>
                  <p>Temporada actual</p>
                </div>

                <div className="stat-card">
                  <span>🏆</span>
                  <small>Categorías activas</small>
                  <strong>0</strong>
                  <p>Temporada actual</p>
                </div>
              </div>

              <div className="info-grid">
                <div className="panel">
                  <h3>Administración de ligas</h3>
                  <p>
                    Desde este panel podrás administrar las distintas
                    categorías y competencias municipales.
                  </p>
                  <button onClick={() => setSeccion("Ligas")}>
                    Administrar ligas →
                  </button>
                </div>

                <div className="panel">
                  <h3>Registro de equipos</h3>
                  <p>
                    Organiza los equipos participantes y sus respectivos
                    jugadores.
                  </p>
                  <button onClick={() => setSeccion("Equipos")}>
                    Consultar equipos →
                  </button>
                </div>
              </div>
            </>
          ) : seccion === "Noticias" ? (
            <div className="panel section-panel">
              <AdminPublicaciones tipo="noticia" />
            </div>
          ) : seccion === "Convocatorias" ? (
            <div className="panel section-panel">
              <AdminPublicaciones tipo="convocatoria" />
            </div>
          ) : seccion === "Comentarios" ? (
            <div className="panel section-panel">
              <AdminComentarios />
            </div>
          ) : seccion === "Centro de Notificaciones" ? (
            <div className="panel section-panel">
              <AdminNotificaciones />
            </div>
          ) : (
            <div className="panel section-panel">
              <h2>{seccion}</h2>
              <p>
                Aquí construiremos el módulo de {seccion.toLowerCase()}.
              </p>
              <p>
                Este apartado se conectará a nuestra base de datos para
                registrar y consultar información.
              </p>
              <button onClick={() => setSeccion("Inicio")}>
                ← Volver al inicio
              </button>
            </div>
          )}

          <footer>
            LIGAS MUNICIPALES DE NAVOLATO · 2026-2027
            <span>Formando talentos, construyendo futuro.</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

function AdminProtegido() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (activo) {
        setSesion(data.session);
        setCargando(false);
      }
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSesion(session);
        setCargando(false);
      });

    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (cargando) {
    return <p style={{ padding: "30px" }}>Verificando acceso...</p>;
  }

  return sesion
    ? <PanelAdmin />
    : <Navigate to="/login" replace />;
}
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
function App() {
  return (
    <BrowserRouter>
    <ScrollToTop />
      <PushForegroundListener />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <PaginaPublica />
              <Link
                to="/admin"
                style={{
                  position: "fixed",
                  bottom: "20px",
                  right: "20px",
                  padding: "14px 22px",
                  background: "#c9232b",
                  color: "white",
                  textDecoration: "none",
                  borderRadius: "8px",
                  zIndex: 1000
                }}
              >
                Panel administrativo
              </Link>
            </>
          }
        />

        <Route path="/categorias" element={<Categorias />} />
        <Route path="/noticias" element={<Noticias />} />
        <Route path="/noticias/:id" element={<DetallePublicacion />} />
        <Route path="/reglamento" element={<Reglamento />} />
        <Route path="/partidos-del-dia" element={<PartidosDelDia />} />

        <Route
          path="/categorias/:nombreCategoria"
          element={<DetalleCategoria />}
        />

        <Route
          path="/categorias/:nombreCategoria/tabla"
          element={<TablaPosiciones />}
        />

        <Route
          path="/categorias/:nombreCategoria/goleadores"
          element={<TablaGoleadores />}
        />

        <Route
          path="/categorias/:nombreCategoria/estadisticas"
          element={<EstadisticasJugadores />}
        />

        <Route
          path="/categorias/:nombreCategoria/mejor-portero"
          element={<MejorPortero />}
        />

        <Route
          path="/categorias/:nombreCategoria/equipos"
          element={<EquiposCategoria />}
        />

        <Route
          path="/categorias/:nombreCategoria/equipos/:idEquipo"
          element={<PerfilEquipo />}
        />

        <Route
          path="/categorias/:nombreCategoria/resultados"
          element={<JornadasResultados />}
        />

        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminProtegido />} />
        <Route
          path="/recuperar-password"
          element={<RecuperarPassword />}
        />

        <Route
          path="*"
          element={
            <main style={{ padding: "40px", textAlign: "center" }}>
              <h1>Página no encontrada</h1>
              <Link to="/">Volver al inicio</Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
