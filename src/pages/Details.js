import { Link } from "react-router-dom";

export default function Details() {
  return (
    <div style={{ padding: "30px" }}>

      <h1>Detalles del Producto</h1>

      <h2>Sudadera Negra</h2>

      <p>
        Sudadera cómoda y moderna para uso diario.
      </p>

      <p>$599</p>

      <Link to="/products">
        <button>Volver a Productos</button>
      </Link>

    </div>
  );
}