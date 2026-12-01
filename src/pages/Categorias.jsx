
import { Link } from "react-router-dom";

const categorias = [
  { nombre: "Pañalitos", anio: "2023-2024", rama: "Mixto", ruta: "panalitos", numero: "01" },
  { nombre: "Chupones", anio: "2021-2022", rama: "Mixto", ruta: "chupones", numero: "02" },
  { nombre: "Pandas", anio: "2019-2020", rama: "Mixto", ruta: "pandas", numero: "03" },
  { nombre: "Osos", anio: "2017-2018", rama: "Mixto", ruta: "osos", numero: "04" },
  { nombre: "Infantil", anio: "2015-2016", rama: "Mixto", ruta: "infantil", numero: "05" },
  { nombre: "Juvenil A", anio: "2013-2014", rama: "Varonil", ruta: "juvenil-a", numero: "06" },
  { nombre: "Juvenil B", anio: "2011-2012", rama: "Varonil", ruta: "juvenil-b", numero: "07" },
  { nombre: "Juvenil C", anio: "2009-2010", rama: "Varonil", ruta: "juvenil-c", numero: "08" },
  { nombre: "Libre Femenil", anio: "Libre", rama: "Femenil", ruta: "libre-femenil", numero: "09" },
  { nombre: "PRUEBA TÉCNICA", anio: "—", rama: "Pruebas", ruta: "prueba-tecnica", numero: "10" },
];

function Categorias() {
  return (
    <main className="categorias-pagina">

      <div className="categorias-volver">
        <Link to="/" className="boton-volver">
          ← Volver al inicio
        </Link>
      </div>

      <section className="categorias-encabezado">
        <span>TEMPORADA OFICIAL 2026-2027</span>
        <h1>NUESTRAS CATEGORÍAS</h1>
        <p>
          Conoce las categorías que integran las Ligas Municipales
          de Navolato y consulta su información deportiva.
        </p>
        <div className="categorias-linea"></div>
      </section>

      <section className="categorias-contenido">
        <div className="categorias-contador">
          <div>
            <strong>10</strong>
            <span>CATEGORÍAS</span>
          </div>
          <div>
            <strong>2026-2027</strong>
            <span>TEMPORADA</span>
          </div>
        </div>

        <div className="category-grid categorias-grid-nuevo">
          {categorias.map((categoria) => (
            <Link
              to={`/categorias/${categoria.ruta}`}
              className="categoria-tarjeta-nueva"
              key={categoria.nombre}
            >
              <div className="categoria-tarjeta-cabecera">
                <span className="categoria-balón">⚽</span>
                <span className="categoria-numero">
                  {categoria.numero}
                </span>
              </div>

              <div className="categoria-tarjeta-cuerpo">
                <small className="categoria-etiqueta">
                  CATEGORÍA OFICIAL
                </small>

                <h2>{categoria.nombre}</h2>

                <div className="categoria-info-nueva">
                  <div>
                    <span>AÑO DE NACIMIENTO</span>
                    <strong>{categoria.anio}</strong>
                  </div>

                  <div>
                    <span>RAMA</span>
                    <strong>{categoria.rama}</strong>
                  </div>
                </div>

                <div className="categoria-enlace-nuevo">
                  CONSULTAR CATEGORÍA
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="categorias-eslogan">
        <strong>Formando talentos, construyendo futuro.</strong>
        <p>LIGAS MUNICIPALES DE NAVOLATO</p>
      </div>

    </main>
  );
}

export default Categorias;
