import { Link, useLocation } from "react-router-dom";

export default function Breadcrumbs() {

  const location = useLocation();

  const pathnames = location.pathname
    .split("/")
    .filter((x) => x);

  return (
    <div style={{
      padding: "15px",
      backgroundColor: "#f0f0f0"
    }}>

      <Link to="/">Inicio</Link>

      {pathnames.map((value, index) => {

        const to =
          "/" + pathnames.slice(0, index + 1).join("/");

        return (
          <span key={to}>
            {" > "}
            <Link to={to}>
              {value}
            </Link>
          </span>
        );
      })}

    </div>
  );
}