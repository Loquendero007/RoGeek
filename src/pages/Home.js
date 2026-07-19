import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  useEffect,
  useState
} from "react";

import { supabase } from "../supabase";
import CommentsSection from "./CommentsSection";
import { DisplayStars, getProductRating } from "./ProductComments";

export const productsData = [];

const BANNERS = ["/banner1.png", "/banner2.png"];

export default function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loginUser, setLoginUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [currentImage, setCurrentImage] = useState(0);
  const [slideDir, setSlideDir] = useState("none");
  const [animKey, setAnimKey] = useState(0);

  const checkProductStock = async (productId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        
        if (productId === 3) {
          resolve(false);
        } else {
          resolve(true);
        }
      }, 1000);
    });
  };

  // Manejador del botón usando async/await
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
    const interval = setInterval(() => {
      setSlideDir("left");
      setAnimKey((k) => k + 1);
      setCurrentImage((prev) => (prev >= BANNERS.length - 1 ? 0 : prev + 1));
    }, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, []);


  // Carga inicial de productos
  useEffect(() => {
    const loadData = async () => {
      try {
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
        setLoadingProducts(false);
      } catch (error) {
        console.error("Error inicializando datos:", error);
      }
    };

    loadData();
  }, []);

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

  const nextSlide = () => {
    setSlideDir("left");
    setAnimKey((k) => k + 1);
    setCurrentImage(currentImage === BANNERS.length - 1 ? 0 : currentImage + 1);
  };

  const prevSlide = () => {
    setSlideDir("right");
    setAnimKey((k) => k + 1);
    setCurrentImage(currentImage === 0 ? BANNERS.length - 1 : currentImage - 1);
  };

  return (
    <div style={{
      backgroundColor: "white",
      minHeight: "100vh",
      color: "black",
      fontFamily: "Arial"
    }}>

      {/* NAVBAR */}
      <nav style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 60px",
        height: "75px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        position: "sticky",
        top: "0",
        backgroundColor: "black",
        zIndex: "1000",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
      }}>
        <Link to="/"><img src="/logofrontal.png" alt="Logo" style={{ width: "140px", objectFit: "contain", cursor: "pointer" }} /></Link>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <Link to="/" style={{ color: "white", textDecoration: "none", fontWeight: "bold", fontSize: "15px", padding: "10px 20px", borderRadius: "10px", backgroundColor: "rgba(255,255,255,0.1)" }}>Inicio</Link>
          <Link to="/ropa" style={{ color: "#ccc", textDecoration: "none", fontSize: "15px", padding: "10px 20px", borderRadius: "10px", transition: "all 0.2s" }}>Ropa</Link>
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

      {/* HERO */}
      <section style={{ textAlign: "center", padding: "60px 20px 30px" }}>
        <img src="/logofrontal.png" alt="Ropa Insana" style={{ width: "280px", objectFit: "contain", marginBottom: "20px" }} />
        <p style={{ color: "#333", fontSize: "18px", maxWidth: "700px", margin: "0 auto", lineHeight: "1.7" }}>
          ¡Ropa Geek para todos tus gustos, desde videojuegos, películas, series y más!
        </p>
      </section>

      {/* CARRUSEL */}
      <style>{`
        @keyframes slideLeft { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideRight { from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideNone { from { opacity: 1; } to { opacity: 1; } }
      `}</style>
      <section style={{ width: "85%", margin: "auto", position: "relative", marginBottom: "60px", overflow: "hidden", borderRadius: "18px" }}>
        <img key={animKey} src={BANNERS[currentImage]} alt="Banner" style={{
          width: "100%", height: "360px", objectFit: "cover",
          animation: slideDir === "left" ? "slideLeft 0.6s ease" : slideDir === "right" ? "slideRight 0.6s ease" : "slideNone 0.6s ease"
        }} />
        <button onClick={prevSlide} style={{ position: "absolute", top: "50%", left: "20px", transform: "translateY(-50%)", width: "48px", height: "48px", borderRadius: "50%", border: "none", backgroundColor: "rgba(0,0,0,0.5)", color: "white", fontSize: "24px", cursor: "pointer", zIndex: 10 }}>‹</button>
        <button onClick={nextSlide} style={{ position: "absolute", top: "50%", right: "20px", transform: "translateY(-50%)", width: "48px", height: "48px", borderRadius: "50%", border: "none", backgroundColor: "rgba(0,0,0,0.5)", color: "white", fontSize: "24px", cursor: "pointer", zIndex: 10 }}>›</button>
      </section>

      {/* PRODUCTOS */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "25px", padding: "20px 50px 60px", maxWidth: "1400px", margin: "0 auto" }}>
        {loadingProducts ? (
          <div style={{ textAlign: "center", gridColumn: "1/-1", color: "#999", fontSize: "20px" }}>Cargando catálogo insano...</div>
        ) : (
          products.map((product) => (
            <div key={product.id} style={{ backgroundColor: "#f9f9f9", borderRadius: "15px", overflow: "hidden", border: "1px solid #e0e0e0", opacity: product.agotada ? 0.6 : 1, position: "relative" }}>
              <img src={product.image} alt={product.name} style={{ width: "100%", height: "320px", objectFit: "cover" }} />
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
              <div style={{ padding: "20px" }}>
                <h2 style={{ color: "black" }}>{product.name}</h2>
                {(() => { const r = getProductRating(product.id); return r.count > 0 ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                    <DisplayStars rating={r.avg} size={14} />
                    <span style={{ color: "#999", fontSize: "12px" }}>({r.count})</span>
                  </div>
                ) : null; })()}
                <h3 style={{ color: "#333" }}>{product.price}</h3>
                <p style={{ color: "#666", marginBottom: "20px", lineHeight: "1.6" }}>{product.description}</p>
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

      {/* CONTACTO SECTION */}
      <section style={{ backgroundColor: "#f5f5f5", padding: "50px 20px", textAlign: "center", borderTop: "1px solid #e0e0e0" }}>
        <h3 style={{ fontSize: "22px", marginBottom: "10px", color: "black" }}>¿Deseas comprar algo?</h3>
        <p style={{ color: "#666", fontSize: "16px", marginBottom: "25px" }}>¡Entonces contactanos a nuestro WhatsApp o a nuestro correo electrónico!</p>
        <Link to="/contact" style={{ textDecoration: "none" }}>
          <button style={{ padding: "14px 32px", borderRadius: "10px", border: "none", backgroundColor: "black", color: "white", fontWeight: "bold", cursor: "pointer", fontSize: "15px" }}>
            Ir a Contacto
          </button>
        </Link>
      </section>

      {/* COMENTARIOS */}
      <section style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 50px 40px" }}>
        <CommentsSection page="home" />
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid #e0e0e0", marginTop: "40px", padding: "30px", textAlign: "center", color: "#888", fontSize: "14px" }}>
        © 2026 @Rogeek
      </footer>

    </div>
  );
}