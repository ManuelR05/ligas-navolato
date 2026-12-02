
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function TablaGoleadores() {
  const { nombreCategoria } = useParams();

  const [goleadores, setGoleadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarGoleadores() {
      setCargando(true);
      setError("");

      try {
        if (!nombreCategoria) {
          throw new Error("Categoría no encontrada.");
        }

        const respuesta = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=ranking&ranking=ART`,
          { cache: "no-store" }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No fue posible consultar los goleadores."
          );
        }

        let datos = resultado.data;

        if (typeof datos === "string") {
          datos = JSON.parse(datos);
        }

        if (!Array.isArray(datos.players)) {
          throw new Error("Copa Fácil no devolvió una lista válida.");
        }

        if (activo) {
          setGoleadores(datos.players);
        }

      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarGoleadores();

    return () => {
      activo = false;
    };
  }, [nombreCategoria]);

  return (
    <main className="public-section tabla-institucional">

      {/* BOTÓN PARA VOLVER A CATEGORÍAS */}
      <Link
        to="/categorias"
        className="boton-volver"
        style={{
          display: "inline-block",
          marginBottom: "20px",
          textDecoration: "none"
        }}
      >
        ← Volver a categorías
      </Link>

      {/* PORTADA INSTITUCIONAL */}
      <section className="tabla-portada">
        <div className="tabla-portada-contenido">

          <span className="tabla-temporada">
            LIGAS MUNICIPALES DE NAVOLATO
          </span>

          <span className="tabla-temporada-secundaria">
            TEMPORADA 2026–2027
          </span>

          <h1>TABLA DE GOLEADORES</h1>

          <div className="tabla-linea-decorativa" />

          <p>RANKING OFICIAL DE ANOTADORES</p>

          <span className="tabla-fase">
            {nombreCategoria?.toUpperCase()}
          </span>

        </div>

        <div className="tabla-portada-icono">
          <span>⚽</span>
        </div>
      </section>

      {/* ESTADOS DE LA CONSULTA */}
      {cargando ? (
        <div className="tabla-estado">
          <div className="tabla-spinner" />
          <h3>Consultando goleadores</h3>
          <p>Obteniendo estadísticas de Copa Fácil...</p>
        </div>

      ) : error ? (
        <div className="tabla-estado tabla-error">
          <h3>No fue posible cargar los goleadores</h3>
          <p>{error}</p>
        </div>

      ) : goleadores.length === 0 ? (
        <div className="tabla-estado">
          <h3>Sin goleadores registrados</h3>
          <p>
            Todavía no hay goles registrados en esta categoría.
          </p>
        </div>

      ) : (
        <>
          <div className="tabla-seccion-titulo">
            <div>
              <span>COMPETICIÓN OFICIAL</span>
              <h2>Clasificación de goleadores</h2>
            </div>

            <span className="tabla-en-vivo">
              <i />
              COPA FÁCIL
            </span>
          </div>

          <p className="tabla-instruccion">
            Desliza horizontalmente para consultar la tabla en celulares.
          </p>

          <div className="tabla-desktop">
            <div className="tabla-scroll">

              <table className="tabla-deportiva">
                <thead>
                  <tr>
                    <th>POS.</th>
                    <th>JUGADOR</th>
                    <th>EQUIPO</th>
                    <th>GOLES</th>
                  </tr>
                </thead>

                <tbody>
                  {goleadores.map((jugador, index) => (
                    <tr key={jugador.playerId || index}>

                      <td className="tabla-posicion">
                        <strong>
                          {jugador.position || index + 1}
                        </strong>
                      </td>

                      <td className="tabla-nombre-equipo">
                        <strong>
                          {jugador.nickName || jugador.name}
                        </strong>
                      </td>

                      <td>{jugador.teamName}</td>

                      <td className="tabla-puntos">
                        <strong>
                          {jugador.data?.[0] ?? "0"}
                        </strong>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          </div>
        </>
      )}

      {/* PIE INSTITUCIONAL */}
      <footer className="tabla-pie">
        <strong>LIGAS NAVOLATO</strong>
        <span>Formando talentos, construyendo futuro.</span>
        <small>Temporada 2026–2027</small>
      </footer>

    </main>
  );
}

export default TablaGoleadores;
