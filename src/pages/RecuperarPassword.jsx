
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function RecuperarPassword() {
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
  const { data: listener } = supabase.auth.onAuthStateChange(
    (event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) {
        setMensaje("Ya puedes establecer tu nueva contraseña.");
      }
    }
  );

  return () => {
    listener.subscription.unsubscribe();
  };
}, []);

  async function cambiarPassword(e) {
    e.preventDefault();
    setMensaje("");

    if (password !== confirmar) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (error) {
      setMensaje(error.message);
    } else {
      setMensaje("¡Contraseña actualizada correctamente!");
      setPassword("");
      setConfirmar("");

      setTimeout(() => {
        navigate("/admin");
      }, 2000);
    }

    setCargando(false);
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f4f5f7",
      padding: "20px"
    }}>
      <form
        onSubmit={cambiarPassword}
        style={{
          background: "white",
          padding: "35px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 5px 25px #00000015"
        }}
      >
        <h2 style={{ color: "#c9232b", textAlign: "center" }}>
          LIGAS NAVOLATO
        </h2>

        <h3>Crear nueva contraseña</h3>

        <p>Escribe tu nueva contraseña de administrador.</p>

        <input
          type="password"
          placeholder="Nueva contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", padding: "12px", marginBottom: "15px" }}
        />

        <input
          type="password"
          placeholder="Confirmar contraseña"
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          required
          style={{ width: "100%", padding: "12px", marginBottom: "15px" }}
        />

        {mensaje && <p>{mensaje}</p>}

        <button
          type="submit"
          disabled={cargando}
          style={{
            width: "100%",
            padding: "13px",
            background: "#c9232b",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          {cargando ? "Guardando..." : "Guardar nueva contraseña"}
        </button>
      </form>
    </main>
  );
}

export default RecuperarPassword;
