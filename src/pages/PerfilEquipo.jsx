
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

const estadisticas = [
  { codigo: 0, nombre: "Puntos", corto: "PTS" },
  { codigo: 1, nombre: "Juegos jugados", corto: "JJ" },
  { codigo: 2, nombre: "Ganados", corto: "G" },
  { codigo: 3, nombre: "Empatados", corto: "E" },
  { codigo: 4, nombre: "Perdidos", corto: "P" },
  { codigo: 5, nombre: "Goles a favor", corto: "GF" },
  { codigo: 6, nombre: "Goles en contra", corto: "GC" },
  { codigo: 7, nombre: "Diferencia de goles", corto: "DIF" },
  { codigo: 8, nombre: "Aprovechamiento", corto: "%" }
];

function PerfilEquipo() {
  const { nombreCategoria, idEquipo } = useParams();
  const nombreCategoriaCompleto = nombresCategorias[nombreCategoria];

  const [equipo, setEquipo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarEquipo() {
      setCargando(true);
      setError("");
      setEquipo(null);

      try {
        const respuesta = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=tabla`,
          { cache: "no-store" }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No fue posible consultar el equipo."
          );
        }

        const equipos = resultado.data?.teams;

        if (!Array.isArray(equipos)) {
          throw new Error("La respuesta de Copa Fácil no es válida.");
        }

        const encontrado = equipos.find(
          (item) => String(item.id) === String(idEquipo)
        );

        if (!encontrado) {
          throw new Error("No se encontró este equipo en la categoría.");
        }

        if (activo) {
          setEquipo(encontrado);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || "Ocurrió un error al consultar el equipo.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    if (nombreCategoriaCompleto && idEquipo) {
      cargarEquipo();
    } else {
      setError("No se encontró la categoría o el equipo.");
      setCargando(false);
    }

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombreCategoriaCompleto, idEquipo]);

  if (!nombreCategoriaCompleto) {
    return (
      <main className="perfil-equipo-pagina">
        <div className="perfil-estado">
          <h2>Categoría no encontrada</h2>
          <Link to="/categorias">Volver a categorías</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="perfil-equipo-pagina">
      <div className="perfil-equipo-contenedor">

        <Link
          to={`/categorias/${nombreCategoria}/equipos`}
          className="perfil-volver"
        >
          ← Volver a equipos
        </Link>

        <header className="perfil-encabezado">
          <span>TEMPORADA OFICIAL 2026-2027</span>
          <h1>PERFIL DEL EQUIPO</h1>
          <h2>{nombreCategoriaCompleto.toUpperCase()}</h2>
          <div className="perfil-linea"></div>
        </header>

        {cargando ? (
          <div className="perfil-estado">
            <div className="perfil-spinner"></div>
            <p>Consultando información del equipo en Copa Fácil...</p>
          </div>
        ) : error ? (
          <div className="perfil-estado perfil-error">
            <h3>No fue posible cargar el perfil</h3>
            <p>{error}</p>
          </div>
        ) : equipo ? (
          <>
            <section className="perfil-equipo-portada">
              <div className="perfil-equipo-escudo">
                {equipo.photo ? (
                  <img
                    src={equipo.photo}
                    alt={`Escudo de ${equipo.name}`}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.nextElementSibling.style.display = "grid";
                    }}
                  />
                ) : null}

                <span
                  className="perfil-escudo-fallback"
                  style={{ display: equipo.photo ? "none" : "grid" }}
                >
                  {equipo.name?.charAt(0)?.toUpperCase() || "E"}
                </span>
              </div>

              <div className="perfil-equipo-identidad">
                <span>EQUIPO PARTICIPANTE</span>
                <h2>{equipo.name || "Equipo sin nombre"}</h2>
                <p>
                  {nombreCategoriaCompleto} · Temporada 2026-2027
                </p>
                <span className="perfil-equipo-oficial">
                  LIGAS MUNICIPALES DE NAVOLATO
                </span>
              </div>
            </section>

            <section className="perfil-seccion-estadisticas">
              <div className="perfil-titulo-seccion">
                <div>
                  <span>RENDIMIENTO DEPORTIVO</span>
                  <h2>Estadísticas del equipo</h2>
                </div>
                <span className="perfil-etiqueta-fuente">
                  COPA FÁCIL
                </span>
              </div>

              <div className="perfil-estadisticas-grid">
                {estadisticas.map((estadistica) => {
                  const dato = equipo.tableData?.find(
                    (item) => Number(item.cod) === estadistica.codigo
                  );

                  return (
                    <article
                      className="perfil-estadistica-card"
                      key={estadistica.codigo}
                    >
                      <span>{estadistica.corto}</span>
                      <strong>
                        {dato?.value ?? "0"}
                        {estadistica.codigo === 8 ? "%" : ""}
                      </strong>
                      <small>{estadistica.nombre}</small>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="perfil-plantilla">
              <div className="perfil-titulo-seccion">
                <div>
                  <span>INTEGRANTES DEL EQUIPO</span>
                  <h2>Plantilla de jugadores</h2>
                </div>
              </div>

              <div className="perfil-plantilla-vacia">
                <span>⚽</span>
                <h3>Información de plantilla</h3>
                <p>
                  La plantilla de jugadores estará disponible
                  cuando se consulte la información correspondiente
                  de Copa Fácil.
                </p>
              </div>
            </section>
          </>
        ) : null}

        <footer className="perfil-eslogan">
          <strong>Formando talentos, construyendo futuro.</strong>
          <p>LIGAS MUNICIPALES DE NAVOLATO</p>
        </footer>

      </div>
    </main>
  );
}

export default PerfilEquipo;
