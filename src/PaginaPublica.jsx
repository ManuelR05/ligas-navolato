
import "./PaginaPublica.css";
import logo from "./assets/logo-ligas-navolato.png";
import portada from "./assets/portada-ligas-navolato.png";
import { Link } from "react-router-dom";

function PaginaPublica() {
  return (
    <div className="pagina-publica">
      <header className="public-header">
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

        <nav className="public-nav">
          <Link to="/">Inicio</Link>
          <Link to="/categorias">Categorías</Link>
          <Link to="/noticias">Noticias y convocatorias</Link>
          <Link to="/reglamento">Reglamento de la Liga</Link>
          <a
            href="https://copafacil.com/-9ctel"
            target="_blank"
            rel="noopener noreferrer"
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
            <span>TEMPORADA 2026-2027</span>
            <h1>LIGAS MUNICIPALES DE NAVOLATO</h1>
            <p>Formando talentos, construyendo futuro.</p>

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
