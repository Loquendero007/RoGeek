import { useState, useEffect } from "react";
import { supabase } from "../supabase";

function DisplayStars({ rating, size }) {
  const s = size || 16;
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const fillFull = rating >= i;
    const fillHalf = rating >= i - 0.5 && rating < i;
    stars.push(
      <span key={i} style={{ position: "relative", display: "inline-block", width: s + 2, height: s + 2 }}>
        <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 2, lineHeight: 1, color: "#ccc" }}>★</span>
        {fillFull && (
          <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 2, lineHeight: 1, color: "#2980b9" }}>★</span>
        )}
        {fillHalf && (
          <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 2, lineHeight: 1, color: "#2980b9", clipPath: "inset(0 50% 0 0)" }}>★</span>
        )}
      </span>
    );
  }
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 0 }}>{stars}</span>;
}

function StarRating({ rating, onRate, disabled, size }) {
  const s = size || 22;
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const fillHalf = rating >= i - 0.5 && rating < i;
    const fillFull = rating >= i;
    stars.push(
      <span key={i} style={{ position: "relative", display: "inline-block", width: s + 4, height: s + 4, cursor: disabled ? "default" : "pointer" }}>
        <span style={{ position: "absolute", left: 0, top: 0, width: "50%", height: "100%", zIndex: 2 }}
          onMouseEnter={(e) => !disabled && (e.currentTarget.parentElement.style.transform = "scale(1.2)")}
          onMouseLeave={(e) => !disabled && (e.currentTarget.parentElement.style.transform = "scale(1)")}
          onClick={() => !disabled && onRate && onRate(i - 0.5)} />
        <span style={{ position: "absolute", right: 0, top: 0, width: "50%", height: "100%", zIndex: 2 }}
          onMouseEnter={(e) => !disabled && (e.currentTarget.parentElement.style.transform = "scale(1.2)")}
          onMouseLeave={(e) => !disabled && (e.currentTarget.parentElement.style.transform = "scale(1)")}
          onClick={() => !disabled && onRate && onRate(i)} />
        <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1, color: "#ccc", pointerEvents: "none" }}>★</span>
        {fillFull && (
          <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1, color: "#2980b9", pointerEvents: "none" }}>★</span>
        )}
        {fillHalf && (
          <span style={{ position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1, color: "#2980b9", clipPath: "inset(0 50% 0 0)", pointerEvents: "none" }}>★</span>
        )}
      </span>
    );
  }
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 0 }}>{stars}</span>;
}

function getProductRating(productId) {
  const comments = JSON.parse(localStorage.getItem(`product_comments_${productId}`)) || [];
  if (comments.length === 0) return { avg: 0, count: 0 };
  const avg = comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length;
  return { avg, count: comments.length };
}

export { DisplayStars, getProductRating };

export default function ProductComments({ productId }) {
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(0);
  const [message, setMessage] = useState({ text: "", type: "" });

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
        setUser({
          id: user.id,
          email: user.email,
          name: userData?.nombre || user.email,
          role: userData?.rol || "user"
        });
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(`product_comments_${productId}`)) || [];
    setComments(stored);
  }, [productId]);

  const avgRating = comments.length > 0
    ? (comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length)
    : 0;

  const handlePost = () => {
    if (!user) {
      setMessage({ text: "Debes iniciar sesión para comentar.", type: "error" });
      return;
    }
    if (!newComment.trim()) {
      setMessage({ text: "Escribe un comentario.", type: "error" });
      return;
    }
    if (newComment.trim().length < 3) {
      setMessage({ text: "El comentario es muy corto.", type: "error" });
      return;
    }
    if (newRating === 0) {
      setMessage({ text: "Selecciona una calificación con las estrellas.", type: "error" });
      return;
    }

    const existingIndex = comments.findIndex((c) => c.userId === user.id);
    const comment = {
      id: existingIndex >= 0 ? comments[existingIndex].id : Date.now(),
      userId: user.id,
      userName: user.name,
      text: newComment.trim(),
      rating: newRating,
      date: new Date().toLocaleString("es-MX")
    };

    let updated;
    if (existingIndex >= 0) {
      updated = [...comments];
      updated[existingIndex] = comment;
    } else {
      updated = [comment, ...comments];
    }

    setComments(updated);
    localStorage.setItem(`product_comments_${productId}`, JSON.stringify(updated));
    setNewComment("");
    setNewRating(0);
    setMessage({ text: existingIndex >= 0 ? "Comentario actualizado." : "Comentario publicado.", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const existingComment = user ? comments.find((c) => c.userId === user.id) : null;

  return (
    <div style={{ backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px", padding: "30px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "24px", color: "black", margin: 0 }}>Opiniones</h2>
        {comments.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <DisplayStars rating={avgRating} size={18} />
            <span style={{ color: "#999", fontSize: "13px" }}>({comments.length})</span>
          </div>
        )}
      </div>

      <div style={{ marginBottom: "25px" }}>
        {user ? (
          <>
            <div style={{ marginBottom: "12px" }}>
              <span style={{ color: "#555", fontSize: "14px", fontWeight: "bold", marginRight: "8px" }}>Tu calificación:</span>
              <StarRating rating={newRating} onRate={setNewRating} size={22} />
            </div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={existingComment ? "Actualiza tu opinión..." : "¿Qué te pareció esta prenda?"}
              style={{
                width: "100%", minHeight: "90px", padding: "14px", borderRadius: "12px",
                border: "1px solid #ddd", fontSize: "15px", fontFamily: "Arial",
                resize: "vertical", boxSizing: "border-box", backgroundColor: "white"
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
              <span style={{ color: "#999", fontSize: "13px" }}>{newComment.length}/500</span>
              <button
                onClick={handlePost}
                style={{
                  padding: "12px 28px", backgroundColor: "black", color: "white",
                  border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer", fontSize: "15px"
                }}
              >
                {existingComment ? "Actualizar" : "Publicar"}
              </button>
            </div>
          </>
        ) : (
          <p style={{ color: "#999", fontSize: "15px", textAlign: "center", padding: "20px" }}>
            Inicia sesión para dejar una opinión.
          </p>
        )}
        {message.text && (
          <p style={{
            marginTop: "10px", padding: "10px 16px", borderRadius: "8px", fontSize: "14px", fontWeight: "bold",
            backgroundColor: message.type === "error" ? "#fdecea" : "#e8f5e9",
            color: message.type === "error" ? "#c0392b" : "#27ae60"
          }}>
            {message.text}
          </p>
        )}
      </div>

      {comments.length === 0 ? (
        <p style={{ color: "#999", fontSize: "15px", textAlign: "center", padding: "20px" }}>
          Sé el primero en opinar sobre esta prenda.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {comments.map((c) => (
            <div key={c.id} style={{ backgroundColor: "white", border: "1px solid #e0e0e0", borderRadius: "12px", padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "34px", height: "34px", borderRadius: "50%", backgroundColor: "#e0e0e0",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#555"
                    }}>👤</div>
                    <span style={{ fontWeight: "bold", color: "black", fontSize: "15px" }}>{c.userName}</span>
                  </div>
                  {c.rating && <DisplayStars rating={c.rating} size={14} />}
                </div>
                <span style={{ color: "#999", fontSize: "13px" }}>{c.date}</span>
              </div>
              <p style={{ color: "#333", fontSize: "15px", lineHeight: "1.6", margin: 0 }}>{c.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
