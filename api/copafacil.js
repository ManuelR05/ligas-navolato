
const torneos = {
  "panalitos": "-9ctel@mhk4",
  "chupones": "-9ctel@ij3x",
  "pandas": "-9ctel@js77",
  "osos": "-9ctel@nzt2",
  "infantil": "-9ctel@1o6s",
  "juvenil-a": "-9ctel@nqkj",
  "juvenil-b": "-9ctel@ka8e",
  "juvenil-c": "-9ctel@yq7s",
  "libre-femenil": "-9ctel@afc8",
  "prueba-tecnica": "-9ctel@f14z"
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido"
    });
  }

  const apiKey = process.env.COPAFACIL_API_KEY;
  console.log("¿Copa Fácil API Key disponible?:", Boolean(apiKey));

  if (!apiKey) {
    return res.status(500).json({
      error: "Falta configurar la API key"
    });
  }

  const categoria = req.query.categoria || "panalitos";
  const tournamentId = torneos[categoria];

  if (!tournamentId) {
    return res.status(400).json({
      error: "Categoría no reconocida",
      categoria
    });
  }

  const tipo = req.query.tipo || "tabla";

  async function consultarCopaFacil(endpoint) {
    const url =
      `https://copafacil.com/api2/tournament/${encodeURIComponent(tournamentId)}` +
      endpoint;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        lang: "es"
      }
    });

    const body = await response.text();

    let data;

    try {
      data = JSON.parse(body);
    } catch {
      data = body;
    }

    return {
      status: response.status,
      data
    };
  }

  try {

    // ==========================================
    // 1. CONSULTAR CAMPOS DISPONIBLES DE JUGADORES
    // ==========================================

    if (tipo === "claves-jugadores") {
      const consulta = await consultarCopaFacil("/players/keys");

      return res.status(200).json({
        upstreamStatus: consulta.status,
        test: "Campos disponibles de jugadores",
        categoria,
        tournamentId,
        data: consulta.data
      });
    }

    // ==========================================
    // 2. CONSULTAR JUGADORES DE UN EQUIPO
    // ==========================================

    if (tipo === "jugadores") {
      const teamId = req.query.equipo;

      if (!teamId) {
        return res.status(400).json({
          error: "Falta indicar el ID del equipo"
        });
      }

      // Consultar primero las columnas disponibles.
      const consultaClaves = await consultarCopaFacil("/players/keys");

      if (consultaClaves.status !== 200) {
        return res.status(200).json({
          upstreamStatus: consultaClaves.status,
          error: "No se pudieron consultar los campos de jugadores",
          data: consultaClaves.data
        });
      }

      const claves = Array.isArray(consultaClaves.data?.header)
        ? consultaClaves.data.header
        : [];

      // Construir los parámetros para consultar el equipo.
      const parametros = new URLSearchParams();

      parametros.append("team", teamId);
      parametros.append("staff", "false");

      claves.forEach((campo) => {
        if (campo.key) {
          parametros.append("key", campo.key);
        }
      });

      const endpoint = `/players?${parametros.toString()}`;

      const consultaJugadores = await consultarCopaFacil(endpoint);

      return res.status(200).json({
        upstreamStatus: consultaJugadores.status,
        test: "Jugadores del equipo",
        categoria,
        tournamentId,
        teamId,
        data: consultaJugadores.data
      });
    }

    // ==========================================
    // 3. CONSULTAR TIPOS DE RANKINGS
    // ==========================================

    if (tipo === "rankings") {
      const consulta = await consultarCopaFacil("/rankings");

      return res.status(200).json({
        upstreamStatus: consulta.status,
        test: "Tipos de rankings disponibles",
        categoria,
        tournamentId,
        data: consulta.data
      });
    }

    // ==========================================
    // 4. CONSULTAR JUGADORES DE UN RANKING
    // ==========================================

    
    if (tipo === "ranking") {
      const rankingId = req.query.ranking;

      if (!rankingId) {
        return res.status(400).json({
          error: "Falta indicar el ID del ranking"
        });
      }

      const consulta = await consultarCopaFacil(
        `/rankings/${encodeURIComponent(rankingId)}`
      );

      let datosRanking = consulta.data;

      // Corregir la coma faltante en la respuesta de Copa Fácil.
      if (typeof datosRanking === "string") {
        datosRanking = datosRanking.replace(
          /("title"\s*:\s*"[^"]*")\s*(?="header"\s*:)/,
          "$1,"
        );

        try {
          datosRanking = JSON.parse(datosRanking);
        } catch (error) {
          return res.status(502).json({
            error: "Copa Fácil devolvió un ranking con formato incorrecto.",
            detalle: error.message
          });
        }
      }

      return res.status(200).json({
        upstreamStatus: consulta.status,
        test: "Jugadores del ranking",
        categoria,
        tournamentId,
        rankingId,
        data: datosRanking
      });
    }


    // ==========================================
    // 3. CONSULTAR ETAPAS DEL TORNEO
    // ==========================================

    const consultaEtapas = await consultarCopaFacil("/stages");

    if (consultaEtapas.status !== 200) {
      return res.status(200).json({
        upstreamStatus: consultaEtapas.status,
        error: "No se pudieron consultar las etapas",
        tournamentId,
        data: consultaEtapas.data
      });
    }

    const etapas = Array.isArray(consultaEtapas.data)
      ? consultaEtapas.data
      : [];

    if (tipo === "etapas") {
      return res.status(200).json({
        upstreamStatus: 200,
        categoria,
        tournamentId,
        data: etapas
      });
    }

    if (etapas.length === 0) {
      return res.status(200).json({
        upstreamStatus: 200,
        categoria,
        tournamentId,
        data: [],
        mensaje: "Este torneo todavía no tiene etapas registradas."
      });
    }

    const stageId = req.query.etapa || etapas[0].id;

    if (!etapas.some((etapa) => String(etapa.id) === String(stageId))) {
      return res.status(400).json({
        error: "La etapa indicada no pertenece a este torneo"
      });
    }

    // ==========================================
    // 4. JORNADAS, PARTIDOS Y TABLA
    // ==========================================

    let endpoint = "";
    let nombreConsulta = "";

    if (tipo === "jornadas") {
      endpoint = `/stages/${encodeURIComponent(stageId)}/rounds`;
      nombreConsulta = "Jornadas de la competencia";

    } else if (tipo === "partidos") {
      const roundId = req.query.jornada;

      if (!roundId) {
        return res.status(400).json({
          error: "Falta indicar el ID de la jornada"
        });
      }

      endpoint =
        `/stages/${encodeURIComponent(stageId)}` +
        `/rounds/${encodeURIComponent(roundId)}/matchs`;

      nombreConsulta = "Partidos de la jornada";

    } else if (tipo === "tabla") {
      endpoint = `/stages/${encodeURIComponent(stageId)}/table`;
      nombreConsulta = "Tabla de posiciones";

    } else {
      return res.status(400).json({
        error: "Tipo de consulta no válido"
      });
    }

    const consulta = await consultarCopaFacil(endpoint);

    return res.status(200).json({
      upstreamStatus: consulta.status,
      test: nombreConsulta,
      categoria,
      tournamentId,
      stageId,
      data: consulta.data
    });

  } catch (error) {
    console.error("Error Copa Fácil:", error);

    return res.status(500).json({
      error: "No fue posible conectar con Copa Fácil"
    });
  }
}
