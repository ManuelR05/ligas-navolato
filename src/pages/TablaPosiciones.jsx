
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
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarTabla();

    return () => {
      activo = false;
    };
  }, [nombreCategoria, nombre]);

  return (
    <main className="public-section">

      <Link
        to={`/categorias/${nombreCategoria}`}
        className="boton-volver"
      >
        ← Volver a {nombre}
      </Link>

      <section className="detalle-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>{nombre?.toUpperCase() || "CATEGORÍA"}</h1>
        <p>Tabla de posiciones · Primera Fase</p>
        <p>Clasificación oficial de Copa Fácil.</p>
      </section>

      {cargando ? (
        <p>Consultando equipos y clasificación...</p>
      ) : error ? (
        <div className="panel">
          <p>{error}</p>
        </div>
      ) : (
        <>
          <h2 className="detalle-titulo">
            Clasificación general
          </h2>

          <p>
            Equipos participantes: {tabla.teams.length}
          </p>

          {tabla.teams.length === 0 ? (
            <p>
              Todavía no hay equipos registrados en esta categoría.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "750px"
                }}
              >
                <thead>
                  <tr>
                    <th>Pos.</th>
                    <th style={{ textAlign: "left" }}>Equipo</th>

                    {tabla.header.map((columna) => (
                      <th key={columna.cod}>
                        {columna.title1}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {tabla.teams.map((equipo, index) => (
                    <tr key={equipo.id}>
                      <td>{index + 1}</td>

                      <td
                        style={{
                          textAlign: "left",
                          whiteSpace: "nowrap"
                        }}
                      >
                        <img
                          src={equipo.photo}
                          alt=""
                          width="30"
                          height="30"
                          style={{
                            verticalAlign: "middle",
                            marginRight: "8px",
                            objectFit: "contain"
                          }}
                        />

                        <strong>{equipo.name}</strong>
                      </td>

                      {tabla.header.map((columna) => {
                        const dato = (equipo.tableData || []).find(
                          (item) =>
                            String(item.cod) === String(columna.cod)
                        );

                        return (
                          <td key={columna.cod}>
                            {dato?.value ?? "0"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <div className="categorias-eslogan">
        <strong>
          Formando talentos, construyendo futuro.
        </strong>
      </div>

    </main>
  );
}

export default TablaPosiciones;
