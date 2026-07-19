import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

export default function Usuarios() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsuarios = async () => {
    const { data } = await supabase
      .from("usuarios")
      .select("*")
      .order("email", { ascending: true });
    setUsuarios(data || []);
  };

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
      if (role !== "owner") {
        navigate("/");
        return;
      }

      setUser({
        email: user.email,
        name: user.user_metadata?.name || user.email,
        role
      });

      await fetchUsuarios();
      setLoading(false);
    };
    checkSession();
  }, [navigate]);

  const changeRole = async (userId, newRole) => {
    await supabase
      .from("usuarios")
      .update({ rol: newRole })
      .eq("id", userId);
    await fetchUsuarios();
  };

  const roleLabel = (rol) => {
    if (rol === "owner") return "Owner";
    if (rol === "admin") return "Administrador";
    return "Usuario";
  };

  const roleColor = (rol) => {
    if (rol === "owner") return "#8e44ad";
    if (rol === "admin") return "#2980b9";
    return "#555";
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: "white", minHeight: "100vh", fontFamily: "Arial", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "#999", fontSize: "18px" }}>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", color: "black", fontFamily: "Arial" }}>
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
          <Link to="/contact" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Contactos</Link>
          <Link to="/usuarios" style={{ color: "white", textDecoration: "none", fontWeight: "bold", fontSize: "15px", padding: "10px 20px", borderRadius: "10px", backgroundColor: "rgba(255,255,255,0.1)" }}>Usuarios</Link>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Link to="/profile" style={{ textDecoration: "none" }}>
            <div style={{
              backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px",
              padding: "10px 22px", display: "flex", alignItems: "center", gap: "10px", color: "white"
            }}>
              <span style={{ fontSize: "18px" }}>👤</span>
              <span style={{ fontWeight: "bold", fontSize: "14px" }}>{user?.name}</span>
            </div>
          </Link>
        </div>
      </nav>

      <div style={{ padding: "50px 50px", maxWidth: "1100px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "42px", marginBottom: "40px", color: "black" }}>Gestionar Usuarios</h1>

        {usuarios.length === 0 ? (
          <div style={{
            backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
            padding: "50px", textAlign: "center"
          }}>
            <p style={{ color: "#999", fontSize: "16px" }}>No hay usuarios registrados.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {usuarios.map((u) => (
              <div key={u.id} style={{
                backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0",
                borderRadius: "14px", padding: "20px 24px",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                flexWrap: "wrap", gap: "15px"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                  <div style={{
                    width: "48px", height: "48px", borderRadius: "50%",
                    backgroundColor: "#e0e0e0", display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "20px"
                  }}>
                    👤
                  </div>
                  <div>
                    <p style={{ color: "black", fontWeight: "bold", fontSize: "16px" }}>{u.nombre}</p>
                    <p style={{ color: "#666", fontSize: "13px" }}>{u.email}</p>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{
                    backgroundColor: "white", border: `1px solid ${roleColor(u.rol)}`,
                    borderRadius: "8px", padding: "5px 14px", fontSize: "13px",
                    color: roleColor(u.rol), fontWeight: "bold"
                  }}>
                    {roleLabel(u.rol)}
                  </span>

                  <select
                    value={u.rol}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    style={{
                      padding: "8px 12px", borderRadius: "8px", border: "1px solid #ddd",
                      backgroundColor: "white", color: "black", fontSize: "14px",
                      cursor: "pointer"
                    }}
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                    <option value="owner">Owner</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
