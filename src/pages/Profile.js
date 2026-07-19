import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [favoriteProducts, setFavoriteProducts] = useState([]);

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
        .select("rol, nombre")
        .eq("id", user.id)
        .single();
      setUser({
        id: user.id,
        email: user.email,
        name: userData?.nombre || user.email,
        role: userData?.rol || "user"
      });
      const saved = JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];
      setFavorites(saved);
      setLoading(false);
    };
    checkSession();
  }, [navigate]);

  useEffect(() => {
    const loadFavorites = async () => {
      if (favorites.length === 0) {
        setFavoriteProducts([]);
        return;
      }
      const { data: prendasData } = await supabase
        .from("prendas")
        .select("*")
        .order("created_at", { ascending: false });
      const dynamicProducts = (prendasData || []).map((p) => ({
        id: p.id + 1000,
        name: p.nombre,
        price: p.precio,
        sizes: p.tallas,
        description: p.descripcion,
        image: p.imagen,
        extraImages: p.imagenes_extras || [],
        category: p.categoria,
        agotada: p.agotada || false,
        cantidad: p.cantidad || 0
      }));
      const allProducts = dynamicProducts;
      setFavoriteProducts(allProducts.filter((p) => favorites.includes(p.id)));
    };
    loadFavorites();
  }, [favorites]);

  const toggleFavorite = (productId) => {
    const key = `favorites_${user.id}`;
    let updated;
    if (favorites.includes(productId)) {
      updated = favorites.filter((id) => id !== productId);
    } else {
      updated = [...favorites, productId];
    }
    setFavorites(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: "white", minHeight: "100vh", fontFamily: "Arial", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "#999", fontSize: "18px" }}>Cargando...</p>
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
          {user?.role === "owner" && (
            <Link to="/usuarios" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Usuarios</Link>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Link to="/profile" style={{ textDecoration: "none" }}>
            <div style={{
              backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px",
              padding: "10px 22px", display: "flex", alignItems: "center", gap: "10px", color: "white"
            }}>
              <span style={{ fontSize: "18px" }}>👤</span>
              <span style={{ fontWeight: "bold", fontSize: "14px" }}>{user.name}</span>
            </div>
          </Link>
        </div>
      </nav>

      <div style={{ padding: "50px 50px", maxWidth: "900px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "42px", marginBottom: "40px", color: "black" }}>Mi Cuenta</h1>

        <div style={{
          backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "20px",
          padding: "40px", marginBottom: "40px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "25px", marginBottom: "25px" }}>
            <div style={{
              width: "70px", height: "70px", borderRadius: "50%",
              backgroundColor: "#e0e0e0", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "30px"
            }}>
              👤
            </div>
            <div>
              <h2 style={{ color: "black", marginBottom: "4px" }}>{user.name}</h2>
              <p style={{ color: "#666", fontSize: "14px" }}>{user.email}</p>
            </div>
          </div>
          <span style={{
            backgroundColor: "white", border: `1px solid ${user.role === "owner" ? "#8e44ad" : user.role === "admin" ? "#2980b9" : "#ddd"}`,
            borderRadius: "8px", padding: "5px 14px", fontSize: "13px",
            color: user.role === "owner" ? "#8e44ad" : user.role === "admin" ? "#2980b9" : "#555",
            display: "inline-block", fontWeight: "bold"
          }}>
            {user.role === "owner" ? "Owner" : user.role === "admin" ? "Administrador" : "Usuario"}
          </span>
        </div>

        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "28px", marginBottom: "20px", color: "black" }}>Mis Favoritos ★</h2>
          {favoriteProducts.length === 0 ? (
            <div style={{
              backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
              padding: "40px", textAlign: "center"
            }}>
              <p style={{ color: "#999", fontSize: "16px", marginBottom: "10px" }}>Aún no tienes prendas favoritas.</p>
              <Link to="/ropa" style={{ color: "black", fontWeight: "bold", textDecoration: "underline", fontSize: "15px" }}>
                Ir a la tienda
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
              {favoriteProducts.map((product) => (
                <div key={product.id} style={{ backgroundColor: "#f9f9f9", borderRadius: "14px", overflow: "hidden", border: "1px solid #e0e0e0", position: "relative" }}>
                  <img src={product.image} alt={product.name} style={{ width: "100%", height: "200px", objectFit: "cover" }} />
                  <button onClick={() => toggleFavorite(product.id)}
                    style={{ position: "absolute", top: "10px", left: "10px", background: "none", border: "none", cursor: "pointer", fontSize: "24px", color: "#2980b9", textShadow: "0 0 6px rgba(41,128,185,0.5)" }}>
                    ★
                  </button>
                  {product.agotada && (
                    <div style={{ position: "absolute", top: "10px", right: "10px", backgroundColor: "#e74c3c", color: "white", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: "bold" }}>
                      Agotado
                    </div>
                  )}
                  <div style={{ padding: "16px" }}>
                    <h3 style={{ color: "black", fontSize: "16px", marginBottom: "4px" }}>{product.name}</h3>
                    <p style={{ color: "#333", fontWeight: "bold", fontSize: "18px", marginBottom: "10px" }}>{product.price}</p>
                    <Link to={`/product/${product.id}`} style={{ textDecoration: "none" }}>
                      <button style={{ width: "100%", padding: "10px", backgroundColor: "black", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}>
                        VER DETALLES
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {(user.role === "admin" || user.role === "owner") && (
          <div style={{ marginBottom: "40px" }}>
            <h2 style={{ fontSize: "28px", marginBottom: "20px", color: "black" }}>Panel de Administración</h2>
            <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
              <Link to="/nueva-prenda" style={{ textDecoration: "none", flex: 1, minWidth: "200px" }}>
                <div style={{
                  backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
                  padding: "30px", textAlign: "center", cursor: "pointer"
                }}>
                  <div style={{ fontSize: "36px", marginBottom: "10px" }}>👕</div>
                  <h3 style={{ color: "black", marginBottom: "5px" }}>Nueva Prenda</h3>
                  <p style={{ color: "#888", fontSize: "14px" }}>Agregar prendas al catálogo</p>
                </div>
              </Link>
              <Link to="/lista" style={{ textDecoration: "none", flex: 1, minWidth: "200px" }}>
                <div style={{
                  backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
                  padding: "30px", textAlign: "center", cursor: "pointer"
                }}>
                  <div style={{ fontSize: "36px", marginBottom: "10px" }}>📋</div>
                  <h3 style={{ color: "black", marginBottom: "5px" }}>Lista de Prendas</h3>
                  <p style={{ color: "#888", fontSize: "14px" }}>Gestionar prendas existentes</p>
                </div>
              </Link>
              {user.role === "owner" && (
                <Link to="/usuarios" style={{ textDecoration: "none", flex: 1, minWidth: "200px" }}>
                  <div style={{
                    backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px",
                    padding: "30px", textAlign: "center", cursor: "pointer"
                  }}>
                    <div style={{ fontSize: "36px", marginBottom: "10px" }}>👥</div>
                    <h3 style={{ color: "black", marginBottom: "5px" }}>Usuarios</h3>
                    <p style={{ color: "#888", fontSize: "14px" }}>Gestionar roles y usuarios</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: "40px", display: "flex", gap: "15px" }}>
          <Link to="/" style={{ textDecoration: "none", flex: 1 }}>
            <button style={{
              width: "100%", padding: "16px", backgroundColor: "black", color: "white",
              border: "none", borderRadius: "12px", fontWeight: "bold", cursor: "pointer", fontSize: "16px"
            }}>
              Volver al Inicio
            </button>
          </Link>
          <button onClick={handleLogout} style={{
            padding: "16px 30px", backgroundColor: "white", color: "black",
            border: "1px solid #ddd", borderRadius: "12px", fontWeight: "bold",
            cursor: "pointer", fontSize: "16px"
          }}>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}
