
import { Link, useParams } from "react-router-dom";

const categorias = {
  panalitos: { nombre: "Pañalitos", anio: "2023-2024", rama: "Mixto" },
  chupones: { nombre: "Chupones", anio: "2021-2022", rama: "Mixto" },
  pandas: { nombre: "Pandas", anio: "2019-2020", rama: "Mixto" },
  osos: { nombre: "Osos", anio: "2017-2018", rama: "Mixto" },
  infantil: { nombre: "Infantil", anio: "2015-2016", rama: "Mixto" },
  "juvenil-a": { nombre: "Juvenil A", anio: "2013-2014", rama: "Varonil" },
  "juvenil-b": { nombre: "Juvenil B", anio: "2011-2012", rama: "Varonil" },
  "juvenil-c": { nombre: "Juvenil C", anio: "2009-2010", rama: "Varonil" },
  "libre-femenil": { nombre: "Libre Femenil", anio: "Libre", rama: "Femenil" },
  "prueba-tecnica": {
    nombre: "PRUEBA TÉCNICA",
    anio: "—",
    rama: "Pruebas"
  }
};

const secciones = [
  { icono: "🏆", nombre: "Tabla de posiciones", descripcion: "Clasificación oficial de los equipos." },
  { icono: "🛡️", nombre: "Equipos participantes", descripcion: "Consulta los equipos registrados." },
  { icono: "📅", nombre: "Calendario de partidos", descripcion: "Próximos encuentros de la categoría." },
  { icono: "⚽", nombre: "Resultados", descripcion: "Marcadores de los partidos disputados." },
  { icono: "🥇", nombre: "Tabla de goleadores", descripcion: "Los máximos anotadores de la categoría." },
  { icono: "👥", nombre: "Estadísticas de jugadores", descripcion: "Información y rendimiento de los jugadores." },
  { icono: "🧤", nombre: "Mejor portero", descripcion: "Ranking oficial de los mejores porteros." }
];
function DetalleCategoria() {
  const { nombreCategoria } = useParams();
  const categoria = categorias[nombreCategoria];

  if (!categoria) {
    return (
      <main className="public-section">
        <h2>Categoría no encontrada</h2>
        <Link to="/categorias">Volver a categorías</Link>
      </main>
    );
  }

  return (
    <main className="public-section detalle-categoria">

      <Link to="/categorias" className="boton-volver">
        ← Volver a categorías
      </Link>

      <section className="detalle-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>{categoria.nombre.toUpperCase()}</h1>

        <div className="detalle-datos">
          <p>
            Año de nacimiento: <strong>{categoria.anio}</strong>
          </p>
          <p>
            Rama: <strong>{categoria.rama}</strong>
          </p>
        </div>

        <p>Información deportiva oficial de esta categoría.</p>
      </section>

      <h2 className="detalle-titulo">
        Información de {categoria.nombre}
      </h2>

      <div className="detalle-grid">
        {secciones.map((seccion) => {
          const esTabla = seccion.nombre === "Tabla de posiciones";
          const esEquipos = seccion.nombre === "Equipos participantes";
          const esGoleadores = seccion.nombre === "Tabla de goleadores";
          const esEstadisticas = seccion.nombre === "Estadísticas de jugadores";
          const esPortero = seccion.nombre === "Mejor portero";
          const esResultados =
            seccion.nombre === "Resultados" ||
            seccion.nombre === "Calendario de partidos";

          const contenido = (
            <>
              <span className="detalle-icono">{seccion.icono}</span>
              <h3>{seccion.nombre}</h3>
              <p>{seccion.descripcion}</p>

              <div className="detalle-proximamente">
  {esTabla
    ? "Consultar clasificación →"
    : esEquipos
    ? "Consultar equipos →"
   : esGoleadores
? "Consultar goleadores →"
: esEstadisticas
? "Consultar jugadores →"
: esPortero
? "Consultar mejor portero →"
: esResultados
    ? "Consultar jornadas y resultados →"
    : "Información próximamente"}
</div>
            </>
          );

          if (esTabla || esResultados || esEquipos || esGoleadores || esEstadisticas || esPortero) {
            return (
              <Link
              to={
  esTabla
    ? `/categorias/${nombreCategoria}/tabla`
    : esEquipos
    ? `/categorias/${nombreCategoria}/equipos`
    : esGoleadores
    ? `/categorias/${nombreCategoria}/goleadores`
    : esEstadisticas
    ? `/categorias/${nombreCategoria}/estadisticas`
    : esPortero
? `/categorias/${nombreCategoria}/mejor-portero`
    : `/categorias/${nombreCategoria}/resultados`
}
                className="detalle-tarjeta"
                key={seccion.nombre}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                {contenido}
              </Link>
            );
          }

          return (
            <article className="detalle-tarjeta" key={seccion.nombre}>
              {contenido}
            </article>
          );
        })}
      </div>

      <div className="categorias-eslogan">
        <strong>Formando talentos, construyendo futuro.</strong>
      </div>

    </main>
  );
}

export default DetalleCategoria;
