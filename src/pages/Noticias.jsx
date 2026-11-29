
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../PaginaPublica.css";

function Noticias() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarPublicaciones() {
      const { data, error } = await supabase
        .from("publicaciones")
        .select("*")
        .eq("estado", "publicado")
        .in("tipo", ["noticia", "convocatoria"])
        .order("destacada", { ascending: false })
.order("created_at", { ascending: false });

      if (error) {
        setError("No fue posible cargar las publicaciones.");
      } else {
        setPublicaciones(data || []);
      }

      setCargando(false);
    }

    cargarPublicaciones();
  }, []);

  function mostrarFecha(fecha) {
    if (!fecha) return "";

    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="noticias-contenedor">
      <Link to="/" className="boton-volver">
        <span>←</span> Volver al inicio
      </Link>

      <header className="noticias-encabezado">
        <h1>NOTICIAS Y CONVOCATORIAS</h1>
        <p>Ligas Municipales de Navolato</p>
        <p>Temporada 2026-2027</p>
        <strong>Formando talentos, construyendo futuro.</strong>
      </header>

      <h2>Información oficial</h2>

      {cargando && <p>Cargando publicaciones...</p>}

      {error && <p>{error}</p>}

      {!cargando && !error && publicaciones.length === 0 && (
        <p>
          Próximamente encontrarás aquí las noticias y convocatorias oficiales.
        </p>
      )}

      {publicaciones.length > 0 && (
        <>
          <section className="noticia-destacada">
            <div
              className="destacada-imagen"
              onClick={() =>
                window.location.href = `/noticias/${publicaciones[0].id}`
              }
            >
              {publicaciones[0].imagen_url ? (
                <img
                  src={publicaciones[0].imagen_url}
                  alt={publicaciones[0].titulo}
                />
              ) : (
                <div className="destacada-sin-imagen">📰</div>
              )}
            </div>

            <div className="destacada-contenido">
              <span className="destacada-etiqueta">
                {publicaciones[0].tipo === "convocatoria"
                  ? "CONVOCATORIA DESTACADA"
                  : "NOTICIA DESTACADA"}
              </span>

              <h2>{publicaciones[0].titulo}</h2>

              {publicaciones[0].fecha_publicacion && (
                <p>{mostrarFecha(publicaciones[0].fecha_publicacion)}</p>
              )}

              <p className="destacada-resumen">
                {publicaciones[0].contenido}
              </p>

              <button
                className="destacada-boton"
                onClick={() =>
                  window.location.href = `/noticias/${publicaciones[0].id}`
                }
              >
                Leer publicación completa →
              </button>
            </div>
          </section>

          {publicaciones.length > 1 && (
            <>
              <h2 className="noticias-subtitulo">
                Más noticias y convocatorias
              </h2>

              <div className="noticias-grid">
                {publicaciones.slice(1).map((item) => (
                  <article
                    className="noticia-tarjeta"
                    key={item.id}
                    onClick={() =>
                      window.location.href = `/noticias/${item.id}`
                    }
                    style={{ cursor: "pointer" }}
                  >
                    {item.imagen_url ? (
                      <img
                        className="noticia-foto"
                        src={item.imagen_url}
                        alt={item.titulo}
                        style={{
                          width: "100%",
                          height: "220px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <div className="noticia-foto">
                        {item.tipo === "convocatoria" ? "📢" : "📰"}
                      </div>
                    )}

                    <div className="noticia-contenido">
                      <div className="noticia-fecha">
                        {item.tipo === "convocatoria"
                          ? "CONVOCATORIA OFICIAL"
                          : "NOTICIA"}
                      </div>

                      <h3>{item.titulo}</h3>

                      <p style={{ color: "#c9232b", fontWeight: "bold" }}>
                        Leer publicación completa →
                      </p>

                      {item.fecha_publicacion && (
                        <p>{mostrarFecha(item.fecha_publicacion)}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}

export default Noticias;
