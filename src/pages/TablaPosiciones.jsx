
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const categorias = {
  panalitos: "Pañalitos",
  chupones: "Chupones",
  pandas: "Pandas",
  osos: "Osos",
  infantil: "Infantil",
  "juvenil-a": "Juvenil A",
  "juvenil-b": "Juvenil B",
  "juvenil-c": "Juvenil C",
  "libre-femenil": "Libre Femenil",
  "prueba-tecnica": "PRUEBA TÉCNICA"
};

function TablaPosiciones() {
  const { nombreCategoria } = useParams();
  const nombre = categorias[nombreCategoria];

  const [tabla, setTabla] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarTabla() {
      setCargando(true);
      setError("");
      setTabla(null);

      try {
        if (!nombre) {
          throw new Error("Categoría no encontrada.");
        }

        const respuesta = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}`,
          { cache: "no-store" }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No fue posible consultar Copa Fácil."
          );
        }

        if (!resultado.data || !Array.isArray(resultado.data.teams)) {
          throw new Error("Copa Fácil no devolvió una tabla válida.");
        }

        if (activo) {
          setTabla(resultado.data);
        }
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarTabla();

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombre]);

  const obtenerDato = (equipo, cod) => {
    const dato = (equipo.tableData || []).find(
      (item) => String(item.cod) === String(cod)
    );

    return dato?.value ?? "0";
  };

  return (
    <main className="public-section tabla-institucional">

      <Link
        to={`/categorias/${nombreCategoria}`}
        className="tabla-volver"
      >
        <span>←</span> Volver a {nombre}
      </Link>

      <section className="tabla-portada">
        <div className="tabla-portada-contenido">
          <span className="tabla-temporada">
            LIGAS MUNICIPALES DE NAVOLATO
          </span>

          <span className="tabla-temporada-secundaria">
            TEMPORADA 2026–2027
          </span>

          <h1>{nombre?.toUpperCase() || "CATEGORÍA"}</h1>

          <div className="tabla-linea-decorativa" />

          <p>CLASIFICACIÓN OFICIAL</p>

          <span className="tabla-fase">
            PRIMERA FASE · TABLA DE POSICIONES
          </span>
        </div>

        <div className="tabla-portada-icono">
          <span>🏆</span>
        </div>
      </section>

      {cargando ? (
        <div className="tabla-estado">
          <div className="tabla-spinner" />
          <h3>Consultando clasificación</h3>
          <p>Obteniendo información oficial de Copa Fácil...</p>
        </div>
      ) : error ? (
        <div className="tabla-estado tabla-error">
          <span>!</span>
          <h3>No fue posible cargar la clasificación</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          <section className="tabla-resumen">
            <div>
              <span className="tabla-resumen-etiqueta">
                COMPETENCIA
              </span>
              <strong>{nombre}</strong>
            </div>

            <div>
              <span className="tabla-resumen-etiqueta">
                EQUIPOS PARTICIPANTES
              </span>
              <strong>{tabla.teams.length}</strong>
            </div>

            <div>
              <span className="tabla-resumen-etiqueta">
                TEMPORADA
              </span>
              <strong>2026–2027</strong>
            </div>
          </section>

          <div className="tabla-seccion-titulo">
            <div>
              <span>COMPETICIÓN OFICIAL</span>
              <h2>Tabla de posiciones</h2>
            </div>

            <span className="tabla-en-vivo">
              <i />
              COPA FÁCIL
            </span>
          </div>

          {tabla.teams.length === 0 ? (
            <div className="tabla-estado">
              <span>⚽</span>
              <h3>Sin equipos registrados</h3>
              <p>
                Todavía no hay equipos registrados en esta categoría.
              </p>
            </div>
          ) : (
            <>
              <p className="tabla-instruccion">
                En celulares, desliza la tabla horizontalmente para consultar
                todas las estadísticas.
              </p>

              <div className="tabla-desktop">
                <div className="tabla-scroll">
                  <table className="tabla-deportiva">
                    <thead>
                      <tr>
                        <th className="tabla-col-pos">POS.</th>
                        <th className="tabla-col-equipo">EQUIPO</th>

                        {tabla.header.map((columna) => (
                          <th key={columna.cod} title={columna.title2}>
                            {columna.title1}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {tabla.teams.map((equipo, index) => (
                        <tr
                          key={equipo.id}
                          className={
                            index < 3
                              ? `tabla-puesto-${index + 1}`
                              : ""
                          }
                        >
                          <td className="tabla-posicion">
                            <strong>{index + 1}</strong>
                          </td>

                          <td className="tabla-nombre-equipo">
                            {equipo.photo && (
                              <img
                                src={equipo.photo}
                                alt=""
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            <strong>{equipo.name}</strong>
                          </td>

                          {tabla.header.map((columna) => (
                            <td
                              key={columna.cod}
                              className={
                                String(columna.cod) === "0"
                                  ? "tabla-puntos"
                                  : ""
                              }
                            >
                              {obtenerDato(equipo, columna.cod)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tabla-leyenda">
                <span><strong>Pts:</strong> Puntos</span>
                <span><strong>J:</strong> Juegos</span>
                <span><strong>G:</strong> Ganados</span>
                <span><strong>E:</strong> Empates</span>
                <span><strong>P:</strong> Perdidos</span>
                <span><strong>GF:</strong> Goles a favor</span>
                <span><strong>GC:</strong> Goles en contra</span>
                <span><strong>DIF:</strong> Diferencia de goles</span>
                <span><strong>%:</strong> Aprovechamiento</span>
              </div>
            </>
          )}
        </>
      )}

      <footer className="tabla-pie">
        <strong>LIGAS NAVOLATO</strong>
        <span>Formando talentos, construyendo futuro.</span>
        <small>Temporada 2026–2027</small>
      </footer>

    </main>
  );
}

export default TablaPosiciones;
