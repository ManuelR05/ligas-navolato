
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./PartidosDelDia.css";

const ZONA_HORARIA = "America/Mazatlan";

function formatearFecha(fecha) {
  if (!fecha) return "";

  const fechaLocal = new Date(`${fecha}T12:00:00`);

  return new Intl.DateTimeFormat("es-MX", {
    timeZone: ZONA_HORARIA,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(fechaLocal);
}

function formatearHora(timestamp) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: ZONA_HORARIA,
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(new Date(Number(timestamp)));
}

function EscudoEquipo({ nombre, foto }) {
  return (
    <div className="partidos-dia-equipo">
      <div className="partidos-dia-escudo">
        {foto ? (
          <img
            src={foto}
            alt={`Escudo de ${nombre}`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <span>
            {(nombre || "E").charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <strong>{nombre}</strong>
    </div>
  );
}

export default function PartidosDelDia() {
  const [partidos, setPartidos] = useState([]);
  const [fecha, setFecha] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    const consultarPartidos = async () => {
      try {
        const respuesta = await fetch("/api/partidos-del-dia");

        if (!respuesta.ok) {
          throw new Error("No fue posible consultar los partidos.");
        }

        const datos = await respuesta.json();

        if (!activo) return;

        setPartidos(datos.partidos || []);
        setFecha(datos.fecha || "");
        setError("");
      } catch (err) {
        if (activo) {
          setError(
            err.message || "Ocurrió un error al cargar los partidos."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    consultarPartidos();

    // Actualiza los partidos automáticamente cada minuto.
    const intervalo = setInterval(consultarPartidos, 60000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, []);

  const partidosPorCategoria = partidos.reduce((grupos, partido) => {
    const categoria = partido.nombreCategoria || "Otras categorías";

    if (!grupos[categoria]) {
      grupos[categoria] = [];
    }

    grupos[categoria].push(partido);

    return grupos;
  }, {});

  return (
    <main className="partidos-dia-page">

      {/* BOTÓN VOLVER AL INICIO */}
      <div className="partidos-dia-regresar">
        <Link to="/">
          ← Volver al inicio
        </Link>
      </div>

      {/* ENCABEZADO */}
      <section className="partidos-dia-encabezado">
        <span className="partidos-dia-etiqueta">
          LIGAS NAVOLATO
        </span>

        <h1>PARTIDOS DEL DÍA</h1>

        <p className="partidos-dia-fecha">
          {formatearFecha(fecha)}
        </p>

        <p className="partidos-dia-descripcion">
          Consulta los encuentros programados para hoy,
          con sus horarios y estadios.
        </p>
      </section>

      {/* CONTENIDO */}
      <section className="partidos-dia-contenido">
        {cargando ? (
          <div className="partidos-dia-mensaje">
            Cargando partidos...
          </div>
        ) : error ? (
          <div className="partidos-dia-mensaje partidos-dia-error">
            {error}
          </div>
        ) : partidos.length === 0 ? (
          <div className="partidos-dia-vacio">
            <h2>No hay partidos programados para hoy</h2>
            <p>
              Cuando se programen encuentros para esta fecha,
              aparecerán automáticamente en esta sección.
            </p>
          </div>
        ) : (
          <>
            <div className="partidos-dia-resumen">
              <strong>{partidos.length}</strong>

              <span>
                {partidos.length === 1
                  ? "partido programado"
                  : "partidos programados"}
              </span>
            </div>

            {Object.entries(partidosPorCategoria).map(
              ([categoria, encuentros]) => (
                <section
                  className="partidos-dia-categoria"
                  key={categoria}
                >
                  <h2>{categoria}</h2>

                  <div className="partidos-dia-lista">
                    {encuentros.map((partido) => (
                      <article
                        className="partidos-dia-tarjeta"
                        key={`${partido.categoria}-${partido.id}`}
                      >
                        <div className="partidos-dia-hora">
                          {formatearHora(partido.time_millis)}
                        </div>

                        {/* EQUIPOS Y ESCUDOS */}
                        <div className="partidos-dia-equipos">
                          <EscudoEquipo
                            nombre={partido.equipoLocal}
                            foto={partido.escudoLocal}
                          />

                          <span className="partidos-dia-vs">
                            VS
                          </span>

                          <EscudoEquipo
                            nombre={partido.equipoVisitante}
                            foto={partido.escudoVisitante}
                          />
                        </div>

                        {/* ESTADIO */}
                        <div className="partidos-dia-estadio">
                          <span>Estadio:</span>
                          <strong>{partido.estadio}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )
            )}
          </>
        )}
      </section>

      {/* PIE DE PÁGINA */}
      <p className="partidos-dia-pie">
        LIGAS NAVOLATO · TEMPORADA 2026-2027
      </p>

    </main>
  );
}
