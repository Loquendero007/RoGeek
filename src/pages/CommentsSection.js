import { useState, useEffect } from "react";
import { supabase } from "../supabase";

const BAD_WORDS = [
  "puto", "puta", "pendejo", "pendeja", "mierda", "cabron", "cabrona",
  "chinga", "chingar", "chingado", "chingada", "pinche", "pendejada",
  "estupido", "estupida", "imbecil", "idiota", "basura", "maldito",
  "maldita", "hijo de perra", "hp", "ctm", "ptm", "naco", "naca",
  "culero", "culera", "pito", "pocha", "poch0", "maricon", "marica",
  "joto", "jota", "narc0", "droga", "drogas", "violacion", "violar",
  "asesino", "terrorista", "nazi", "racista", "xenofobo", "homofobo",
  "discriminacion", "gordo", "gorda", "flaco", "flaca", "feo", "fea",
  "tonto", "tonta", "burro", "burra", "mongol", "mongola", "retrasado",
  "retrasada", "discapacitado", "discapacitada"
];

function containsBadWords(text) {
  const lower = text.toLowerCase();
  for (const word of BAD_WORDS) {
    if (lower.includes(word)) return true;
  }
  return false;
}

function getStorageKey(page) {
  return `comments_${page}`;
}

function getBlockKey(page, userId) {
  return `comment_block_${page}_${userId}`;
}

function getSpamKey(page, userId) {
  return `comment_spam_${page}_${userId}`;
}

function StarRating({ rating, onRate, disabled, size }) {
  const s = size || 24;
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
        <span style={{
          position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1,
          color: fillFull ? "#2980b9" : fillHalf ? "#2980b9" : "#ccc",
          clipPath: fillHalf ? "inset(0 50% 0 0)" : "none",
          textShadow: fillFull || fillHalf ? "0 0 4px rgba(41,128,185,0.3)" : "none",
          pointerEvents: "none"
        }}>★</span>
        <span style={{
          position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1,
          color: "#ccc", pointerEvents: "none"
        }}>★</span>
        <span style={{
          position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1,
          color: fillFull ? "#2980b9" : "transparent",
          pointerEvents: "none"
        }}>★</span>
        {fillHalf && (
          <span style={{
            position: "absolute", left: 0, top: 0, fontSize: s + 4, lineHeight: 1,
            color: "#2980b9", clipPath: "inset(0 50% 0 0)", pointerEvents: "none"
          }}>★</span>
        )}
      </span>
    );
  }
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 0 }}>{stars}</span>;
}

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

export default function CommentsSection({ page }) {
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeLeft, setBlockTimeLeft] = useState("");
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
    const stored = JSON.parse(localStorage.getItem(getStorageKey(page))) || [];
    setComments(stored);
  }, [page]);

  useEffect(() => {
    if (!user) return;
    const blockUntil = localStorage.getItem(getBlockKey(page, user.id));
    if (blockUntil) {
      const remaining = parseInt(blockUntil) - Date.now();
      if (remaining > 0) {
        setIsBlocked(true);
        const mins = Math.ceil(remaining / 60000);
        setBlockTimeLeft(`${mins} min`);
        const timer = setTimeout(() => {
          setIsBlocked(false);
          setBlockTimeLeft("");
          localStorage.removeItem(getBlockKey(page, user.id));
        }, remaining);
        return () => clearTimeout(timer);
      } else {
        localStorage.removeItem(getBlockKey(page, user.id));
      }
    }

    const spamData = JSON.parse(localStorage.getItem(getSpamKey(page, user.id)));
    if (spamData) {
      const hourAgo = Date.now() - 3600000;
      const recent = spamData.filter((t) => t > hourAgo);
      localStorage.setItem(getSpamKey(page, user.id), JSON.stringify(recent));
    }
  }, [user, page]);

  const avgRating = comments.length > 0
    ? (comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length)
    : 0;

  const existingComment = user ? comments.find((c) => c.userId === user.id) : null;

  const handlePost = () => {
    if (!user) {
      setMessage({ text: "Debes iniciar sesión para comentar.", type: "error" });
      return;
    }
    if (isBlocked) {
      setMessage({ text: `Estás bloqueado. Intenta de nuevo en ${blockTimeLeft}.`, type: "error" });
      return;
    }
    if (!newComment.trim()) {
      setMessage({ text: "Escribe un comentario antes de publicar.", type: "error" });
      return;
    }
    if (newComment.trim().length < 3) {
      setMessage({ text: "El comentario es muy corto.", type: "error" });
      return;
    }
    if (newComment.length > 300) {
      setMessage({ text: "El comentario no puede superar los 300 caracteres.", type: "error" });
      return;
    }
    if (newRating === 0) {
      setMessage({ text: "Selecciona una calificación con las estrellas.", type: "error" });
      return;
    }

    if (containsBadWords(newComment)) {
      if (existingComment) {
        const updated = comments.filter((c) => c.userId !== user.id);
        setComments(updated);
        localStorage.setItem(getStorageKey(page), JSON.stringify(updated));
      }
      const blockUntil = Date.now() + 3600000;
      localStorage.setItem(getBlockKey(page, user.id), blockUntil.toString());
      setIsBlocked(true);
      setBlockTimeLeft("60 min");
      setMessage({ text: "Comentario con contenido ofensivo. Bloqueado por 1 hora.", type: "error" });
      return;
    }

    const comment = {
      id: existingComment ? existingComment.id : Date.now(),
      userId: user.id,
      userName: user.name,
      text: newComment.trim(),
      rating: newRating,
      date: new Date().toLocaleString("es-MX")
    };

    let updated;
    if (existingComment) {
      updated = comments.map((c) => c.userId === user.id ? comment : c);
    } else {
      updated = [comment, ...comments];
    }

    setComments(updated);
    localStorage.setItem(getStorageKey(page), JSON.stringify(updated));
    setNewComment("");
    setNewRating(0);
    setMessage({ text: existingComment ? "Comentario actualizado." : "Comentario publicado.", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  return (
    <div style={{ backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "16px", padding: "30px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "24px", color: "black", margin: 0 }}>Comentarios</h2>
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
              <StarRating rating={newRating} onRate={setNewRating} disabled={isBlocked} size={22} />
            </div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={existingComment ? "Actualiza tu comentario..." : "Comparte tu experiencia... (máximo 300 caracteres)"}
              maxLength={300}
              disabled={isBlocked}
              style={{
                width: "100%", minHeight: "90px", padding: "14px", borderRadius: "12px",
                border: "1px solid #ddd", fontSize: "15px", fontFamily: "Arial",
                resize: "vertical", boxSizing: "border-box",
                backgroundColor: isBlocked ? "#f0f0f0" : "white",
                opacity: isBlocked ? 0.6 : 1
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
              <span style={{ color: "#999", fontSize: "13px" }}>{newComment.length}/300</span>
              <button
                onClick={handlePost}
                disabled={isBlocked}
                style={{
                  padding: "12px 28px", backgroundColor: isBlocked ? "#ccc" : "black",
                  color: "white", border: "none", borderRadius: "10px",
                  fontWeight: "bold", cursor: isBlocked ? "not-allowed" : "pointer", fontSize: "15px"
                }}
              >
                {existingComment ? "Actualizar" : "Publicar"}
              </button>
            </div>
          </>
        ) : (
          <p style={{ color: "#999", fontSize: "15px", textAlign: "center", padding: "20px" }}>
            Inicia sesión para dejar un comentario.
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
          Sé el primero en comentar.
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
                    }}>
                      👤
                    </div>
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
