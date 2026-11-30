
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function TablaPosiciones() {
  const [tabla, setTabla] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarTabla() {
      try {
        const respuesta = await fetch("/api/copafacil");
        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.upstreamStatus !== 200) {
          throw new Error("No fue posible consultar Copa Fácil.");
        }

        if (!resultado.data?.teams) {
          throw new Error("Copa Fácil no devolvió una tabla válida.");
        }

        setTabla(resultado.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    cargarTabla();
  }, []);

  return (
    <main className="public-section">
      <Link to="/categorias/prueba-tecnica" className="boton-volver">
        ← Volver a PRUEBA TÉCNICA
      </Link>

      <section className="detalle-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>PRUEBA TÉCNICA</h1>
        <p>Tabla de posiciones · Primera Fase</p>
      </section>

      {cargando ? (
        <p>Consultando clasificación...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>Pos.</th>
                <th style={{ textAlign: "left" }}>Equipo</th>
                {tabla.header.map((columna) => (
                  <th key={columna.cod}>{columna.title1}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {tabla.teams.map((equipo) => (
                <tr key={equipo.id}>
                  <td>{equipo.position + 1}</td>
                  <td style={{ textAlign: "left", whiteSpace: "nowrap" }}>
                    <img
                      src={equipo.photo}
                      alt=""
                      width="28"
                      height="28"
                      style={{ verticalAlign: "middle", marginRight: "8px" }}
                    />
                    {equipo.name}
                  </td>

                  {tabla.header.map((columna) => {
                    const dato = equipo.tableData.find(
                      (item) => String(item.cod) === String(columna.cod)
                    );

                    return (
                      <td key={columna.cod}>
                        {dato?.value ?? "-"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default TablaPosiciones;
