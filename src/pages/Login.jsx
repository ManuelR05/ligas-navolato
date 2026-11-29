
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo-ligas-navolato.png";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  async function iniciarSesion(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: correo,
        password: password,
      });

      if (error) {
        setError("Correo o contraseña incorrectos.");
      } else {
        navigate("/admin");
      }
    } catch {
      setError("Ocurrió un problema. Intenta nuevamente.");
    } finally {
      setCargando(false);
    }
  }

  async function recuperarPassword() {
    if (!correo) {
      setError("Primero escribe tu correo electrónico.");
      return;
    }

    setError("");
    setCargando(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        correo,
        {
          redirectTo: `${window.location.origin}/recuperar-password`,
        }
      );

      if (error) {
        setError(error.message);
      } else {
        setError("Te enviamos un correo para recuperar tu contraseña.");
      }
    } catch {
      setError("No se pudo enviar el correo. Intenta nuevamente.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "25px 15px",
      boxSizing: "border-box",
      background: "linear-gradient(135deg, #a91620 0%, #c9232b 55%, #7f1018 100%)",
      fontFamily: "Arial, sans-serif",
      position: "relative",
      overflow: "hidden"
    }}>

      {/* Detalles decorativos */}
      <div style={{
        position: "absolute",
        width: "350px",
        height: "350px",
        borderRadius: "50%",
        border: "45px solid rgba(255,255,255,0.05)",
        top: "-140px",
        right: "-100px"
      }} />

      <div style={{
        position: "absolute",
        width: "300px",
        height: "300px",
        borderRadius: "50%",
        border: "35px solid rgba(255,255,255,0.05)",
        bottom: "-130px",
        left: "-100px"
      }} />

      <section style={{
        width: "100%",
        maxWidth: "430px",
        background: "#ffffff",
        borderRadius: "18px",
        padding: "38px 32px",
        boxSizing: "border-box",
        boxShadow: "0 18px 55px rgba(0,0,0,0.25)",
        position: "relative",
        zIndex: 1
      }}>

        {/* Encabezado */}
        <div style={{
          textAlign: "center",
          marginBottom: "30px"
        }}>

          <div style={{
            width: "76px",
            height: "76px",
            borderRadius: "50%",
            background: "#c9232b",
            border: "5px solid #e8f5ec",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 17px",
            color: "white",
            fontSize: "30px",
            fontWeight: "bold"
          }}>
            <img
  src={logo}
  alt="Escudo de Ligas Municipales de Navolato"
  style={{
    width: "100px",
    height: "100px",
    objectFit: "contain",
    margin: "0 auto 17px",
    display: "block"
  }}
/>
          </div>

          <h1 style={{
            color: "#c9232b",
            fontSize: "25px",
            fontWeight: "900",
            margin: "0 0 7px",
            letterSpacing: "0.5px"
          }}>
            LIGAS NAVOLATO
          </h1>

          <p style={{
            color: "#168447",
            fontWeight: "bold",
            fontSize: "13px",
            margin: "0 0 12px"
          }}>
            TEMPORADA 2026-2027
          </p>

          <div style={{
            width: "65px",
            height: "4px",
            background: "#168447",
            borderRadius: "5px",
            margin: "0 auto 15px"
          }} />

          <p style={{
            color: "#666",
            fontSize: "14px",
            margin: 0
          }}>
            Acceso al panel administrativo
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={iniciarSesion}>

          <label style={{
            display: "block",
            color: "#333",
            fontWeight: "bold",
            fontSize: "14px",
            marginBottom: "8px"
          }}>
            Correo electrónico
          </label>

          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="Ingresa tu correo"
            autoComplete="username"
            required
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              marginBottom: "20px",
              boxSizing: "border-box",
              fontSize: "15px",
              outlineColor: "#c9232b",
              color: "#222",
              background: "#fff"
            }}
          />

          <label style={{
            display: "block",
            color: "#333",
            fontWeight: "bold",
            fontSize: "14px",
            marginBottom: "8px"
          }}>
            Contraseña
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            required
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              marginBottom: "10px",
              boxSizing: "border-box",
              fontSize: "15px",
              outlineColor: "#c9232b",
              color: "#222",
              background: "#fff"
            }}
          />

          <div style={{
            textAlign: "right",
            marginBottom: "20px"
          }}>
            <button
              type="button"
              onClick={recuperarPassword}
              disabled={cargando}
              style={{
                background: "none",
                border: "none",
                color: "#c9232b",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "bold",
                padding: 0
              }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          {error && (
            <div style={{
              background: "#fff0f0",
              color: "#b4232c",
              border: "1px solid #f3c4c7",
              borderRadius: "8px",
              padding: "12px",
              fontSize: "13px",
              marginBottom: "18px",
              textAlign: "center"
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            style={{
              width: "100%",
              padding: "15px",
              background: cargando ? "#999" : "#c9232b",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: "bold",
              cursor: cargando ? "not-allowed" : "pointer",
              boxShadow: "0 5px 12px rgba(201,35,43,0.22)",
              transition: "0.2s"
            }}
          >
            {cargando ? "Procesando..." : "INICIAR SESIÓN"}
          </button>
          <button
  type="button"
  onClick={() => navigate("/")}
  style={{
    width: "100%",
    padding: "13px",
    marginTop: "12px",
    background: "#ffffff",
    color: "#168447",
    border: "2px solid #168447",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer"
  }}
>
  ← REGRESAR A LA PÁGINA PRINCIPAL
</button>

        </form>

        {/* Pie */}
        <div style={{
          borderTop: "1px solid #eee",
          marginTop: "28px",
          paddingTop: "20px",
          textAlign: "center"
        }}>
          <p style={{
            color: "#168447",
            fontSize: "13px",
            fontWeight: "bold",
            margin: "0 0 7px"
          }}>
            Formando talentos, construyendo futuro
          </p>

          <p style={{
            color: "#999",
            fontSize: "11px",
            margin: 0
          }}>
            Ligas Municipales de Navolato © 2026-2027
          </p>
        </div>

      </section>
    </main>
  );
}

export default Login;
