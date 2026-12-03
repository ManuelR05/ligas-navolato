
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdminNotificaciones() {
  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [dispositivos, setDispositivos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState("");

  async function obtenerSesion() {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
      throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }

    return data.session;
  }

  async function consultarDispositivos() {
    try {
      setCargando(true);

      const session = await obtenerSesion();

      const response = await fetch("/api/push-count", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo consultar el contador.");
      }

      setDispositivos(data.devices);
    } catch (error) {
      setResultado(error.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    consultarDispositivos();
  }, []);

  async function enviarNotificacion(e) {
    e.preventDefault();
    setResultado("");

    if (!titulo.trim() || !mensaje.trim()) {
      setResultado("Escribe un título y un mensaje.");
      return;
    }

    if (dispositivos === 0) {
      setResultado("No hay dispositivos registrados.");
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas enviar esta notificación a los dispositivos registrados?`
    );

    if (!confirmar) return;

    try {
      setEnviando(true);

      const session = await obtenerSesion();

      const response = await fetch("/api/send-push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          title: titulo.trim(),
          body: mensaje.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo enviar la notificación.");
      }

      setResultado(
        `Proceso finalizado. Enviadas: ${data.sent}. Fallidas: ${data.failed}.`
      );

      setTitulo("");
      setMensaje("");
      await consultarDispositivos();
    } catch (error) {
      setResultado(error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div style={{ width: "100%" }}>
      <h2 style={{ color: "#c9232b", marginBottom: "8px" }}>
        🔔 Centro de Notificaciones
      </h2>

      <p style={{ color: "#666", marginBottom: "25px" }}>
        Comunica avisos importantes a los usuarios de Ligas Navolato.
      </p>

      <div
        style={{
          background: "#fff",
          border: "1px solid #eee",
          borderRadius: "12px",
          padding: "22px",
          marginBottom: "25px",
          maxWidth: "350px",
        }}
      >
        <span style={{ fontSize: "28px" }}>📱</span>

        <p style={{ color: "#666", margin: "12px 0 5px" }}>
          Dispositivos registrados
        </p>

        <strong style={{ fontSize: "32px", color: "#168447" }}>
          {cargando ? "..." : dispositivos ?? "—"}
        </strong>

        <button
          type="button"
          onClick={consultarDispositivos}
          disabled={cargando}
          style={{
            display: "block",
            marginTop: "12px",
            padding: "8px 12px",
            border: "1px solid #168447",
            borderRadius: "6px",
            background: "#fff",
            color: "#168447",
            cursor: "pointer",
          }}
        >
          Actualizar contador
        </button>
      </div>

      <form
        onSubmit={enviarNotificacion}
        style={{
          background: "#fff",
          border: "1px solid #eee",
          borderRadius: "12px",
          padding: "22px",
          maxWidth: "650px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          Redactar notificación
        </h3>

        <label style={{ display: "block", fontWeight: "bold", marginBottom: "8px" }}>
          Título
        </label>

        <input
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={80}
          placeholder="Ej. Aviso importante"
          required
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            border: "1px solid #ddd",
            borderRadius: "7px",
            marginBottom: "20px",
          }}
        />

        <label style={{ display: "block", fontWeight: "bold", marginBottom: "8px" }}>
          Mensaje
        </label>

        <textarea
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          maxLength={200}
          placeholder="Escribe aquí el aviso que deseas compartir..."
          required
          rows={5}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            border: "1px solid #ddd",
            borderRadius: "7px",
            resize: "vertical",
            marginBottom: "20px",
          }}
        />

        <button
          type="submit"
          disabled={enviando || cargando || dispositivos === 0}
          style={{
            width: "100%",
            padding: "15px",
            background: enviando ? "#999" : "#c9232b",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: enviando ? "not-allowed" : "pointer",
          }}
        >
          {enviando ? "ENVIANDO..." : "🔔 ENVIAR NOTIFICACIÓN"}
        </button>

        {resultado && (
          <p
            role="status"
            style={{
              marginTop: "18px",
              padding: "12px",
              borderRadius: "7px",
              background: "#f5f5f5",
              color: "#333",
            }}
          >
            {resultado}
          </p>
        )}
      </form>
    </div>
  );
}

export default AdminNotificaciones;
