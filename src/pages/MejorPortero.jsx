
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function MejorPortero() {
  const { nombreCategoria } = useParams();

  const [porteros, setPorteros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarPorteros() {
      setCargando(true);
      setError("");

      try {
        if (!nombreCategoria) {
          throw new Error("Categoría no encontrada.");
        }

        const respuesta = await fetch(
          `/api/copafacil?categoria=${encodeURIComponent(nombreCategoria)}&tipo=ranking&ranking=KEE`,
          { cache: "no-store" }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error(
            resultado.error || "No fue posible consultar los porteros."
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
          setPorteros(datos.players);
        }

      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarPorteros();

    return () => {
      activo = false;
    };
  }, [nombreCategoria]);

  const mejorPortero = porteros[0];

  return (
    <main className="public-section tabla-institucional">

      <Link
        to={`/categorias/${nombreCategoria}`}
        className="boton-volver"
        style={{
          display: "inline-block",
          marginBottom: "20px",
          textDecoration: "none"
        }}
      >
        ← Volver a la categoría
      </Link>

      <section className="tabla-portada">
        <div className="tabla-portada-contenido">

          <span className="tabla-temporada">
            LIGAS MUNICIPALES DE NAVOLATO
          </span>

          <span className="tabla-temporada-secundaria">
            TEMPORADA 2026–2027
          </span>

          <h1>MEJOR PORTERO</h1>

          <div className="tabla-linea-decorativa" />

          <p>RANKING OFICIAL DE PORTEROS</p>

          <span className="tabla-fase">
            {nombreCategoria?.toUpperCase()}
          </span>

        </div>

        <div className="tabla-portada-icono">
          <span>🧤</span>
        </div>
      </section>

      {cargando ? (
        <div className="tabla-estado">
          <div className="tabla-spinner" />
          <h3>Consultando porteros</h3>
          <p>Obteniendo estadísticas de Copa Fácil...</p>
        </div>

      ) : error ? (
        <div className="tabla-estado tabla-error">
          <h3>No fue posible cargar los porteros</h3>
          <p>{error}</p>
        </div>

      ) : porteros.length === 0 ? (
        <div className="tabla-estado">
          <h3>Sin porteros registrados</h3>
          <p>
            Cuando se registren jugadores y estadísticas de porteros
            en esta categoría, aparecerán aquí automáticamente.
          </p>
        </div>

      ) : (
        <>
          <div className="tabla-seccion-titulo">
            <div>
              <span>COMPETICIÓN OFICIAL</span>
              <h2>Clasificación de porteros</h2>
            </div>

            <span className="tabla-en-vivo">
              <i />
              COPA FÁCIL
            </span>
          </div>


<div
  className="tabla-estado"
  style={{
    padding: "30px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px"
  }}
>
  <span style={{ fontSize: "38px" }}>🧤</span>

  <h3>MEJOR PORTERO</h3>

  {mejorPortero.photo && mejorPortero.photo !== "null" && (
    <img
      src={mejorPortero.photo}
      alt={mejorPortero.name}
      style={{
        width: "120px",
        height: "120px",
        objectFit: "cover",
        borderRadius: "50%",
        border: "4px solid #d4af37"
      }}
    />
  )}

  <h2
  style={{
    color: "#c9232b",
    fontSize: "24px",
    fontWeight: "800",
    margin: "5px 0"
  }}
>
  {mejorPortero.nickName || mejorPortero.name}
</h2>

  <div style={{
    display: "flex",
    alignItems: "center",
    gap: "10px"
  }}>
    {mejorPortero.teamPhoto && (
      <img
        src={mejorPortero.teamPhoto}
        alt={mejorPortero.teamName}
        style={{
          width: "38px",
          height: "38px",
          objectFit: "contain"
        }}
      />
    )}

    <p style={{ margin: 0 }}>{mejorPortero.teamName}</p>
  </div>

  <strong>
    {mejorPortero.data?.[0] ?? "0"} GOLES
  </strong>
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
                    <th>PORTERO</th>
                    <th>EQUIPO</th>
                    <th>GOLES</th>
                  </tr>
                </thead>

                <tbody>
                  {porteros.map((portero, index) => (
                    <tr key={portero.playerId || index}>

                      <td className="tabla-posicion">
                        <strong>
                          {portero.position || index + 1}
                        </strong>
                      </td>

                      <td className="tabla-nombre-equipo">
                        <strong>
                          {portero.nickName || portero.name}
                        </strong>
                      </td>

                      <td
  title={portero.teamName}
  style={{
    maxWidth: "150px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  }}
>
  {portero.teamName}
</td>

                      <td
  className="tabla-puntos"
  style={{
    minWidth: "75px",
    width: "75px",
    textAlign: "center",
    whiteSpace: "nowrap"
  }}
>
                        <strong>
                          {portero.data?.[0] ?? "0"}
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

      <footer className="tabla-pie">
        <strong>LIGAS NAVOLATO</strong>
        <span>Formando talentos, construyendo futuro.</span>
        <small>Temporada 2026–2027</small>
      </footer>

    </main>
  );
}

export default MejorPortero;
