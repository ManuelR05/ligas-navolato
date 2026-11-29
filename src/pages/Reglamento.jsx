
import { Link } from "react-router-dom";

function Reglamento() {
  return (
    <main className="public-section">
      <Link to="/" className="boton-volver">
        ← Volver al inicio
      </Link>

      <h2>Reglamento de la Liga</h2>

      <p>
        Consulta los documentos normativos del Sector Amateur
        de la Federación Mexicana de Fútbol.
      </p>

      <div className="category-grid">
        <div className="category-card">
          <span>📘</span>
          <h3>Reglamento del Sector Amateur</h3>
          <p>
            Consulta el documento del Reglamento del Sector Amateur.
          </p>
          <a
            href="https://amateur.fmf.mx/assets/Docs/Reglamentos/SAM.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar reglamento →
          </a>
        </div>

        <div className="category-card">
          <span>📕</span>
          <h3>Reglamento de Sanciones</h3>
          <p>
            Consulta el Reglamento de Sanciones del Sector Amateur.
          </p>
          <a
            href="https://amateur.fmf.mx/assets/Docs/Reglamentos/Sanciones.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar sanciones →
          </a>
        </div>
      </div>
    </main>
  );
}

export default Reglamento;
