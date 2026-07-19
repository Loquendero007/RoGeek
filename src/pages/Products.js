import { Link } from "react-router-dom";

export default function Products() {
  return (
    <div style={{ padding: "30px" }}>

      <h1>Productos</h1>

      <div style={{
        border: "1px solid gray",
        padding: "20px",
        width: "200px"
      }}>

        <h3>Sudadera Negra</h3>

        <p>$599</p>

        <Link to="/products/details">
          <button>Ver Detalles</button>
        </Link>

      </div>

      <br />

      <Link to="/">
        <button>Volver al Inicio</button>
      </Link>

    </div>
  );
}