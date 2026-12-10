
const categorias = {
  panalitos: { id: "-9ctel@mhk4", nombre: "Pañalitos" },
  chupones: { id: "-9ctel@ij3x", nombre: "Chupones" },
  pandas: { id: "-9ctel@js77", nombre: "Pandas" },
  osos: { id: "-9ctel@nzt2", nombre: "Osos" },
  infantil: { id: "-9ctel@1o6s", nombre: "Infantil" },
  "juvenil-a": { id: "-9ctel@nqkj", nombre: "Juvenil A" },
  "juvenil-b": { id: "-9ctel@ka8e", nombre: "Juvenil B" },
  "juvenil-c": { id: "-9ctel@yq7s", nombre: "Juvenil C" },
  "libre-femenil": { id: "-9ctel@afc8", nombre: "Libre Femenil" }
};

const ZONA_HORARIA = "America/Mazatlan";

function obtenerFechaLocal(timestamp) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(Number(timestamp)));

  const valores = {};

  partes.forEach((parte) => {
    valores[parte.type] = parte.value;
  });

  return `${valores.year}-${valores.month}-${valores.day}`;
}

function obtenerHoy() {
  return obtenerFechaLocal(Date.now());
}

async function consultarCopaFacil(tournamentId, endpoint, apiKey) {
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

  if (!response.ok) {
    throw new Error(`Copa Fácil respondió con error ${response.status}`);
  }

  return data;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido"
    });
  }

  const apiKey = process.env.COPAFACIL_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Falta configurar la API key de Copa Fácil"
    });
  }

  try {
    const hoy = obtenerHoy();

    const resultados = await Promise.all(
      Object.entries(categorias).map(async ([clave, categoria]) => {
        try {
          const etapas = await consultarCopaFacil(
            categoria.id,
            "/stages",
            apiKey
          );

          if (!Array.isArray(etapas) || etapas.length === 0) {
            return [];
          }

          const etapa = etapas[0];

          // Consultar tabla de posiciones para obtener los escudos.
          let escudosPorEquipo = {};

          try {
            const tabla = await consultarCopaFacil(
              categoria.id,
              `/stages/${encodeURIComponent(etapa.id)}/table`,
              apiKey
            );

            const equipos = tabla?.data?.teams || tabla?.teams || [];

           equipos.forEach((equipo) => {
  if (equipo.id) {
    escudosPorEquipo[equipo.id] = {
      nombre: equipo.name,
      foto: equipo.photo || null
    };
  }
});
          } catch (error) {
            console.error(
              `Error consultando escudos de ${categoria.nombre}:`,
              error.message
            );
          }

          const jornadas = await consultarCopaFacil(
            categoria.id,
            `/stages/${encodeURIComponent(etapa.id)}/rounds`,
            apiKey
          );

          if (!Array.isArray(jornadas)) {
            return [];
          }

          const consultasPartidos = await Promise.all(
            jornadas.map(async (jornada) => {
              try {
                return await consultarCopaFacil(
                  categoria.id,
                  `/stages/${encodeURIComponent(etapa.id)}` +
                    `/rounds/${encodeURIComponent(jornada.id)}/matchs`,
                  apiKey
                );
              } catch (error) {
                console.error(
                  `Error consultando ${categoria.nombre}, jornada ${jornada.id}:`,
                  error.message
                );

                return [];
              }
            })
          );

          return consultasPartidos.flatMap((partidos) => {
            if (!Array.isArray(partidos)) {
              return [];
            }

            return partidos
              .filter((partido) => {
                const timestamp = Number(partido.time_millis);

                const equipoLocal = partido.teams?.team_1?.name;
                const equipoVisitante = partido.teams?.team_2?.name;
                const estadio = partido.local;

                return (
                  Number.isFinite(timestamp) &&
                  timestamp > 0 &&
                  Boolean(equipoLocal?.trim()) &&
                  Boolean(equipoVisitante?.trim()) &&
                  Boolean(estadio?.trim()) &&
                  obtenerFechaLocal(timestamp) === hoy
                );
              })
              .map((partido) => {
                const local = partido.teams.team_1;
                const visitante = partido.teams.team_2;

              const datosLocal = escudosPorEquipo[local.id];
const datosVisitante = escudosPorEquipo[visitante.id];

return {
  id: partido.id,
  categoria: clave,
  nombreCategoria: categoria.nombre,
  equipoLocal: datosLocal?.nombre || local.name,
  equipoVisitante: datosVisitante?.nombre || visitante.name,
  escudoLocal: datosLocal?.foto || null,
  escudoVisitante: datosVisitante?.foto || null,
  estadio: partido.local,
  time_millis: Number(partido.time_millis)
};
              });
          });
        } catch (error) {
          console.error(
            `Error consultando categoría ${categoria.nombre}:`,
            error.message
          );

          return [];
        }
      })
    );

    const partidosDelDia = resultados
      .flat()
      .sort((a, b) => a.time_millis - b.time_millis);

    return res.status(200).json({
      fecha: hoy,
      zonaHoraria: ZONA_HORARIA,
      total: partidosDelDia.length,
      partidos: partidosDelDia
    });
  } catch (error) {
    console.error("Error en partidos del día:", error);

    return res.status(500).json({
      error: "No fue posible consultar los partidos del día"
    });
  }
}
