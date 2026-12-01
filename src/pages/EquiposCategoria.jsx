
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
          setError(err.message);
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
      <main className="public-section">
        <h2>Categoría no encontrada</h2>
        <Link to="/categorias">Volver a categorías</Link>
      </main>
    );
  }

  return (
    <main className="public-section detalle-categoria">

      <Link
        to={`/categorias/${nombreCategoria}`}
        className="boton-volver"
      >
        ← Volver a {nombre}
      </Link>

      <section className="detalle-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>EQUIPOS PARTICIPANTES</h1>
        <h2>{nombre.toUpperCase()}</h2>
        <p>Equipos oficialmente registrados en Copa Fácil.</p>
      </section>

      <section style={{ marginTop: "35px" }}>

        <h2 className="detalle-titulo">
          🛡️ Equipos de {nombre}
        </h2>

        {cargando ? (
          <p style={{ textAlign: "center" }}>
            Consultando equipos...
          </p>
        ) : error ? (
          <p style={{ textAlign: "center", color: "#c9232b" }}>
            {error}
          </p>
        ) : (
          <>
            <p style={{ textAlign: "center", color: "#666" }}>
              Equipos participantes: <strong>{equipos.length}</strong>
            </p>

            {equipos.length === 0 ? (
              <p style={{ textAlign: "center", color: "#666" }}>
                Todavía no hay equipos registrados en esta categoría.
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: "18px",
                  marginTop: "25px"
                }}
              >
                {equipos.map((equipo, indice) => (
                 
<Link
  key={equipo.id}
  to={`/categorias/${nombreCategoria}/equipos/${equipo.id}`}
  style={{
    display: "flex",
    alignItems: "center",
    gap: "15px",
    padding: "20px",
    background: "#fff",
    borderRadius: "12px",
    border: "1px solid #e7e7e7",
    boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
    textDecoration: "none",
    color: "inherit",
    cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.2s"
  }}
>
  {equipo.photo ? (
    <img
      src={equipo.photo}
      alt={`Escudo de ${equipo.name}`}
      width="60"
      height="60"
      style={{ objectFit: "contain", flexShrink: 0 }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <span
      style={{
        width: "60px",
        height: "60px",
        borderRadius: "50%",
        background: "#e5f5eb",
        color: "#168447",
        display: "grid",
        placeItems: "center",
        fontWeight: "bold",
        flexShrink: 0
      }}
    >
      {equipo.name?.charAt(0) || "E"}
    </span>
  )}

  <div>
    <small style={{ color: "#888" }}>
      EQUIPO {indice + 1}
    </small>

    <h3 style={{ margin: "5px 0", fontSize: "15px" }}>
      {equipo.name}
    </h3>

    <small style={{ color: "#168447", fontWeight: "bold" }}>
      Ver perfil del equipo →
    </small>
  </div>
</Link>

                ))}
              </div>
            )}
          </>
        )}
      </section>

      <div className="categorias-eslogan">
        <strong>Formando talentos, construyendo futuro.</strong>
      </div>

    </main>
  );
}

export default EquiposCategoria;
