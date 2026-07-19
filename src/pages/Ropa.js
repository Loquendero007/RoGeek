import {
  Link,
  useNavigate
} from "react-router-dom";

import { useEffect, useState } from "react";

import { supabase } from "../supabase";
import CommentsSection from "./CommentsSection";
import { DisplayStars, getProductRating } from "./ProductComments";

export default function Ropa() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("todos");
  const [loginUser, setLoginUser] = useState(null);
  const [favorites, setFavorites] = useState([]);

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
          id: user.id,
          email: user.email,
          name: userData?.nombre || user.email,
          role: userData?.rol || "user"
        });
        const saved = JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];
        setFavorites(saved);
      }
    };
    checkSession();
  }, []);

  const toggleFavorite = (productId) => {
    const userId = loginUser?.id;
    if (!userId) return;
    const key = `favorites_${userId}`;
    let updated;
    if (favorites.includes(productId)) {
      updated = favorites.filter((id) => id !== productId);
    } else {
      updated = [...favorites, productId];
    }
    setFavorites(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const checkProductStock = async (productId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(productId !== 3);
      }, 500);
    });
  };

  const handleViewDetails = async (productId) => {
    try {
      const hasStock = await checkProductStock(productId);
      if (hasStock) {
        navigate(`/product/${productId}`);
      } else {
        alert("Lo sentimos, este producto se encuentra temporalmente agotado.");
      }
    } catch (error) {
      console.error("Error al verificar stock:", error);
    }
  };

  useEffect(() => {
    const loadProducts = async () => {
      setTimeout(async () => {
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

        setProducts(dynamicProducts);
        setLoading(false);
      }, 800);
    };
    loadProducts();
  }, []);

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
          <Link to="/ropa" style={{ color: "white", textDecoration: "none", fontWeight: "bold", fontSize: "15px", padding: "10px 20px", borderRadius: "10px", backgroundColor: "rgba(255,255,255,0.1)" }}>Ropa</Link>
          <Link to="/contact" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px" }}>Contactos</Link>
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

      <div style={{ display: "flex", justifyContent: "center", gap: "12px", padding: "40px 20px 10px", flexWrap: "wrap" }}>
        {[
          { key: "todos", label: "Todos" },
          { key: "camisetas", label: "Camisetas" },
          { key: "sudaderas", label: "Sudaderas" },
          { key: "pantalones", label: "Pantalones" },
          { key: "zapatos", label: "Zapatos" },
          { key: "gorras", label: "Gorras" }
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            style={{
              padding: "10px 24px",
              borderRadius: "10px",
              border: filter === item.key ? "2px solid black" : "1px solid #ddd",
              backgroundColor: filter === item.key ? "black" : "white",
              color: filter === item.key ? "white" : "black",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "14px"
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "30px", padding: "30px 50px 80px", maxWidth: "1400px", margin: "0 auto" }}>
        {loading ? (
          <div style={{ textAlign: "center", gridColumn: "1/-1", color: "#999", fontSize: "20px", padding: "60px 0" }}>Cargando prendas...</div>
        ) : (
          products
            .filter((p) => filter === "todos" || p.category === filter)
            .map((product) => (
            <div key={product.id} style={{ backgroundColor: "#f9f9f9", borderRadius: "16px", overflow: "hidden", border: "1px solid #e0e0e0", transition: "transform 0.2s", opacity: product.agotada ? 0.6 : 1, position: "relative" }}>
              <img src={product.image} alt={product.name} style={{ width: "100%", height: "340px", objectFit: "cover" }} />
              {loginUser && (
                <button onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
                  style={{ position: "absolute", top: "12px", left: "12px", background: "none", border: "none", cursor: "pointer", fontSize: "28px", color: favorites.includes(product.id) ? "#2980b9" : "#ccc", textShadow: favorites.includes(product.id) ? "0 0 6px rgba(41,128,185,0.5)" : "none" }}>
                  ★
                </button>
              )}
              {product.agotada && (
                <div style={{ position: "absolute", top: "12px", right: "12px", backgroundColor: "#e74c3c", color: "white", padding: "6px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "bold" }}>
                  Agotado
                </div>
              )}
              <div style={{ padding: "24px" }}>
                <h2 style={{ fontSize: "20px", marginBottom: "8px", color: "black" }}>{product.name}</h2>
                {(() => { const r = getProductRating(product.id); return r.count > 0 ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <DisplayStars rating={r.avg} size={14} />
                    <span style={{ color: "#999", fontSize: "12px" }}>({r.count})</span>
                  </div>
                ) : null; })()}
                <h3 style={{ color: "#333", fontSize: "22px", marginBottom: "10px" }}>{product.price}</h3>
                <p style={{ color: "#666", marginBottom: "20px", lineHeight: "1.6", fontSize: "14px" }}>{product.description}</p>
                <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                  {product.sizes.map((size) => (
                    <span key={size} style={{
                      backgroundColor: "white", border: "1px solid #ddd", borderRadius: "8px",
                      padding: "6px 12px", fontSize: "13px", color: "#555"
                    }}>
                      {size}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => handleViewDetails(product.id)}
                  disabled={product.agotada}
                  style={{ width: "100%", padding: "14px", backgroundColor: product.agotada ? "#ccc" : "black", color: "white", border: "none", borderRadius: "10px", fontWeight: "bold", cursor: product.agotada ? "not-allowed" : "pointer", fontSize: "15px" }}
                >
                  {product.agotada ? "AGOTADO" : "VER DETALLES"}
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 50px 40px" }}>
        <CommentsSection page="ropa" />
      </div>
    </div>
  );
}
