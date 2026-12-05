
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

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

function EstadisticasJugadores() {
  const { nombreCategoria } = useParams();
  const nombre = nombresCategorias[nombreCategoria];

  const [jugadores, setJugadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null);

  useEffect(() => {
    let activo = true;

    async function cargarEstadisticas() {
      setCargando(true);
      setError("");
      setJugadores([]);

      try {
        const respuestaEquipos = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=tabla`,
          { cache: "no-store" }
        );

        const resultadoEquipos = await respuestaEquipos.json();

        if (
          !respuestaEquipos.ok ||
          resultadoEquipos.upstreamStatus !== 200 ||
          !Array.isArray(resultadoEquipos.data?.teams)
        ) {
          throw new Error("No fue posible consultar los equipos.");
        }

        const equipos = resultadoEquipos.data.teams;

        const resultados = await Promise.all(
          equipos.map(async (equipo) => {
            const respuesta = await fetch(
              `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=jugadores&equipo=${encodeURIComponent(equipo.id)}`,
              { cache: "no-store" }
            );

            const resultado = await respuesta.json();

            if (
              !respuesta.ok ||
              resultado.upstreamStatus !== 200 ||
              !Array.isArray(resultado.data?.players)
            ) {
              throw new Error(
                `No se pudieron consultar los jugadores de ${equipo.name}.`
              );
            }

            return resultado.data.players.map((jugador) => ({
              ...jugador,
              equipo: equipo.name,
              idEquipo: equipo.id
            }));
          })
        );

        if (activo) {
          const todosLosJugadores = resultados
            .flat()
            .sort((a, b) => Number(b["0"] || 0) - Number(a["0"] || 0));

          setJugadores(todosLosJugadores);
        }
      } catch (err) {
        if (activo) {
          setError(
            err.message || "Ocurrió un error al consultar las estadísticas."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    if (nombre) {
      cargarEstadisticas();
    } else {
      setCargando(false);
      setError("Categoría no encontrada.");
    }

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombre]);

  // ==========================================
  // IMPRESIÓN Y GUARDADO PDF PARA IPHONE
  // ==========================================

  const imprimirFicha = () => {
    if (!jugadorSeleccionado) return;

    const jugador = jugadorSeleccionado;

    const esIOS =
      /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    // En computadora y otros dispositivos
    if (!esIOS) {
      window.print();
      return;
    }

    // Abrimos la ventana inmediatamente desde el botón
    const ventana = window.open("", "_blank");

    if (!ventana) {
      alert(
        "No se pudo abrir la ficha. Permite las ventanas emergentes e intenta nuevamente."
      );
      return;
    }

    // Evitar insertar contenido HTML peligroso
    const escapar = (valor) =>
      String(valor ?? "—").replace(/[&<>"']/g, (caracter) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[caracter]);

    const foto = jugador.url
      ? `<img src="${escapar(jugador.url)}" class="foto" alt="Fotografía del jugador">`
      : `<div class="sin-foto">⚽</div>`;

    ventana.document.open();

    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>Ficha deportiva - ${escapar(jugador.name)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: #ffffff;
            color: #222222;
          }

          .ficha {
            max-width: 650px;
            margin: auto;
            border: 2px solid #b5121b;
            border-radius: 14px;
            padding: 22px;
          }

          header {
            text-align: center;
            border-bottom: 2px solid #b5121b;
            padding-bottom: 15px;
          }

          header span {
            color: #b5121b;
            font-size: 12px;
            font-weight: bold;
          }

          h1 {
            font-size: 23px;
            margin-bottom: 5px;
          }

          h2 {
            font-size: 17px;
            margin: 5px;
          }

          .foto {
            display: block;
            width: 125px;
            height: 145px;
            object-fit: cover;
            margin: 20px auto;
            border-radius: 10px;
          }

          .sin-foto {
            text-align: center;
            font-size: 55px;
            margin: 25px;
          }

          .datos,
          .estadisticas {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
            margin: 20px 0;
          }

          .dato,
          .estadistica {
            background: #f3f3f3;
            padding: 13px;
            border-radius: 8px;
            text-align: center;
          }

          .dato span,
          .estadistica span {
            display: block;
            font-size: 11px;
            color: #666666;
            margin-bottom: 7px;
          }

          .estadistica strong {
            font-size: 23px;
            color: #b5121b;
          }

          h3 {
            text-align: center;
          }

          footer {
            text-align: center;
            font-size: 12px;
            margin-top: 25px;
            border-top: 1px solid #dddddd;
            padding-top: 15px;
          }

          .acciones {
            text-align: center;
            margin: 20px auto;
          }

          .acciones button {
            background: #b5121b;
            color: white;
            border: none;
            border-radius: 9px;
            padding: 15px 22px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
          }

          .instrucciones {
            text-align: center;
            font-size: 13px;
            color: #555555;
          }

          @media print {
            body {
              padding: 0;
            }

            .acciones {
              display: none;
            }

            .ficha {
              border: 2px solid #b5121b;
            }

            * {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>

      <body>

        <div class="ficha">

          <header>
            <span>FICHA DEPORTIVA OFICIAL</span>
            <h1>${escapar(jugador.name)}</h1>
            <h2>${escapar(jugador.equipo)}</h2>
          </header>

          ${foto}

          <div class="datos">

            <div class="dato">
              <span>NÚMERO</span>
              <strong>${escapar(jugador.n || "—")}</strong>
            </div>

            <div class="dato">
              <span>POSICIÓN</span>
              <strong>${escapar(jugador.p || "—")}</strong>
            </div>

            <div class="dato">
              <span>NACIMIENTO</span>
              <strong>${escapar(jugador.i || "—")}</strong>
            </div>

            <div class="dato">
              <span>APODO</span>
              <strong>${escapar(jugador.nickname || "—")}</strong>
            </div>

          </div>

          <h3>ESTADÍSTICAS DEPORTIVAS</h3>

          <div class="estadisticas">

            <div class="estadistica">
              <strong>${escapar(jugador["2"] ?? 0)}</strong>
              <span>PARTIDOS</span>
            </div>

            <div class="estadistica">
              <strong>${escapar(jugador["0"] ?? 0)}</strong>
              <span>GOLES</span>
            </div>

            <div class="estadistica">
              <strong>${escapar(jugador["1"] ?? 0)}</strong>
              <span>ASISTENCIAS</span>
            </div>

            <div class="estadistica">
              <strong>${escapar(jugador["14"] ?? 0)}</strong>
              <span>AMARILLAS</span>
            </div>

            <div class="estadistica">
              <strong>${escapar(jugador["16"] ?? 0)}</strong>
              <span>ROJAS</span>
            </div>

          </div>

          <footer>
            LIGAS MUNICIPALES DE NAVOLATO<br>
            TEMPORADA 2026-2027<br>
            Formando talentos, construyendo futuro.
          </footer>

        </div>

        <div class="acciones">

          <button onclick="window.print()">
            🖨️ Imprimir / Guardar PDF
          </button>

          <p class="instrucciones">
            En iPhone utiliza las opciones de impresión y después
            guarda el documento PDF en Archivos.
          </p>

        </div>

      </body>
      </html>
    `);

    ventana.document.close();
  };

  if (!nombre) {
    return (
      <main className="estadisticas-pagina">
        <h2>Categoría no encontrada</h2>
        <Link to="/categorias">Volver a categorías</Link>
      </main>
    );
  }

  return (
    <main className="estadisticas-pagina">
      <div className="estadisticas-contenedor">

        <Link
          to={`/categorias/${nombreCategoria}`}
          className="estadisticas-boton-volver"
        >
          ← Volver a {nombre}
        </Link>

        <header className="estadisticas-encabezado">
          <span>TEMPORADA OFICIAL 2026-2027</span>
          <h1>ESTADÍSTICAS DE JUGADORES</h1>
          <h2>{nombre.toUpperCase()}</h2>
          <p>
            Consulta el rendimiento deportivo de los jugadores de la categoría.
          </p>
        </header>

        <section className="estadisticas-resumen">
          <div>
            <strong>{cargando ? "—" : jugadores.length}</strong>
            <span>JUGADORES</span>
          </div>

          <div>
            <strong>2026-2027</strong>
            <span>TEMPORADA</span>
          </div>

          <div>
            <strong>COPA FÁCIL</strong>
            <span>FUENTE DE INFORMACIÓN</span>
          </div>
        </section>

        <section className="estadisticas-listado">
          <h2>Rendimiento de los jugadores</h2>

          {cargando ? (
            <div className="estadisticas-estado">
              Consultando estadísticas en Copa Fácil...
            </div>
          ) : error ? (
            <div className="estadisticas-estado">
              <strong>No fue posible cargar las estadísticas</strong>
              <p>{error}</p>
            </div>
          ) : jugadores.length === 0 ? (
            <div className="estadisticas-estado">
              <h3>Próximamente</h3>
              <p>
                Todavía no hay jugadores registrados en esta categoría.
              </p>
            </div>
          ) : (
            <div className="estadisticas-tabla-contenedor">
              <table className="estadisticas-tabla">
                <thead>
                  <tr>
                    <th>POS.</th>
                    <th>JUGADOR</th>
                    <th>EQUIPO</th>
                    <th>JUEGOS</th>
                    <th>GOLES</th>
                    <th>ASISTENCIAS</th>
                    <th>AMARILLAS</th>
                    <th>ROJAS</th>
                  </tr>
                </thead>

                <tbody>
                  {jugadores.map((jugador, indice) => (
                    <tr
                      key={`${jugador.idEquipo}-${jugador.name}-${indice}`}
                    >
                      <td>{indice + 1}</td>

                      <td>
                        <button
                          type="button"
                          className="estadisticas-jugador-boton"
                          onClick={() => setJugadorSeleccionado(jugador)}
                        >
                          {jugador.name || "Sin nombre"}
                        </button>
                      </td>

                      <td>{jugador.equipo}</td>
                      <td>{jugador["2"] ?? 0}</td>
                      <td>{jugador["0"] ?? 0}</td>
                      <td>{jugador["1"] ?? 0}</td>
                      <td>{jugador["14"] ?? 0}</td>
                      <td>{jugador["16"] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {jugadorSeleccionado && (
          <div className="ficha-jugador-overlay">
            <div className="ficha-jugador-modal">

              <button
                type="button"
                className="ficha-jugador-cerrar"
                onClick={() => setJugadorSeleccionado(null)}
              >
                ✕
              </button>

              <header className="ficha-jugador-encabezado">
                <span>FICHA DEPORTIVA OFICIAL</span>
                <h2>{jugadorSeleccionado.name}</h2>
                <p>{jugadorSeleccionado.equipo}</p>
              </header>

              <div className="ficha-jugador-foto">
                {jugadorSeleccionado.url ? (
                  <img
                    src={jugadorSeleccionado.url}
                    alt={jugadorSeleccionado.name}
                  />
                ) : (
                  <span>⚽</span>
                )}
              </div>

              <div className="ficha-jugador-datos">
                <div>
                  <span>NÚMERO</span>
                  <strong>{jugadorSeleccionado.n || "—"}</strong>
                </div>

                <div>
                  <span>POSICIÓN</span>
                  <strong>{jugadorSeleccionado.p || "—"}</strong>
                </div>

                <div>
                  <span>NACIMIENTO</span>
                  <strong>{jugadorSeleccionado.i || "—"}</strong>
                </div>

                <div>
                  <span>APODO</span>
                  <strong>{jugadorSeleccionado.nickname || "—"}</strong>
                </div>
              </div>

              <h3 className="ficha-jugador-subtitulo">
                ESTADÍSTICAS DEPORTIVAS
              </h3>

              <div className="ficha-jugador-estadisticas">
                <div>
                  <strong>{jugadorSeleccionado["2"] ?? 0}</strong>
                  <span>PARTIDOS</span>
                </div>

                <div>
                  <strong>{jugadorSeleccionado["0"] ?? 0}</strong>
                  <span>GOLES</span>
                </div>

                <div>
                  <strong>{jugadorSeleccionado["1"] ?? 0}</strong>
                  <span>ASISTENCIAS</span>
                </div>

                <div>
                  <strong>{jugadorSeleccionado["14"] ?? 0}</strong>
                  <span>AMARILLAS</span>
                </div>

                <div>
                  <strong>{jugadorSeleccionado["16"] ?? 0}</strong>
                  <span>ROJAS</span>
                </div>
              </div>

              <div className="ficha-jugador-acciones">
                <button
                  type="button"
                  onClick={imprimirFicha}
                >
                  🖨️ Imprimir / Guardar PDF
                </button>
              </div>

              <footer className="ficha-jugador-pie">
                LIGAS MUNICIPALES DE NAVOLATO · 2026-2027
              </footer>

            </div>
          </div>
        )}

        <footer className="estadisticas-eslogan">
          <strong>Formando talentos, construyendo futuro.</strong>
          <p>LIGAS MUNICIPALES DE NAVOLATO</p>
        </footer>

      </div>
    </main>
  );
}

export default EstadisticasJugadores;
