
import { createClient } from "@supabase/supabase-js";

console.log(
  "URL disponible:",
  !!process.env.SUPABASE_URL
);

console.log(
  "SERVICE ROLE disponible:",
  !!process.env.SUPABASE_SERVICE_ROLE_KEY
);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Faltan variables de configuración de Supabase");
  }

  return createClient(supabaseUrl, supabaseKey);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  try {
    const supabase = getSupabase();

    const { token } = req.body || {};

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        error: "Token no válido",
      });
    }

    const { error } = await supabase
      .from("push_subscriptions")
      .upsert(
        {
          fcm_token: token,
          active: true,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "fcm_token",
        }
      );

    if (error) {
      console.error("Error guardando suscripción:", error);

      return res.status(500).json({
        error: "No se pudo registrar el dispositivo",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Dispositivo registrado correctamente",
    });

  } catch (error) {
    console.error("Error en push-subscribe:", error);

    return res.status(500).json({
      error: "Error interno del servidor",
    });
  }
}
