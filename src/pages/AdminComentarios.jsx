
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdminComentarios() {
  const [comentarios, setComentarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [eliminando, setEliminando] = useState(null);

  async function cargarComentarios() {
    setCargando(true);

    const { data, error } = await supabase
      .from("comentarios")
      .select(`
        id,
        nombre,
        contenido,
        created_at,
        publicaciones (titulo)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setMensaje("No se pudieron cargar los comentarios: " + error.message);
    } else {
      setComentarios(data || []);
      setMensaje("");
    }

    setCargando(false);
  }

  useEffect(() => {
    cargarComentarios();
  }, []);

  async function eliminarComentario(id) {
    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar este comentario?"
    );

    if (!confirmar) return;

    setEliminando(id);
    setMensaje("");

    const { error } = await supabase
      .from("comentarios")
      .delete()
      .eq("id", id);

    if (error) {
      setMensaje("No se pudo eliminar el comentario: " + error.message);
    } else {
      setComentarios((actuales) =>
        actuales.filter((comentario) => comentario.id !== id)
      );
      setMensaje("Comentario eliminado correctamente.");
    }

    setEliminando(null);
  }

  function mostrarFecha(fecha) {
    return new Date(fecha).toLocaleString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const estilos = {
    encabezado: {
      background: "#c9232b",
      color: "#fff",
      padding: "24px",
      borderRadius: "12px",
      marginBottom: "22px",
    },
    tarjeta: {
      background: "#fff",
      border: "1px solid #e5e5e5",
      borderLeft: "5px solid #c9232b",
      borderRadius: "10px",
      padding: "20px",
      marginBottom: "16px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    },
    boton: {
      background: "#c9232b",
      color: "#fff",
      border: "none",
      padding: "10px 16px",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "bold",
    },
  };

  if (cargando) {
    return <p>Cargando comentarios...</p>;
  }

  return (
    <div style={{ width: "100%" }}>
      <div style={estilos.encabezado}>
        <h2 style={{ margin: "0 0 8px" }}>
          Administración de comentarios
        </h2>
        <p style={{ margin: 0 }}>
          Ligas Municipales de Navolato 2026-2027
        </p>
        <p style={{ margin: "12px 0 0", fontSize: "14px" }}>
          Consulta y administra los comentarios de los visitantes.
        </p>
      </div>

      <div
        style={{
          background: "#f5f5f5",
          padding: "16px",
          borderRadius: "10px",
          marginBottom: "20px",
          borderLeft: "5px solid #168447",
        }}
      >
        <strong style={{ fontSize: "18px" }}>
          Total de comentarios: {comentarios.length}
        </strong>
      </div>

      {mensaje && (
        <p
          style={{
            padding: "12px",
            borderRadius: "7px",
            background: mensaje.includes("correctamente")
              ? "#e8f5ec"
              : "#fdeaea",
            color: mensaje.includes("correctamente")
              ? "#176b35"
              : "#a51d25",
          }}
        >
          {mensaje}
        </p>
      )}

      {comentarios.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "35px 15px",
            background: "#f8f8f8",
            borderRadius: "10px",
          }}
        >
          <h3>No hay comentarios publicados</h3>
          <p>Cuando los visitantes comenten, aparecerán aquí.</p>
        </div>
      ) : (
        comentarios.map((comentario) => (
          <div key={comentario.id} style={estilos.tarjeta}>
            <h3 style={{ margin: "0 0 12px", color: "#c9232b" }}>
              {comentario.nombre}
            </h3>

            <p style={{ margin: "0 0 12px", color: "#444" }}>
              <strong>Publicación:</strong>{" "}
              {comentario.publicaciones?.titulo ||
                "Publicación no disponible"}
            </p>

            <div
              style={{
                background: "#f7f7f7",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "12px",
                overflowWrap: "anywhere",
                lineHeight: "1.6",
              }}
            >
              {comentario.contenido}
            </div>

            <small style={{ color: "#777" }}>
              {mostrarFecha(comentario.created_at)}
            </small>

            <div style={{ marginTop: "15px" }}>
              <button
                onClick={() => eliminarComentario(comentario.id)}
                disabled={eliminando === comentario.id}
                style={{
                  ...estilos.boton,
                  opacity: eliminando === comentario.id ? 0.6 : 1,
                  cursor:
                    eliminando === comentario.id ? "wait" : "pointer",
                }}
              >
                {eliminando === comentario.id
                  ? "Eliminando..."
                  : "Eliminar comentario"}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminComentarios;
