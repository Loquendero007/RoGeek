import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function Contact() {

  const [loginUser, setLoginUser] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: userData } = await supabase
          .from("usuarios")
          .select("rol, nombre")
          .eq("id", user.id)
          .single();
        setLoginUser({
          email: user.email,
          name: userData?.nombre || user.email,
          role: userData?.rol || "user"
        });
      }
    };
    checkSession();
  }, []);

  return (
    <div style={{
      backgroundColor: "white",
      minHeight: "100vh",
      color: "black",
      fontFamily: "Arial"
    }}>

      {/* NAVBAR */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 60px", height: "75px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        position: "sticky", top: "0", backgroundColor: "black", zIndex: "1000",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
      }}>
        <Link to="/"><img src="/logofrontal.png" alt="Logo" style={{ width: "140px", objectFit: "contain", cursor: "pointer" }} /></Link>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <Link to="/" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Inicio</Link>
          <Link to="/ropa" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Ropa</Link>
          <Link to="/contact" style={{ color: "white", textDecoration: "none", fontWeight: "bold", fontSize: "15px", padding: "10px 20px", borderRadius: "10px", backgroundColor: "rgba(255,255,255,0.1)" }}>Contactos</Link>
          {loginUser?.role === "owner" && (
            <Link to="/usuarios" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Usuarios</Link>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Link to={loginUser ? "/profile" : "/login"} style={{ textDecoration: "none" }}>
            <div style={{
              backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px",
              padding: "10px 22px", display: "flex", alignItems: "center", gap: "10px", color: "white"
            }}>
              <span style={{ fontSize: "18px" }}>👤</span>
              {loginUser ? (
                <span style={{ fontWeight: "bold", fontSize: "14px" }}>{loginUser.name}</span>
              ) : (
                <span style={{ fontSize: "14px" }}>Iniciar Sesión</span>
              )}
            </div>
          </Link>
        </div>
      </nav>


      <div style={{
        textAlign: "center",
        marginTop: "50px"
      }}>

        <h1 style={{
          fontSize: "55px",
          marginBottom: "15px",
          color: "black"
        }}>
          CONTACTO
        </h1>

        <p style={{
          color: "#888",
          fontSize: "18px"
        }}>
          Información oficial de la tienda.
        </p>

      </div>



      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "30px",
        flexWrap: "wrap",
        marginTop: "80px",
        padding: "0 20px"
      }}>


        <div style={{
          backgroundColor: "#f5f5f5",
          border: "1px solid #e0e0e0",
          borderRadius: "15px",
          padding: "40px",
          width: "300px",
          textAlign: "center"
        }}>

          <h2 style={{
            marginBottom: "20px",
            color: "black"
          }}>
            WhatsApp
          </h2>

          <a
            href="https://wa.me/526531037700"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#25D366",
              fontSize: "18px",
              textDecoration: "none",
              fontWeight: "bold"
            }}
          >
            +526531037700
          </a>

        </div>


        <div style={{
          backgroundColor: "#f5f5f5",
          border: "1px solid #e0e0e0",
          borderRadius: "15px",
          padding: "40px",
          width: "300px",
          textAlign: "center"
        }}>

          <h2 style={{
            marginBottom: "20px",
            color: "black"
          }}>
            Correo
          </h2>

          <p style={{
            color: "#666",
            fontSize: "18px"
          }}>
            Matorrales007@gmail.com
          </p>

        </div>


        <div style={{
          backgroundColor: "#f5f5f5",
          border: "1px solid #e0e0e0",
          borderRadius: "15px",
          padding: "40px",
          width: "300px",
          textAlign: "center"
        }}>

          <h2 style={{
            marginBottom: "20px",
            color: "black"
          }}>
            Ubicación
          </h2>

          <p style={{
            color: "#666",
            fontSize: "18px"
          }}>
            S.L.R.C,Sonora
          </p>

        </div>

      </div>

    </div>
  );
}