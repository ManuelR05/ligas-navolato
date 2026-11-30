
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  const apiKey = process.env.COPAFACIL_API_KEY;
  const tournamentId = "-9ctel@f14z";
  const stageId = "1796063374598";

  if (!apiKey) {
    return res.status(500).json({
      error: "Falta configurar la API key",
    });
  }

  try {
    const url =
      `https://copafacil.com/api2/tournament/${encodeURIComponent(tournamentId)}` +
      `/stages/${encodeURIComponent(stageId)}/table`;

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
      test: "Tabla de posiciones - Primera fase",
      tournamentId,
      stageId,
      data,
    });
  } catch {
    return res.status(500).json({
      error: "No fue posible conectar con Copa Fácil",
    });
  }
}
