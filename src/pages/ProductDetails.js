import { useParams, Link } from "react-router-dom";

import { useState, useEffect } from "react";

import { supabase } from "../supabase";
import ProductComments from "./ProductComments";
import { DisplayStars, getProductRating } from "./ProductComments";

export default function ProductDetails() {

  const { id } = useParams();

  const [loginUser, setLoginUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [dynamicProducts, setDynamicProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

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

  useEffect(() => {
    const fetchDynamic = async () => {
      const { data: prendasData } = await supabase
        .from("prendas")
        .select("*")
        .order("created_at", { ascending: false });
      const mapped = (prendasData || []).map((p) => ({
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
      setDynamicProducts(mapped);
    };
    fetchDynamic();
  }, []);

  const toggleFavorite = () => {
    const userId = loginUser?.id;
    if (!userId) return;
    const key = `favorites_${userId}`;
    const productId = product.id;
    let updated;
    if (favorites.includes(productId)) {
      updated = favorites.filter((id) => id !== productId);
    } else {
      updated = [...favorites, productId];
    }
    setFavorites(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const product = dynamicProducts.find(
    (p) => p.id === parseInt(id)
  );

  if (!product) {

    return (
      <div style={{
        backgroundColor: "white",
        minHeight: "100vh",
        color: "black",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Arial"
      }}>
        <div style={{ textAlign: "center" }}>
          <h1>Producto no encontrado</h1>
          <Link to="/ropa" style={{ color: "#666", textDecoration: "underline", fontSize: "16px" }}>Volver a Ropa</Link>
        </div>
      </div>
    );

  }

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

      <div style={{ padding: "40px 50px" }}>

        <Link to="/ropa" style={{ textDecoration: "none", display: "inline-block", marginBottom: "30px" }}>
          <button style={{
            backgroundColor: "#f5f5f5",
            border: "1px solid #ddd",
            color: "black",
            padding: "12px 22px",
            borderRadius: "12px",
            cursor: "pointer",
            fontSize: "15px",
            fontWeight: "bold"
          }}>
            ← Volver
          </button>
        </Link>

        <div style={{
          display: "flex",
          gap: "60px",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-start"
        }}>

          <div>
            <img
              src={selectedImage || product.image}
              alt={product.name}
              style={{
                width: "500px",
                maxWidth: "100%",
                borderRadius: "15px",
                objectFit: "cover"
              }}
            />
            {product.extraImages && product.extraImages.length > 0 && (
              <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
                <button
                  onClick={() => setSelectedImage(null)}
                  style={{
                    width: "70px", height: "70px", borderRadius: "10px", overflow: "hidden",
                    border: !selectedImage ? "3px solid black" : "1px solid #ccc",
                    cursor: "pointer", padding: 0, background: "none"
                  }}
                >
                  <img src={product.image} alt="Principal" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
                {product.extraImages.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(url)}
                    style={{
                      width: "70px", height: "70px", borderRadius: "10px", overflow: "hidden",
                      border: selectedImage === url ? "3px solid black" : "1px solid #ccc",
                      cursor: "pointer", padding: 0, background: "none"
                    }}
                  >
                    <img src={url} alt={`Extra ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            )}
          </div>


          <div style={{
            maxWidth: "500px"
          }}>

            <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "15px" }}>
              <h1 style={{ fontSize: "48px", color: "black", margin: 0 }}>
                {product.name}
              </h1>
              {loginUser && (
                <button onClick={toggleFavorite}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "36px", color: favorites.includes(product.id) ? "#2980b9" : "#ccc", textShadow: favorites.includes(product.id) ? "0 0 8px rgba(41,128,185,0.5)" : "none" }}>
                  ★
                </button>
              )}
            </div>

            <h2 style={{
              color: "#333",
              marginBottom: "8px",
              fontSize: "32px"
            }}>
              {product.price}
            </h2>

            {product.cantidad > 0 ? (
              <p style={{ color: "#27ae60", fontSize: "15px", fontWeight: "bold", marginBottom: "20px" }}>
                ✓ {product.cantidad} disponibles
              </p>
            ) : (
              <p style={{ color: "#e74c3c", fontSize: "15px", fontWeight: "bold", marginBottom: "20px" }}>
                Sin stock
              </p>
            )}

            <p style={{
              color: "#666",
              lineHeight: "1.8",
              marginBottom: "35px",
              fontSize: "17px"
            }}>
              {product.description}
            </p>


            <h3 style={{
              marginBottom: "18px",
              color: "black"
            }}>
              Tallas disponibles
            </h3>

            <div style={{
              display: "flex",
              gap: "12px",
              marginBottom: "35px",
              flexWrap: "wrap"
            }}>

              {product.sizes.map((size) => (
                <span key={size} style={{
                  padding: "14px 22px",
                  borderRadius: "12px",
                  border: "1px solid #ddd",
                  backgroundColor: "white",
                  color: "black",
                  fontWeight: "bold",
                  fontSize: "15px"
                }}>
                  {size}
                </span>
              ))}

            </div>

            {(() => { const r = getProductRating(product.id); return r.count > 0 ? (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
                <DisplayStars rating={r.avg} size={18} />
                <span style={{ color: "#666", fontSize: "15px" }}>({r.count} opiniones)</span>
              </div>
            ) : null; })()}

          </div>

        </div>

        <div style={{ marginTop: "50px" }}>
          <ProductComments productId={product.id} />
        </div>

      </div>

    </div>
  );
}