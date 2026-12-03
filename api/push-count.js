import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "No autorizado",
      });
    }

    const accessToken = authorization.slice(7);

    const supabaseAuth = createClient(
      process.env.SUPABASE_URL,
      process.env.VITE_SUPABASE_ANON_KEY
    );

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser(accessToken);

    if (
      authError ||
      !user ||
      user.email?.toLowerCase() !== "imdennavolato@gmail.com"
    ) {
      return res.status(403).json({
        error: "No tienes permisos",
      });
    }

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { count, error } = await supabase
      .from("push_subscriptions")
      .select("*", { count: "exact", head: true })
      .eq("active", true);

    if (error) throw error;

    return res.status(200).json({
      success: true,
      devices: count || 0,
    });

  } catch (error) {
    console.error("Error consultando dispositivos:", error);

    return res.status(500).json({
      error: "No se pudo consultar el número de dispositivos",
    });
  }
}