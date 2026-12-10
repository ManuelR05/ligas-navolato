
import { useState } from "react";
import { solicitarPermisoNotificaciones } from "./lib/notifications";
import "./PaginaPublica.css";
import logo from "./assets/logo-ligas-navolato.png";
import portada from "./assets/portada-ligas-navolato.png";
import { Link } from "react-router-dom";
import logoImden from "./assets/imden.png";
import logoGobierno from "./assets/gobierno-navolato.png";

function PaginaPublica() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);
  const [mensajeNotificaciones, setMensajeNotificaciones] = useState("");

const activarNotificaciones = async () => {
  const resultado = await solicitarPermisoNotificaciones();

  setMensajeNotificaciones(resultado.message);
};

  return (
    <div className="pagina-publica">
      <header className="public-header">
       <div className="public-logos-institucional">

  <img
    src={logoImden}
    alt="IMDEN - Instituto Municipal de Cultura Física y Deporte de Navolato"
    className="logo-institucional logo-imden"
  />

  <div className="public-brand">
    <img
      src={logo}
      alt="Logotipo oficial de Ligas Navolato"
      className="public-logo"
    />

    <div>
      <h2>LIGAS NAVOLATO</h2>
      <small>FÚTBOL INFANTIL Y JUVENIL</small>
    </div>
  </div>

  <img
    src={logoGobierno}
    alt="Gobierno de Navolato 2024-2027"
    className="logo-institucional logo-gobierno"
  />

</div>

        <button
          type="button"
          className="public-menu-toggle"
          aria-label="Abrir o cerrar menú"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`public-nav ${menuAbierto ? "menu-abierto" : ""}`}>
          <Link to="/" onClick={cerrarMenu}>Inicio</Link>
          <Link to="/categorias" onClick={cerrarMenu}>Categorías</Link>
          <Link to="/partidos-del-dia" onClick={cerrarMenu}>⚽ Partidos del día</Link>
          <Link to="/noticias" onClick={cerrarMenu}>Noticias y convocatorias</Link>
          <Link to="/reglamento" onClick={cerrarMenu}>Reglamento de la Liga</Link>
          <a
            href="https://copafacil.com/-9ctel"
            target="_blank"
            rel="noopener noreferrer"
            onClick={cerrarMenu}
          >
            Copa Fácil
          </a>
        </nav>
      </header>

      <main>
        <section className="public-hero" id="inicio">
          <img
            src={portada}
            alt="Jóvenes jugando fútbol"
            className="hero-imagen"
          />

          <div className="hero-contenido">
            <Link to="/categorias" className="hero-button">
              CONOCE NUESTRAS CATEGORÍAS
            </Link>
          </div>
        </section>

        <section className="public-section" id="ligas">
          <h2>Bienvenidos a nuestras ligas</h2>
          <p>
            El espacio oficial del fútbol infantil y juvenil
            del municipio de Navolato, Sinaloa.
          </p>
<div className="notificaciones-contenedor">
  <button
    type="button"
    className="btn-notificaciones"
    onClick={activarNotificaciones}
  >
    <span className="notificaciones-icono">🔔</span>
    ACTIVAR NOTIFICACIONES
  </button>

  {mensajeNotificaciones && (
    <p className="mensaje-notificaciones" role="status">
      {mensajeNotificaciones}
    </p>
  )}
</div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="footer-contenido">
          <div className="footer-marca">
            <h3>LIGAS MUNICIPALES DE NAVOLATO</h3>
            <p>Temporada 2026-2027</p>
            <strong>Formando talentos, construyendo futuro.</strong>
          </div>

          <div className="footer-contacto">
            <h4>CONTACTO OFICIAL</h4>

            <a href="tel:6673613063" className="footer-enlace">
              <span>📞</span>
              <span>
                <small>Teléfono</small>
                667 361 3063
              </span>
            </a>

            <a
              href="https://www.facebook.com/profile.php?id=61597115361397"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-enlace"
            >
              <span>📘</span>
              <span>
                <small>Facebook oficial</small>
                Ligas Municipales de Navolato
              </span>
            </a>
          </div>
        </div>

        <div className="footer-final">
          © 2026 Ligas Municipales de Navolato. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}

export default PaginaPublica;
