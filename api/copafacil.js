
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  const apiKey = process.env.COPAFACIL_API_KEY;
  const tournamentId = process.env.COPAFACIL_TOURNAMENT_ID;

  if (!apiKey || !tournamentId) {
    return res.status(500).json({
      error: "Faltan variables de configuración",
    });
  }

  try {
    const url =
      `https://copafacil.com/api2/tournament/${encodeURIComponent(tournamentId)}/stages`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "lang": "es",
      },
    });

    const body = await response.text();

    let data;
    try {
      data = JSON.parse(body);
    } catch {
      data = body;
    }

    return res.status(200).json({
      upstreamStatus: response.status,
      test: "Etapas del torneo",
      tournamentId,
      data,
    });
  } catch {
    return res.status(500).json({
      error: "No fue posible conectar con Copa Fácil",
    });
  }
}
