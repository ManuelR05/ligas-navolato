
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

  const tipo = req.query.tipo || "tabla";

  let endpoint = "";
  let nombreConsulta = "";

  if (tipo === "jornadas") {
    endpoint = `/stages/${encodeURIComponent(stageId)}/rounds`;
    nombreConsulta = "Jornadas de la primera fase";
  } else if (tipo === "partidos") {
    const roundId = req.query.jornada;

    if (!roundId) {
      return res.status(400).json({
        error: "Falta indicar el ID de la jornada",
      });
    }

    endpoint =
      `/stages/${encodeURIComponent(stageId)}` +
      `/rounds/${encodeURIComponent(roundId)}/matchs`;

    nombreConsulta = "Partidos de la jornada";
  } else if (tipo === "tabla") {
    endpoint = `/stages/${encodeURIComponent(stageId)}/table`;
    nombreConsulta = "Tabla de posiciones - Primera fase";
  } else {
    return res.status(400).json({
      error: "Tipo de consulta no válido",
    });
  }

  try {
    const url =
      `https://copafacil.com/api2/tournament/${encodeURIComponent(tournamentId)}` +
      endpoint;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        lang: "es",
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
      test: nombreConsulta,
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
