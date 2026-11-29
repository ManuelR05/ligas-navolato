
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../PaginaPublica.css";


function DetallePublicacion() {
  const { id } = useParams();

  const [publicacion, setPublicacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [comentarios, setComentarios] = useState([]);
  const [nombre, setNombre] = useState("");
  const [contenido, setContenido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensajeComentario, setMensajeComentario] = useState("");
  const [visitas, setVisitas] = useState(0);
const visitaRegistrada = useRef(null);

  useEffect(() => {
    async function cargarPublicacion() {
      const { data, error } = await supabase
        .from("publicaciones")
        .select("*")
        .eq("id", id)
        .eq("estado", "publicado")
        .maybeSingle();

      if (error) {
        setError("No fue posible cargar la publicación.");
      } else {
        setPublicacion(data);

        if (data && visitaRegistrada.current !== id) {
          visitaRegistrada.current = id;

          await supabase
            .from("visitas")
            .insert({
              publicacion_id: id,
            });
        }

        const { count, error: errorVisitas } = await supabase
          .from("visitas")
          .select("*", { count: "exact", head: true })
          .eq("publicacion_id", id);

        if (!errorVisitas) {
          setVisitas(count || 0);
        }
      }

      setCargando(false);
    }

    cargarPublicacion();
  }, [id]);

  async function cargarComentarios() {
    const { data, error } = await supabase
      .from("comentarios")
      .select("*")
      .eq("publicacion_id", id)
      .order("created_at", { ascending: true });

    if (!error) {
      setComentarios(data || []);
    }
  }

  useEffect(() => {
    cargarComentarios();
  }, [id]);

  async function publicarComentario(e) {
    e.preventDefault();
    setMensajeComentario("");

    const nombreLimpio = nombre.trim();
    const contenidoLimpio = contenido.trim();

    if (!nombreLimpio || !contenidoLimpio) {
      setMensajeComentario("Escribe tu nombre y tu comentario.");
      return;
    }

    if (nombreLimpio.length > 100 || contenidoLimpio.length > 2000) {
      setMensajeComentario(
        "El nombre o comentario excede el límite permitido."
      );
      return;
    }

    setEnviando(true);

    const { error } = await supabase
      .from("comentarios")
      .insert({
        publicacion_id: id,
        nombre: nombreLimpio,
        contenido: contenidoLimpio,
      });

    if (error) {
      console.error("Error al publicar comentario:", error);
      setMensajeComentario("Error: " + error.message);
    } else {
      setNombre("");
      setContenido("");
      setMensajeComentario("¡Tu comentario se publicó correctamente!");
      await cargarComentarios();
    }

    setEnviando(false);
  }

    function compartirWhatsApp() {
    const url = window.location.href;
    const texto = `${publicacion.titulo}\n\nLigas Municipales de Navolato 2026-2027\n\n${url}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(texto)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function compartirFacebook() {
    const url = window.location.href;

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }
  function mostrarFecha(fecha) {
    if (!fecha) return "";

    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const estilos = {
    seccion: {
      marginTop: "40px",
      padding: "25px",
      background: "#f5f6f7",
      borderRadius: "14px",
    },

    encabezado: {
      background: "#c9232b",
      color: "#fff",
      padding: "22px",
      borderRadius: "12px",
      marginBottom: "22px",
    },

    formulario: {
      background: "#e8f5ec",
      padding: "22px",
      borderRadius: "12px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
    },

    tarjeta: {
      background: "#fff",
      padding: "22px",
      borderRadius: "12px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
    },

    etiqueta: {
      display: "block",
      fontWeight: "bold",
      marginBottom: "8px",
      color: "#333",
    },

    campo: {
      display: "block",
      width: "100%",
      padding: "13px",
      border: "1px solid #d5d5d5",
      borderRadius: "8px",
      boxSizing: "border-box",
      fontSize: "15px",
      fontFamily: "inherit",
      outlineColor: "#c9232b",
      background: "#fff",
      color: "#222",
    },

    boton: {
      background: "#c9232b",
      color: "#fff",
      border: "none",
      padding: "13px 22px",
      borderRadius: "8px",
      fontWeight: "bold",
      fontSize: "15px",
      cursor: "pointer",
      width: "100%",
    },
  };

  if (cargando) {
    return (
      <main className="noticias-contenedor">
        Cargando publicación...
      </main>
    );
  }

  if (error || !publicacion) {
    return (
      <main className="noticias-contenedor">
        <h2>Publicación no disponible</h2>
        <p>{error || "Esta publicación no existe o no está publicada."}</p>
        <Link to="/noticias" className="boton-volver">
          ← Volver a noticias
        </Link>
      </main>
    );
  }

  return (
    <main className="noticias-contenedor">
      <Link to="/noticias" className="boton-volver">
        ← Volver a noticias y convocatorias
      </Link>

      <header className="noticias-encabezado">
        <h1>
          {publicacion.tipo === "convocatoria"
            ? "CONVOCATORIA OFICIAL"
            : "NOTICIAS"}
        </h1>
        <p>Ligas Municipales de Navolato</p>
        <p>Temporada 2026-2027</p>
        <strong>Formando talentos, construyendo futuro.</strong>
      </header>

      <article className="detalle-publicacion">
        {publicacion.imagen_url && (
          <img
            className="detalle-publicacion-imagen"
            src={publicacion.imagen_url}
            alt={publicacion.titulo}
          />
        )}

        <div className="detalle-publicacion-contenido">
          <div className="noticia-fecha">
            {publicacion.tipo === "convocatoria"
              ? "CONVOCATORIA OFICIAL"
              : "NOTICIA"}
          </div>

          <h2 className="detalle-publicacion-titulo">
            {publicacion.titulo}
          </h2>

          {publicacion.fecha_publicacion && (
            <p className="detalle-publicacion-fecha">
              {mostrarFecha(publicacion.fecha_publicacion)}
            </p>
          )}
                    <p
            style={{
              color: "#168447",
              fontWeight: "bold",
              fontSize: "15px",
              marginTop: "10px",
            }}
          >
            👁️ {visitas} visitas
          </p>

          <div className="detalle-publicacion-texto">
            {publicacion.contenido}
          </div>

          {publicacion.archivo_url && (
            <div className="detalle-publicacion-documento">
              <a
                href={publicacion.archivo_url}
                target="_blank"
                rel="noreferrer"
                className="boton-volver"
              >
                Consultar documento PDF
              </a>
            </div>
          )}
        </div>
      </article>

      {/* BOTONES PARA COMPARTIR */}
      <section
        style={{
          marginTop: "20px",
          padding: "20px",
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
        }}
      >
        <h3 style={{ marginTop: 0, color: "#333" }}>
          📢 ¡Comparte esta publicación!
        </h3>

        <p style={{ color: "#666" }}>
          Ayúdanos a difundir las noticias y convocatorias de nuestras ligas.
        </p>

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={compartirWhatsApp}
            style={{
              background: "#25D366",
              color: "#fff",
              border: "none",
              padding: "13px 22px",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "15px",
              cursor: "pointer",
              flex: "1",
              minWidth: "150px",
            }}
          >
            WhatsApp
          </button>

          <button
            type="button"
            onClick={compartirFacebook}
            style={{
              background: "#1877F2",
              color: "#fff",
              border: "none",
              padding: "13px 22px",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "15px",
              cursor: "pointer",
              flex: "1",
              minWidth: "150px",
            }}
          >
            Facebook
          </button>
        </div>
      </section>

      <section style={estilos.seccion}>
        <div style={estilos.encabezado}>
          <h2 style={{ margin: "0 0 8px" }}>
            💬 Participa con tu opinión
          </h2>
          <p style={{ margin: 0 }}>
            Tu opinión es importante para nuestra comunidad deportiva.
          </p>
        </div>

        <div style={estilos.formulario}>
          <h3 style={{ marginTop: 0, color: "#333" }}>
            Deja tu comentario
          </h3>

          <form onSubmit={publicarComentario}>
            <div style={{ marginBottom: "18px" }}>
              <label
                htmlFor="nombre-comentario"
                style={estilos.etiqueta}
              >
                Tu nombre
              </label>

              <input
                id="nombre-comentario"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={100}
                required
                placeholder="Escribe tu nombre"
                style={estilos.campo}
              />
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label
                htmlFor="contenido-comentario"
                style={estilos.etiqueta}
              >
                Tu comentario
              </label>

              <textarea
                id="contenido-comentario"
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                maxLength={2000}
                required
                rows={5}
                placeholder="¿Qué opinas sobre esta publicación?"
                style={{
                  ...estilos.campo,
                  resize: "vertical",
                  minHeight: "120px",
                }}
              />

              <small style={{ color: "#777" }}>
                Máximo 2000 caracteres.
              </small>
            </div>

            <button
              type="submit"
              disabled={enviando}
              style={{
                ...estilos.boton,
                opacity: enviando ? 0.65 : 1,
                cursor: enviando ? "wait" : "pointer",
              }}
            >
              {enviando ? "Publicando..." : "Publicar comentario"}
            </button>

            {mensajeComentario && (
              <p
                role="status"
                style={{
                  marginTop: "15px",
                  padding: "12px",
                  borderRadius: "8px",
                  background: mensajeComentario.includes("correctamente")
                    ? "#e8f5ec"
                    : "#fdeaea",
                  color: mensajeComentario.includes("correctamente")
                    ? "#176b35"
                    : "#a51d25",
                }}
              >
                {mensajeComentario}
              </p>
            )}
          </form>
        </div>

        <div style={{ marginTop: "25px" }}>
          <h3 style={{ color: "#333" }}>
            Comentarios publicados ({comentarios.length})
          </h3>

          {comentarios.length === 0 ? (
            <div style={estilos.tarjeta}>
              <p style={{ margin: 0, color: "#666" }}>
                Aún no hay comentarios. ¡Sé el primero en participar!
              </p>
            </div>
          ) : (
            comentarios.map((comentario) => (
              <article
                key={comentario.id}
                style={{
                  ...estilos.tarjeta,
                  borderLeft: "5px solid #168447",
                }}
              >
                <strong
                  style={{ color: "#c9232b", fontSize: "16px" }}
                >
                  {comentario.nombre}
                </strong>

                <p
                  style={{
                    margin: "12px 0",
                    color: "#444",
                    lineHeight: "1.6",
                    overflowWrap: "anywhere",
                  }}
                >
                  {comentario.contenido}
                </p>

                <small style={{ color: "#888" }}>
                  {mostrarFecha(comentario.created_at)}
                </small>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default DetallePublicacion;
