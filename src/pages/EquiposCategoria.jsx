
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

function EquiposCategoria() {
  const { nombreCategoria } = useParams();
  const nombre = nombresCategorias[nombreCategoria];

  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarEquipos() {
      setCargando(true);
      setError("");
      setEquipos([]);

      try {
        const respuesta = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=tabla`,
          { cache: "no-store" }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No fue posible consultar los equipos."
          );
        }

        if (!Array.isArray(resultado.data?.teams)) {
          throw new Error("La respuesta de Copa Fácil no es válida.");
        }

        if (activo) {
          setEquipos(resultado.data.teams);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || "Ocurrió un error al consultar los equipos.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    if (nombre) {
      cargarEquipos();
    } else {
      setCargando(false);
      setError("Categoría no encontrada.");
    }

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombre]);

  if (!nombre) {
    return (
      <main className="equipos-pagina">
        <div className="equipos-estado">
          <h2>Categoría no encontrada</h2>
          <Link to="/categorias" className="equipos-boton-volver">
            Volver a categorías
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="equipos-pagina">
      <div className="equipos-contenedor">

        <Link
          to={`/categorias/${nombreCategoria}`}
          className="equipos-boton-volver"
        >
          ← Volver a {nombre}
        </Link>

        <header className="equipos-encabezado">
          <span>TEMPORADA OFICIAL 2026-2027</span>
          <h1>EQUIPOS PARTICIPANTES</h1>
          <h2>{nombre.toUpperCase()}</h2>
          <p>
            Conoce los equipos registrados y consulta sus perfiles deportivos.
          </p>
          <div className="equipos-linea"></div>
        </header>

        <section className="equipos-resumen">
          <div>
            <strong>{cargando ? "—" : equipos.length}</strong>
            <span>EQUIPOS PARTICIPANTES</span>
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

        <section className="equipos-listado">
          <div className="equipos-titulo-seccion">
            <div>
              <span>COMPETENCIA OFICIAL</span>
              <h2>Equipos de {nombre}</h2>
            </div>
            {!cargando && !error && (
              <span className="equipos-total">
                {equipos.length} {equipos.length === 1 ? "equipo" : "equipos"}
              </span>
            )}
          </div>

          {cargando ? (
            <div className="equipos-estado">
              <div className="equipos-cargando"></div>
              <p>Consultando equipos en Copa Fácil...</p>
            </div>
          ) : error ? (
            <div className="equipos-estado equipos-error">
              <strong>No fue posible cargar los equipos</strong>
              <p>{error}</p>
            </div>
          ) : equipos.length === 0 ? (
            <div className="equipos-estado">
              <span className="equipos-vacio-icono">⚽</span>
              <h3>Próximamente</h3>
              <p>
                Todavía no hay equipos registrados en esta categoría.
              </p>
            </div>
          ) : (
            <div className="equipos-grid-nuevo">
              {equipos.map((equipo, indice) => (
                <Link
                  key={equipo.id}
                  to={`/categorias/${nombreCategoria}/equipos/${equipo.id}`}
                  className="equipo-tarjeta-nueva"
                >
                  <div className="equipo-tarjeta-cabecera">
                    <span>EQUIPO PARTICIPANTE</span>
                    <strong>{String(indice + 1).padStart(2, "0")}</strong>
                  </div>

                  <div className="equipo-tarjeta-cuerpo">
                    <div className="equipo-escudo-contenedor">
                      {equipo.photo ? (
                        <img
                          src={equipo.photo}
                          alt={`Escudo de ${equipo.name}`}
                          className="equipo-escudo-nuevo"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling.style.display = "grid";
                          }}
                        />
                      ) : null}

                      <span
                        className="equipo-escudo-fallback"
                        style={{ display: equipo.photo ? "none" : "grid" }}
                      >
                        {equipo.name?.charAt(0)?.toUpperCase() || "E"}
                      </span>
                    </div>

                    <h3>{equipo.name || "Equipo sin nombre"}</h3>
                    <span className="equipo-categoria-etiqueta">
                      {nombre}
                    </span>

                    <div className="equipo-consultar">
                      VER PERFIL DEL EQUIPO
                      <span>→</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <footer className="equipos-eslogan">
          <strong>Formando talentos, construyendo futuro.</strong>
          <p>LIGAS MUNICIPALES DE NAVOLATO</p>
        </footer>

      </div>
    </main>
  );
}

export default EquiposCategoria;
