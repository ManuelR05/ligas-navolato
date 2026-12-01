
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
          setError(err.message);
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
      <main className="public-section">
        <h2>Categoría no encontrada</h2>
        <Link to="/categorias">Volver a categorías</Link>
      </main>
    );
  }

  return (
    <main className="public-section detalle-categoria">
      <Link
        to={`/categorias/${nombreCategoria}/equipos`}
        className="boton-volver"
      >
        ← Volver a equipos
      </Link>

      <section className="detalle-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>PERFIL DEL EQUIPO</h1>
        <h2>{nombreCategoriaCompleto.toUpperCase()}</h2>
      </section>

      {cargando ? (
        <p style={{ textAlign: "center", marginTop: "35px" }}>
          Consultando información del equipo...
        </p>
      ) : error ? (
        <p style={{ textAlign: "center", color: "#c9232b", marginTop: "35px" }}>
          {error}
        </p>
      ) : equipo ? (
        <>
          <section
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "30px 20px",
              marginTop: "30px",
              textAlign: "center",
              border: "1px solid #e7e7e7",
              boxShadow: "0 4px 15px rgba(0,0,0,0.06)"
            }}
          >
            {equipo.photo && (
              <img
                src={equipo.photo}
                alt={`Escudo de ${equipo.name}`}
                style={{
                  width: "115px",
                  height: "115px",
                  objectFit: "contain",
                  marginBottom: "15px"
                }}
              />
            )}

            <h2 style={{
  margin: "5px 0",
  fontSize: "28px",
  color: "#173b2b",
  fontWeight: "800"
}}>
  {equipo.name}
</h2>

            <p style={{ color: "#777", margin: "8px 0" }}>
              {nombreCategoriaCompleto} · Temporada 2026-2027
            </p>
          </section>

          <section style={{ marginTop: "30px" }}>
            <h2 className="detalle-titulo">
              📊 Estadísticas del equipo
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
                gap: "14px",
                marginTop: "20px"
              }}
            >
              {[
                { codigo: 0, nombre: "Puntos" },
                { codigo: 1, nombre: "Jugados" },
                { codigo: 2, nombre: "Ganados" },
                { codigo: 3, nombre: "Empatados" },
                { codigo: 4, nombre: "Perdidos" },
                { codigo: 5, nombre: "Goles a favor" },
                { codigo: 6, nombre: "Goles en contra" },
                { codigo: 7, nombre: "Diferencia" },
                { codigo: 8, nombre: "Aprovechamiento" }
              ].map((estadistica) => {
                const dato = equipo.tableData?.find(
                  (item) => Number(item.cod) === estadistica.codigo
                );

                return (
                  <article
                    key={estadistica.codigo}
                    style={{
                      background: "#fff",
                      border: "1px solid #e7e7e7",
                      borderRadius: "12px",
                      padding: "20px 12px",
                      textAlign: "center",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.04)"
                    }}
                  >
                    <strong style={{ fontSize: "27px", color: "#168447" }}>
                      {dato?.value ?? "0"}
                      {estadistica.codigo === 8 ? "%" : ""}
                    </strong>

                    <p style={{ margin: "7px 0 0", color: "#666" }}>
                      {estadistica.nombre}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <section
            style={{
              marginTop: "30px",
              background: "#fff",
              border: "1px solid #e7e7e7",
              borderRadius: "12px",
              padding: "24px"
            }}
          >
            <h2 className="detalle-titulo">👥 Plantilla de jugadores</h2>
            <p style={{ color: "#666", textAlign: "center" }}>
              La plantilla estará disponible cuando se registren los
              jugadores del equipo.
            </p>
          </section>
        </>
      ) : null}

      <div className="categorias-eslogan">
        <strong>Formando talentos, construyendo futuro.</strong>
      </div>
    </main>
  );
}

export default PerfilEquipo;
