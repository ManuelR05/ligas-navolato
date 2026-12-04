
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    // 1. Verificar la sesión del administrador
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Sesión no autorizada" });
    }

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({
        error: "Falta configurar Supabase en el servidor",
      });
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: authHeader,
      },
    });

    if (!authResponse.ok) {
      return res.status(401).json({ error: "Sesión inválida" });
    }

    const user = await authResponse.json();

    if (user.email !== "imdennavolato@gmail.com") {
      return res.status(403).json({ error: "Acceso denegado" });
    }

    // 2. Verificar las credenciales de Vercel
    const vercelToken = process.env.VERCEL_TOKEN;
    const projectId = process.env.VERCEL_PROJECT_ID;
    const teamId = process.env.VERCEL_TEAM_ID;

    if (!vercelToken || !projectId || !teamId) {
      return res.status(500).json({
        error: "Faltan variables de configuración de Vercel",
      });
    }

    // 3. Consultar los últimos 30 días
    const until = new Date();
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 29);

    const params = new URLSearchParams({
      projectId,
      teamId,
      since: since.toISOString().slice(0, 10),
      until: until.toISOString().slice(0, 10),
    });

    const headers = {
      Authorization: `Bearer ${vercelToken}`,
    };

    // 4. Consultar visitas, tendencia diaria y páginas
    const endpoints = [
      `https://api.vercel.com/v1/query/web-analytics/visits/count?${params}`,
      `https://api.vercel.com/v1/query/web-analytics/visits/aggregate?${params}&by=day`,
      `https://api.vercel.com/v1/query/web-analytics/visits/aggregate?${params}&by=requestPath&limit=10`,
    ];

    const responses = await Promise.all(
      endpoints.map((url) =>
        fetch(url, { headers })
      )
    );

    const results = await Promise.all(
      responses.map(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error?.message || data.error || "Error consultando Vercel"
          );
        }

        return data;
      })
    );

    const [totales, diario, paginas] = results;

    return res.status(200).json({
      visitas: totales.data?.pageviews ?? 0,
      visitantes: totales.data?.visitors ?? 0,
      porDia: diario.data ?? [],
      paginas: paginas.data ?? [],
      actualizado: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error en analytics:", error);

    return res.status(500).json({
      error: "No se pudieron consultar las estadísticas",
    });
  }
}
