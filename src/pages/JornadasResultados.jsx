
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const nombresCategorias = {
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

// Copa Fácil entrega time_millis en milisegundos.
function obtenerFechaHora(timeMillis) {
  const valor = Number(timeMillis);

  if (!Number.isFinite(valor) || valor <= 0) {
    return { fecha: null, hora: null };
  }

  const fechaPartido = new Date(valor);

  if (Number.isNaN(fechaPartido.getTime())) {
    return { fecha: null, hora: null };
  }

  const opcionesFecha = {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Mazatlan"
  };

  const opcionesHora = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Mazatlan"
  };

  return {
    fecha: new Intl.DateTimeFormat("es-MX", opcionesFecha)
      .format(fechaPartido)
      .replace(/^./, (letra) => letra.toUpperCase()),
    hora: new Intl.DateTimeFormat("es-MX", opcionesHora)
      .format(fechaPartido)
  };
}

function JornadasResultados() {
  const { nombreCategoria } = useParams();
  const nombre = nombresCategorias[nombreCategoria];

  const [jornadas, setJornadas] = useState([]);
  const [jornadaSeleccionada, setJornadaSeleccionada] = useState("");
  const [partidos, setPartidos] = useState([]);
  const [escudos, setEscudos] = useState({});

  const [cargandoJornadas, setCargandoJornadas] = useState(true);
  const [cargandoPartidos, setCargandoPartidos] = useState(false);
  const [error, setError] = useState("");

  // Consultar jornadas y equipos de la categoría seleccionada.
  useEffect(() => {
    let activo = true;

    async function iniciar() {
      setCargandoJornadas(true);
      setJornadas([]);
      setJornadaSeleccionada("");
      setPartidos([]);
      setEscudos({});
      setError("");

      try {
        if (!nombre) {
          throw new Error("Categoría no encontrada.");
        }

        const categoria = encodeURIComponent(nombreCategoria);

        const [respuestaJornadas, respuestaTabla] = await Promise.all([
          fetch(`/api/copafacil?categoria=${categoria}&tipo=jornadas`),
          fetch(`/api/copafacil?categoria=${categoria}&tipo=tabla`)
        ]);

        const [resultadoJornadas, resultadoTabla] = await Promise.all([
          respuestaJornadas.json(),
          respuestaTabla.json()
        ]);

        if (
          !respuestaJornadas.ok ||
          resultadoJornadas.upstreamStatus !== 200
        ) {
          throw new Error(
            resultadoJornadas.error ||
            "No se pudieron consultar las jornadas."
          );
        }

        if (activo) {
          const listaJornadas = Array.isArray(resultadoJornadas.data)
            ? resultadoJornadas.data
            : [];

          setJornadas(listaJornadas);

          if (
            resultadoTabla.upstreamStatus === 200 &&
            Array.isArray(resultadoTabla.data?.teams)
          ) {
            const fotos = {};

            resultadoTabla.data.teams.forEach((equipo) => {
              if (equipo.id && equipo.photo) {
                fotos[equipo.id] = equipo.photo;
              }
            });

            setEscudos(fotos);
          }

          if (listaJornadas.length > 0) {
            setJornadaSeleccionada(String(listaJornadas[0].id));
          }
        }

      } catch (err) {
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargandoJornadas(false);
        }
      }
    }

    iniciar();

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombre]);

  // Consultar los partidos de la jornada seleccionada.
  useEffect(() => {
    if (!jornadaSeleccionada || !nombre) {
      setPartidos([]);
      return;
    }

    let activo = true;

    async function cargarPartidos() {
      setCargandoPartidos(true);
      setPartidos([]);
      setError("");

      try {
        const categoria = encodeURIComponent(nombreCategoria);

        const respuesta = await fetch(
          `/api/copafacil?categoria=${categoria}&tipo=partidos&jornada=${encodeURIComponent(jornadaSeleccionada)}`
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No se pudieron consultar los partidos."
          );
        }

        if (activo) {
          setPartidos(
            Array.isArray(resultado.data) ? resultado.data : []
          );
        }

      } catch (err) {
        if (activo) {
          setPartidos([]);
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargandoPartidos(false);
        }
      }
    }

    cargarPartidos();

    return () => {
      activo = false;
    };
  }, [jornadaSeleccionada, nombreCategoria, nombre]);

  function Escudo({ equipo }) {
    const foto = escudos[equipo?.id];

    return (
      <div style={estilos.escudo}>
        {foto ? (
          <img
            src={foto}
            alt={`Escudo de ${equipo?.name || "equipo"}`}
            style={estilos.imagenEscudo}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <span style={estilos.escudoAlternativo}>
            {(equipo?.name || "E").charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    );
  }

  if (!nombre) {
    return (
      <main style={estilos.contenedor}>
        <h2>Categoría no encontrada</h2>
        <Link to="/categorias">Volver a categorías</Link>
      </main>
    );
  }

  return (
    <main style={estilos.contenedor}>

      <Link
        to={`/categorias/${nombreCategoria}`}
        className="boton-volver"
        style={{ display: "inline-block", marginBottom: "25px" }}
      >
        ← Volver a {nombre}
      </Link>

      <header style={estilos.encabezado}>
        <div style={estilos.balon}>⚽</div>
        <span style={estilos.temporada}>
          TEMPORADA 2026-2027
        </span>

        <h1 style={estilos.titulo}>
          {nombre.toUpperCase()}
        </h1>

        <h2 style={estilos.subtituloTitulo}>
          Jornadas y resultados
        </h2>

        <p style={estilos.subtitulo}>
          Calendario oficial de la competencia.
        </p>
      </header>

      <section style={estilos.selectorSeccion}>
        <label
          htmlFor="selector-jornada"
          style={estilos.etiqueta}
        >
          Selecciona una jornada
        </label>

        {cargandoJornadas ? (
          <p>Cargando jornadas...</p>
        ) : jornadas.length > 0 ? (
          <select
            id="selector-jornada"
            value={jornadaSeleccionada}
            onChange={(e) =>
              setJornadaSeleccionada(e.target.value)
            }
            style={estilos.selector}
          >
            {jornadas.map((jornada) => (
              <option key={jornada.id} value={String(jornada.id)}>
                {jornada.title}
              </option>
            ))}
          </select>
        ) : (
          <p style={estilos.mensaje}>
            Todavía no hay jornadas registradas en esta categoría.
          </p>
        )}
      </section>

      {error && (
        <p style={estilos.error}>{error}</p>
      )}

      <section style={estilos.listaPartidos}>
        {cargandoPartidos ? (
          <p style={estilos.mensaje}>
            Cargando encuentros...
          </p>
        ) : (
          <>
            {partidos.map((partido, indice) => {
              const finalizado =
                partido.status === "STATUS_FINISHED";

              const local = partido.teams?.team_1;
              const visitante = partido.teams?.team_2;

              return (
                <article
                  key={partido.id}
                  style={estilos.tarjeta}
                >
                  <div style={estilos.tarjetaEncabezado}>
                    <span>ENCUENTRO {indice + 1}</span>

                    <span
                      style={{
                        ...estilos.estado,
                        background: finalizado
                          ? "#e5f5eb"
                          : "#fff3d9",
                        color: finalizado
                          ? "#168447"
                          : "#986400"
                      }}
                    >
                      {finalizado
                        ? "FINALIZADO"
                        : "PENDIENTE / EN JUEGO"}
                    </span>
                  </div>

                  <div style={estilos.partido}>
                    <div style={estilos.equipo}>
                      <Escudo equipo={local} />

                      <strong style={estilos.nombreEquipo}>
                        {local?.name || "Equipo local"}
                      </strong>
                    </div>

                    <div style={estilos.marcador}>
                      {finalizado ? (
                        <>
                          <span>
                            {partido.result?.pts1 ?? 0}
                          </span>

                          <small>VS</small>

                          <span>
                            {partido.result?.pts2 ?? 0}
                          </span>
                        </>
                      ) : (
                        <small style={{ fontSize: "20px" }}>
                          VS
                        </small>
                      )}
                    </div>

                    <div style={estilos.equipo}>
                      <Escudo equipo={visitante} />

                      <strong style={estilos.nombreEquipo}>
                        {visitante?.name || "Equipo visitante"}
                      </strong>
                    </div>
                  </div>

                  {(() => {
                    const { fecha, hora } = obtenerFechaHora(partido.time_millis);
                    const sitio = partido.local?.trim();

                    return (
                      <div style={estilos.programacion}>
                        <div style={estilos.datoProgramacion}>
                          <span aria-hidden="true">📅</span>
                          <span>{fecha || "Fecha por definir"}</span>
                        </div>

                        <div style={estilos.datoProgramacion}>
                          <span aria-hidden="true">🕒</span>
                          <span>{hora ? `${hora} h` : "Hora por definir"}</span>
                        </div>

                        <div style={estilos.datoProgramacion}>
                          <span aria-hidden="true">🏟️</span>
                          <span>{sitio || "Estadio por definir"}</span>
                        </div>
                      </div>
                    );
                  })()}

                  <div style={estilos.pieTarjeta}>
                    LIGAS MUNICIPALES DE NAVOLATO
                  </div>
                </article>
              );
            })}

            {!partidos.length && !error && !cargandoJornadas &&
              !cargandoPartidos && jornadas.length > 0 && (
                <p style={estilos.mensaje}>
                  No hay partidos registrados para esta jornada.
                </p>
              )}
          </>
        )}
      </section>

      <footer style={estilos.piePagina}>
        <strong>
          Formando talentos, construyendo futuro.
        </strong>

        <span>
          LIGAS MUNICIPALES DE NAVOLATO · 2026-2027
        </span>
      </footer>

    </main>
  );
}

const estilos = {
  contenedor: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "35px 20px",
    color: "#252525",
    boxSizing: "border-box"
  },
  encabezado: {
    textAlign: "center",
    marginBottom: "35px"
  },
  balon: {
    fontSize: "45px",
    marginBottom: "8px"
  },
  temporada: {
    color: "#168447",
    fontSize: "12px",
    fontWeight: "bold",
    letterSpacing: "2px"
  },
  titulo: {
    color: "#c9232b",
    fontSize: "clamp(27px, 5vw, 40px)",
    margin: "10px 0"
  },
  subtituloTitulo: {
    fontSize: "20px",
    margin: "8px 0",
    color: "#333"
  },
  subtitulo: {
    color: "#666",
    margin: 0
  },
  selectorSeccion: {
    maxWidth: "420px",
    margin: "0 auto 30px"
  },
  etiqueta: {
    display: "block",
    fontWeight: "bold",
    marginBottom: "10px"
  },
  selector: {
    width: "100%",
    padding: "13px",
    borderRadius: "9px",
    border: "1px solid #ccc",
    fontSize: "16px",
    background: "white",
    color: "#222"
  },
  listaPartidos: {
    display: "grid",
    gap: "18px"
  },
  tarjeta: {
    background: "#fff",
    border: "1px solid #e7e7e7",
    borderRadius: "15px",
    overflow: "hidden",
    boxShadow: "0 4px 15px rgba(0,0,0,0.06)"
  },
  tarjetaEncabezado: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    padding: "14px 20px",
    background: "#fafafa",
    borderBottom: "1px solid #eee",
    color: "#777",
    fontSize: "11px",
    fontWeight: "bold",
    letterSpacing: "1px"
  },
  estado: {
    padding: "6px 10px",
    borderRadius: "20px",
    letterSpacing: "0"
  },
  partido: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
    alignItems: "center",
    gap: "10px",
    padding: "24px 15px"
  },
  equipo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "10px",
    minWidth: 0
  },
  escudo: {
    width: "65px",
    height: "65px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  imagenEscudo: {
    width: "100%",
    height: "100%",
    objectFit: "contain"
  },
  escudoAlternativo: {
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: "#f0f0f0",
    color: "#c9232b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    fontWeight: "bold"
  },
  nombreEquipo: {
    fontSize: "14px",
    overflowWrap: "anywhere"
  },
  marcador: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "32px",
    fontWeight: "bold",
    color: "#222",
    whiteSpace: "nowrap"
  },
  programacion: {
    display: "flex",
    flexDirection: "column",
    gap: "9px",
    padding: "13px 20px 16px",
    borderTop: "1px solid #f0f0f0",
    color: "#687080",
    fontSize: "13px"
  },
  datoProgramacion: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    lineHeight: 1.4
  },
  pieTarjeta: {
    textAlign: "center",
    padding: "10px",
    background: "#fafafa",
    borderTop: "1px solid #eee",
    fontSize: "10px",
    color: "#999",
    letterSpacing: "1px"
  },
  mensaje: {
    textAlign: "center",
    padding: "30px",
    color: "#666"
  },
  error: {
    color: "#c9232b",
    textAlign: "center"
  },
  piePagina: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    textAlign: "center",
    marginTop: "35px",
    color: "#777",
    fontSize: "12px"
  }
};

export default JornadasResultados;
