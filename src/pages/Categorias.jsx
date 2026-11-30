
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
    <main className="public-section categorias-pagina">

      <Link to="/" className="boton-volver">
        ← Volver al inicio
      </Link>

      <div className="categorias-encabezado">
        <span>TEMPORADA 2026-2027</span>
        <h1>NUESTRAS CATEGORÍAS</h1>
        <p>
          Conoce las categorías que integran las Ligas Municipales
          de Navolato y consulta toda su información deportiva.
        </p>
      </div>

      <div className="category-grid">
        {categorias.map((categoria) => (
          <Link
            to={`/categorias/${categoria.ruta}`}
            className="category-card categoria-moderna"
            key={categoria.nombre}
          >
            <div className="categoria-superior">
              <span>⚽</span>
              <small>{categoria.numero}</small>
            </div>

            <h2>{categoria.nombre}</h2>

            <div className="categoria-dato">
              <small>AÑO DE NACIMIENTO</small>
              <strong>{categoria.anio}</strong>
            </div>

            <div className="categoria-dato">
              <small>RAMA</small>
              <strong>{categoria.rama}</strong>
            </div>

            <div className="categoria-consultar">
              Consultar categoría →
            </div>
          </Link>
        ))}
      </div>

      <div className="categorias-eslogan">
        <strong>Formando talentos, construyendo futuro.</strong>
      </div>

    </main>
  );
}

export default Categorias;
