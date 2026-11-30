
export default async function handler(req, res) {
  // Solo permitimos solicitudes GET
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  // Verificamos que exista la llave de Copa Fácil
  const apiKey = process.env.COPAFACIL_API_KEY;
  const tournamentId = process.env.COPAFACIL_TOURNAMENT_ID;

  if (!apiKey || !tournamentId) {
    return res.status(500).json({
      error: "Falta configurar la conexión con Copa Fácil",
    });
  }

  // Consultamos las etapas del torneo
  try {
    const response = await fetch(
      `https://copafacil.com/api2/tournament/${encodeURIComponent(
        tournamentId
      )}/stages`,
      {
        method: "GET",
        headers: {
          "x-api-key": apiKey,
        },
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: "No se pudo consultar la información de Copa Fácil",
      });
    }

    const data = await response.json();

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: "Error al conectar con Copa Fácil",
    });
  }
}
