import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

export default function Pedidos() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login");
        return;
      }
      const { data: userData } = await supabase
        .from("usuarios")
        .select("rol")
        .eq("id", user.id)
        .single();

      const role = userData?.rol || "user";
      if (role !== "admin" && role !== "owner") {
        navigate("/");
        return;
      }

      setUser({
        email: user.email,
        name: user.user_metadata?.name || user.email,
        role
      });

      const { data: orders } = await supabase
        .from("pedidos")
        .select("*")
        .order("created_at", { ascending: false });

      setPedidos(orders || []);
      setLoading(false);
    };
    checkSession();
  }, [navigate]);

  if (loading) {
    return (
      <div style={{ backgroundColor: "white", minHeight: "100vh", fontFamily: "Arial", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "#999", fontSize: "18px" }}>Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", color: "black", fontFamily: "Arial" }}>
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 40px", borderBottom: "1px solid #222",
        position: "sticky", top: "0", backgroundColor: "black", zIndex: "1000"
      }}>
        <Link to="/"><img src="/logofrontal.png" alt="Logo" style={{ width: "120px", objectFit: "contain", cursor: "pointer" }} /></Link>
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "40px" }}>
          <Link to="/" style={{ color: "gray", textDecoration: "none" }}>Inicio</Link>
          <Link to="/ropa" style={{ color: "gray", textDecoration: "none" }}>Ropa</Link>
          <Link to="/contact" style={{ color: "gray", textDecoration: "none" }}>Contactos</Link>
          <Link to="/pedidos" style={{ color: "white", textDecoration: "none", fontWeight: "bold" }}>Pedidos</Link>
          {user?.role === "owner" && (
            <Link to="/usuarios" style={{ color: "gray", textDecoration: "none" }}>Usuarios</Link>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Link to="/profile" style={{ textDecoration: "none" }}>
            <div style={{
              backgroundColor: "#111", border: "1px solid #333", borderRadius: "12px",
              padding: "10px 16px", display: "flex", alignItems: "center", gap: "8px", color: "white"
            }}>
              <span style={{ fontSize: "18px" }}>👤</span>
              <span style={{ fontWeight: "bold" }}>{user?.name}</span>
            </div>
          </Link>
        </div>
      </nav>

      <div style={{ padding: "50px 50px", maxWidth: "1100px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "42px", marginBottom: "40px", color: "black" }}>Todos los Pedidos</h1>

        {pedidos.length === 0 ? (
          <div style={{
            backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
            padding: "50px", textAlign: "center"
          }}>
            <p style={{ color: "#999", fontSize: "16px" }}>No hay pedidos registrados aún.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {pedidos.map((pedido) => (
              <div key={pedido.id} style={{
                backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0",
                borderRadius: "16px", padding: "24px"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <span style={{ color: "#666", fontSize: "14px" }}>Pedido #{pedido.id}</span>
                    <span style={{ color: "#999", fontSize: "14px", marginLeft: "15px" }}>{pedido.fecha}</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: "black", fontWeight: "bold", fontSize: "14px" }}>{pedido.usuario_nombre}</p>
                    <p style={{ color: "#666", fontSize: "13px" }}>{pedido.usuario_email}</p>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid #e0e0e0", paddingTop: "15px" }}>
                  {(pedido.items || []).map((item, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: "15px",
                      padding: "10px 0", borderTop: i > 0 ? "1px solid #eee" : "none"
                    }}>
                      <img src={item.image} alt={item.name} style={{
                        width: "55px", height: "55px", objectFit: "cover", borderRadius: "10px"
                      }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ color: "black", fontWeight: "bold", fontSize: "14px" }}>{item.name}</p>
                        <p style={{ color: "#666", fontSize: "13px" }}>Talla: {item.size}</p>
                      </div>
                      <span style={{ color: "#333", fontWeight: "bold" }}>{item.price}</span>
                    </div>
                  ))}
                </div>

                <div style={{
                  marginTop: "15px", paddingTop: "15px", borderTop: "1px solid #e0e0e0",
                  textAlign: "right"
                }}>
                  <span style={{ color: "black", fontWeight: "bold", fontSize: "18px" }}>
                    Total: ${pedido.total} MXN
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
