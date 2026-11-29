
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdminPublicaciones({ tipo = "noticia" }) {
  const [publicaciones, setPublicaciones] = useState([]);
  const [visitasPorPublicacion, setVisitasPorPublicacion] = useState({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [editando, setEditando] = useState(null);

  const [formulario, setFormulario] = useState({
    titulo: "",
    contenido: "",
    estado: "borrador",
    fecha_publicacion: "",
  });

  const [imagen, setImagen] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(null);
  const [archivo, setArchivo] = useState(null);

  const esConvocatoria = tipo === "convocatoria";
  const encabezado = esConvocatoria ? "Convocatorias" : "Noticias";

  const formularioInicial = {
    titulo: "",
    contenido: "",
    estado: "borrador",
    fecha_publicacion: "",
  };

  useEffect(() => {
    cargarPublicaciones();
  }, [tipo]);

  useEffect(() => {
    if (!imagen) {
      setVistaPrevia(null);
      return;
    }

    const url = URL.createObjectURL(imagen);
    setVistaPrevia(url);

    return () => URL.revokeObjectURL(url);
  }, [imagen]);

  async function cargarPublicaciones() {
    setCargando(true);
    setMensaje("");

    const { data, error } = await supabase
      .from("publicaciones")
      .select("*")
      .eq("tipo", tipo)
      .order("created_at", { ascending: false });

    if (error) {
      setMensaje("Error al consultar: " + error.message);
      setCargando(false);
      return;
    }

    const lista = data || [];
    setPublicaciones(lista);

    if (lista.length === 0) {
      setVisitasPorPublicacion({});
      setCargando(false);
      return;
    }

    const ids = lista.map((publicacion) => publicacion.id);

    const { data: registrosVisitas, error: errorVisitas } =
      await supabase
        .from("visitas")
        .select("publicacion_id")
        .in("publicacion_id", ids);

    if (errorVisitas) {
      console.error("Error al consultar visitas:", errorVisitas.message);
    } else {
      const conteo = {};

      ids.forEach((id) => {
        conteo[id] = 0;
      });

      (registrosVisitas || []).forEach((visita) => {
        conteo[visita.publicacion_id] =
          (conteo[visita.publicacion_id] || 0) + 1;
      });

      setVisitasPorPublicacion(conteo);
    }

    setCargando(false);
  }

  async function subirArchivo(file, carpeta) {
    if (!file) return null;

    const nombreLimpio = file.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "_");

    const ruta = `${carpeta}/${Date.now()}-${nombreLimpio}`;

    const { error } = await supabase.storage
      .from("publicaciones")
      .upload(ruta, file);

    if (error) throw error;

    const { data } = supabase.storage
      .from("publicaciones")
      .getPublicUrl(ruta);

    return data.publicUrl;
  }

  function iniciarEdicion(publicacion) {
    setEditando(publicacion);

    setFormulario({
      titulo: publicacion.titulo || "",
      contenido: publicacion.contenido || "",
      estado: publicacion.estado || "borrador",
      fecha_publicacion: publicacion.fecha_publicacion
        ? new Date(publicacion.fecha_publicacion)
            .toISOString()
            .slice(0, 16)
        : "",
    });

    setImagen(null);
    setArchivo(null);
    setMensaje("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setFormulario(formularioInicial);
    setEditando(null);
    setImagen(null);
    setArchivo(null);
    setMensaje("");
  }

  async function guardarPublicacion(e) {
    e.preventDefault();
    setGuardando(true);
    setMensaje("");

    try {
      if (!formulario.titulo.trim()) {
        throw new Error("Escribe el título de la publicación.");
      }

      let imagenUrl = editando?.imagen_url || null;
      let archivoUrl = editando?.archivo_url || null;

      if (imagen) {
        if (!imagen.type.startsWith("image/")) {
          throw new Error("Selecciona una imagen válida.");
        }

        imagenUrl = await subirArchivo(imagen, tipo);
      }

      if (archivo) {
        if (archivo.type !== "application/pdf") {
          throw new Error("El documento debe estar en formato PDF.");
        }

        archivoUrl = await subirArchivo(archivo, tipo);
      }

      const registro = {
        tipo,
        titulo: formulario.titulo.trim(),
        contenido: formulario.contenido.trim(),
        imagen_url: imagenUrl,
        archivo_url: archivoUrl,
        estado: formulario.estado,
        fecha_publicacion: formulario.fecha_publicacion
          ? new Date(formulario.fecha_publicacion).toISOString()
          : null,
      };

      let resultado;

      if (editando) {
        resultado = await supabase
          .from("publicaciones")
          .update(registro)
          .eq("id", editando.id);
      } else {
        resultado = await supabase
          .from("publicaciones")
          .insert([registro]);
      }

      if (resultado.error) throw resultado.error;

      setMensaje(
        editando
          ? "Publicación actualizada correctamente."
          : "Publicación guardada correctamente."
      );

      setFormulario(formularioInicial);
      setEditando(null);
      setImagen(null);
      setArchivo(null);

      await cargarPublicaciones();
    } catch (error) {
      setMensaje("No se pudo guardar: " + error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarPublicacion(id) {
    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar esta publicación?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("publicaciones")
      .delete()
      .eq("id", id);

    if (error) {
      setMensaje("No se pudo eliminar: " + error.message);
    } else {
      setMensaje("Publicación eliminada correctamente.");
      await cargarPublicaciones();
    }
  }

  async function cambiarDestacada(publicacion) {
    setMensaje("");

    try {
      if (publicacion.destacada) {
        const { error } = await supabase
          .from("publicaciones")
          .update({ destacada: false })
          .eq("id", publicacion.id);

        if (error) throw error;

        setMensaje("La publicación ya no está destacada.");
      } else {
        const { error: quitarError } = await supabase
          .from("publicaciones")
          .update({ destacada: false })
          .eq("destacada", true);

        if (quitarError) throw quitarError;

        const { error: destacarError } = await supabase
          .from("publicaciones")
          .update({ destacada: true })
          .eq("id", publicacion.id);

        if (destacarError) throw destacarError;

        setMensaje("¡Publicación destacada correctamente!");
      }

      await cargarPublicaciones();
    } catch (error) {
      setMensaje("No se pudo cambiar la destacada: " + error.message);
    }
  }

  const estilos = {
    campo: {
      display: "block",
      width: "100%",
      boxSizing: "border-box",
      padding: "12px",
      marginTop: "7px",
      border: "1px solid #ccc",
      borderRadius: "7px",
      fontSize: "15px",
      background: "#fff",
      color: "#222",
    },
    boton: {
      border: "none",
      padding: "11px 16px",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "14px",
    },
  };

  return (
    <div style={{ display: "grid", gap: "25px", width: "100%" }}>
      <header>
        <h2 style={{ color: "#c9232b", marginBottom: "8px" }}>
          {encabezado}
        </h2>

        <p>
          Crea, edita y administra las publicaciones oficiales
          de las Ligas Municipales de Navolato.
        </p>
      </header>

      <form
        onSubmit={guardarPublicacion}
        style={{
          background: "white",
          padding: "clamp(15px, 3vw, 25px)",
          borderRadius: "12px",
          display: "grid",
          gap: "17px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          minWidth: 0,
        }}
      >
        <h3 style={{ margin: 0 }}>
          {editando ? "Editar publicación" : "Nueva publicación"}
        </h3>

        <label>
          Título
          <input
            type="text"
            value={formulario.titulo}
            onChange={(e) =>
              setFormulario({ ...formulario, titulo: e.target.value })
            }
            required
            maxLength={180}
            placeholder="Escribe el título"
            style={estilos.campo}
          />
        </label>

        <label>
          Contenido
          <textarea
            value={formulario.contenido}
            onChange={(e) =>
              setFormulario({ ...formulario, contenido: e.target.value })
            }
            rows={6}
            placeholder="Escribe la información de la publicación..."
            style={{ ...estilos.campo, resize: "vertical" }}
          />
        </label>

        <label>
          Fotografía
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const seleccionada = e.target.files?.[0] || null;

              if (seleccionada && !seleccionada.type.startsWith("image/")) {
                setMensaje("Selecciona una imagen válida.");
                e.target.value = "";
                return;
              }

              setMensaje("");
              setImagen(seleccionada);
            }}
            style={{ display: "block", marginTop: "8px", maxWidth: "100%" }}
          />

          <small>
            Selecciona una fotografía para visualizarla antes de publicar.
          </small>

          {(vistaPrevia || (editando && editando.imagen_url)) && (
            <div style={{ marginTop: "15px" }}>
              <p style={{ fontWeight: "bold" }}>
                Vista previa de la fotografía:
              </p>

              <img
                src={vistaPrevia || editando.imagen_url}
                alt="Vista previa"
                style={{
                  width: "100%",
                  maxWidth: "350px",
                  maxHeight: "250px",
                  objectFit: "contain",
                  borderRadius: "10px",
                  border: "2px solid #ddd",
                  background: "#f5f5f5",
                }}
              />
            </div>
          )}
        </label>

        <label>
          Documento PDF
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setArchivo(e.target.files?.[0] || null)}
            style={{ display: "block", marginTop: "8px", maxWidth: "100%" }}
          />
          <small>Opcional. Ideal para convocatorias oficiales.</small>
        </label>

        <label>
          Fecha de publicación
          <input
            type="datetime-local"
            value={formulario.fecha_publicacion}
            onChange={(e) =>
              setFormulario({
                ...formulario,
                fecha_publicacion: e.target.value,
              })
            }
            style={estilos.campo}
          />
        </label>

        <label>
          Estado
          <select
            value={formulario.estado}
            onChange={(e) =>
              setFormulario({ ...formulario, estado: e.target.value })
            }
            style={estilos.campo}
          >
            <option value="borrador">Guardar como borrador</option>
            <option value="publicado">Publicar</option>
          </select>
        </label>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="submit"
            disabled={guardando}
            style={{
              ...estilos.boton,
              background: "#c9232b",
              color: "white",
              opacity: guardando ? 0.7 : 1,
            }}
          >
            {guardando
              ? "Guardando..."
              : editando
                ? "Actualizar publicación"
                : "Guardar publicación"}
          </button>

          {editando && (
            <button
              type="button"
              onClick={limpiarFormulario}
              style={{
                ...estilos.boton,
                background: "#e5e5e5",
                color: "#222",
              }}
            >
              Cancelar edición
            </button>
          )}
        </div>

        {mensaje && (
          <p
            role="status"
            style={{
              color: mensaje.includes("correctamente") ||
                mensaje.includes("¡Publicación")
                ? "#168447"
                : "#c9232b",
              fontWeight: "bold",
              margin: 0,
            }}
          >
            {mensaje}
          </p>
        )}
      </form>

      <section>
        <h3 style={{ marginBottom: "15px" }}>
          Publicaciones registradas
        </h3>

        {cargando ? (
          <p>Cargando publicaciones...</p>
        ) : publicaciones.length === 0 ? (
          <p>Todavía no hay publicaciones en este apartado.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {publicaciones.map((item) => (
              <article
                key={item.id}
                style={{
                  background: "white",
                  padding: "clamp(14px, 3vw, 20px)",
                  borderRadius: "10px",
                  borderLeft: item.destacada
                    ? "5px solid #168447"
                    : "5px solid #c9232b",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
                  minWidth: 0,
                }}
              >
                <h3 style={{ marginTop: 0, overflowWrap: "anywhere" }}>
                  {item.titulo}
                </h3>

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "12px",
                  }}
                >
                  <span
                    style={{
                      background: item.estado === "publicado"
                        ? "#e8f5ec"
                        : "#fff3df",
                      color: item.estado === "publicado"
                        ? "#168447"
                        : "#946000",
                      padding: "6px 10px",
                      borderRadius: "20px",
                      fontSize: "13px",
                      fontWeight: "bold",
                    }}
                  >
                    {item.estado === "publicado" ? "Publicado" : "Borrador"}
                  </span>

                  {item.destacada && (
                    <span
                      style={{
                        background: "#e8f5ec",
                        color: "#168447",
                        padding: "6px 10px",
                        borderRadius: "20px",
                        fontSize: "13px",
                        fontWeight: "bold",
                      }}
                    >
                      ⭐ Destacada
                    </span>
                  )}
                </div>

                <p
                  style={{
                    display: "inline-block",
                    background: "#e8f5ec",
                    color: "#168447",
                    padding: "8px 14px",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    margin: "5px 0 12px",
                  }}
                >
                  👁️ {visitasPorPublicacion[item.id] ?? 0} visitas
                </p>

                {item.contenido && (
                  <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {item.contenido}
                  </p>
                )}

                {item.imagen_url && (
                  <img
                    src={item.imagen_url}
                    alt={item.titulo}
                    loading="lazy"
                    style={{
                      width: "100%",
                      maxWidth: "260px",
                      maxHeight: "220px",
                      objectFit: "contain",
                      borderRadius: "8px",
                      background: "#f5f5f5",
                    }}
                  />
                )}

                {item.archivo_url && (
                  <p>
                    <a
                      href={item.archivo_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Consultar documento PDF
                    </a>
                  </p>
                )}

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginTop: "15px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => cambiarDestacada(item)}
                    style={{
                      ...estilos.boton,
                      background: item.destacada ? "#168447" : "#c9232b",
                      color: "white",
                    }}
                  >
                    {item.destacada ? "⭐ Quitar destacada" : "☆ Destacar"}
                  </button>

                  <button
                    type="button"
                    onClick={() => iniciarEdicion(item)}
                    style={{
                      ...estilos.boton,
                      background: "#e5e5e5",
                      color: "#222",
                    }}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => eliminarPublicacion(item.id)}
                    style={{
                      ...estilos.boton,
                      background: "#8f1d24",
                      color: "white",
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminPublicaciones;
