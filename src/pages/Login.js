import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase";

export default function Login() {
  const [tab, setTab] = useState("login");
  const [user, setUser] = useState(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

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
          email: user.email,
          name: userData?.nombre || user.email,
          role: userData?.rol || "user"
        });
      }
    };
    checkSession();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });

    if (error) {
      setLoginError("Correo o contraseña incorrectos");
      return;
    }

    if (!data.user) {
      setLoginError("Error al iniciar sesión");
      return;
    }

    const { data: userData } = await supabase
      .from("usuarios")
      .select("rol, nombre")
      .eq("id", data.user.id)
      .single();

    setUser({
      email: data.user.email,
      name: userData?.nombre || data.user.email,
      role: userData?.rol || "user"
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (!regName || !regEmail || !regPassword || !regConfirm) {
      setRegError("Todos los campos son obligatorios");
      return;
    }
    if (regPassword.length < 6) {
      setRegError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError("Las contraseñas no coinciden");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: regEmail,
      password: regPassword,
    });

    if (error) {
      console.error(error);
      return;
    }

    const { count } = await supabase
      .from("usuarios")
      .select("*", { count: "exact", head: true });

    const rol = count === 0 ? "owner" : "user";

    const { error: insertError } = await supabase
      .from("usuarios")
      .insert([
        {
          id: data.user.id,
          nombre: regName,
          email: regEmail,
          rol: rol,
        },
      ]);

    if (insertError) {
      console.error(insertError);
    }

    setRegSuccess("Cuenta creada correctamente. Revisa tu correo para confirmar tu cuenta.");
    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setRegConfirm("");
    setTimeout(() => setTab("login"), 2000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    backgroundColor: "white",
    color: "black",
    fontSize: "15px",
    boxSizing: "border-box"
  };

  const btnPrimary = {
    width: "100%",
    padding: "16px",
    backgroundColor: "black",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "16px"
  };

  const btnSecondary = {
    width: "100%",
    padding: "16px",
    backgroundColor: "white",
    color: "black",
    border: "1px solid #ddd",
    borderRadius: "12px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "16px"
  };

  if (user) {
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

        <div style={{
          display: "flex", justifyContent: "center", alignItems: "center",
          minHeight: "75vh", padding: "40px"
        }}>
          <div style={{
            backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "20px",
            padding: "50px", width: "100%", maxWidth: "450px", textAlign: "center"
          }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "50%",
              backgroundColor: "#e0e0e0", display: "flex", alignItems: "center",
              justifyContent: "center", margin: "0 auto 25px", fontSize: "36px"
            }}>
              👤
            </div>
            <h2 style={{ marginBottom: "8px", color: "black" }}>Hola, {user.name}</h2>
            <p style={{ color: "#666", marginBottom: "10px", fontSize: "14px" }}>{user.email}</p>
            {user.role === "owner" && (
              <span style={{
                backgroundColor: "white", border: "1px solid #8e44ad", borderRadius: "8px",
                padding: "5px 14px", fontSize: "13px", color: "#8e44ad", display: "inline-block", marginBottom: "25px", fontWeight: "bold"
              }}>
                Owner
              </span>
            )}
            {user.role === "admin" && (
              <span style={{
                backgroundColor: "white", border: "1px solid #2980b9", borderRadius: "8px",
                padding: "5px 14px", fontSize: "13px", color: "#2980b9", display: "inline-block", marginBottom: "25px", fontWeight: "bold"
              }}>
                Administrador
              </span>
            )}
            {user.role === "user" && (
              <span style={{
                backgroundColor: "white", border: "1px solid #ddd", borderRadius: "8px",
                padding: "5px 14px", fontSize: "13px", color: "#555", display: "inline-block", marginBottom: "25px"
              }}>
                Usuario
              </span>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" }}>
              <Link to="/" style={{ textDecoration: "none" }}>
                <button style={btnPrimary}>Volver al Inicio</button>
              </Link>
              <button onClick={handleLogout} style={btnSecondary}>Cerrar Sesión</button>
            </div>
          </div>
        </div>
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
        </div>
        <div></div>
      </nav>

      <div style={{
        display: "flex", justifyContent: "center", alignItems: "center",
        minHeight: "80vh", padding: "40px"
      }}>
        <div style={{
          backgroundColor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "20px",
          padding: "50px", width: "100%", maxWidth: "450px"
        }}>

          <div style={{ display: "flex", marginBottom: "35px", backgroundColor: "#e0e0e0", borderRadius: "12px", padding: "4px" }}>
            <button
              onClick={() => { setTab("login"); setLoginError(""); }}
              style={{
                flex: 1, padding: "12px", borderRadius: "10px", border: "none", fontWeight: "bold",
                cursor: "pointer", fontSize: "15px",
                backgroundColor: tab === "login" ? "white" : "transparent",
                color: tab === "login" ? "black" : "#888",
                boxShadow: tab === "login" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
              }}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => { setTab("register"); setRegError(""); setRegSuccess(""); }}
              style={{
                flex: 1, padding: "12px", borderRadius: "10px", border: "none", fontWeight: "bold",
                cursor: "pointer", fontSize: "15px",
                backgroundColor: tab === "register" ? "white" : "transparent",
                color: tab === "register" ? "black" : "#888",
                boxShadow: tab === "register" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
              }}
            >
              Crear Cuenta
            </button>
          </div>

          {tab === "login" && (
            <form onSubmit={handleLogin}>
              <h2 style={{ textAlign: "center", marginBottom: "25px", fontSize: "28px", color: "black" }}>Bienvenido</h2>

              <input
                type="email" placeholder="Correo electrónico"
                value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                required style={{ ...inputStyle, marginBottom: "14px" }}
              />
              <input
                type="password" placeholder="Contraseña"
                value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                required style={{ ...inputStyle, marginBottom: "20px" }}
              />

              {loginError && (
                <p style={{ color: "#e74c3c", fontSize: "14px", marginBottom: "15px", textAlign: "center" }}>
                  {loginError}
                </p>
              )}

              <button type="submit" style={{ ...btnPrimary, marginBottom: "18px" }}>Entrar</button>

              <p style={{ textAlign: "center", color: "#888", fontSize: "14px" }}>
                ¿No tienes cuenta?{" "}
                <span onClick={() => { setTab("register"); setLoginError(""); }}
                  style={{ color: "black", cursor: "pointer", fontWeight: "bold", textDecoration: "underline" }}>
                  Regístrate aquí
                </span>
              </p>
            </form>
          )}

          {tab === "register" && (
            <form onSubmit={handleRegister}>
              <h2 style={{ textAlign: "center", marginBottom: "15px", fontSize: "28px", color: "black" }}>Crear Cuenta</h2>
              <p style={{ textAlign: "center", color: "#888", fontSize: "13px", marginBottom: "25px", lineHeight: "1.6" }}>No es necesario una cuenta para poder ver nuestros maravillosos productos, pero nos gustaría saber tu opinión.</p>

              <input
                type="text" placeholder="Nombre de usuario"
                value={regName} onChange={(e) => setRegName(e.target.value)}
                maxLength={30}
                required style={{ ...inputStyle, marginBottom: "14px" }}
              />
              <input
                type="email" placeholder="Correo electrónico"
                value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                maxLength={40}
                required style={{ ...inputStyle, marginBottom: "14px" }}
              />
              <input
                type="password" placeholder="Contraseña (mínimo 6 caracteres)"
                value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
                maxLength={19}
                required style={{ ...inputStyle, marginBottom: "14px" }}
              />
              <input
                type="password" placeholder="Confirmar contraseña"
                value={regConfirm} onChange={(e) => setRegConfirm(e.target.value)}
                maxLength={19}
                required style={{ ...inputStyle, marginBottom: "20px" }}
              />

              {regError && (
                <p style={{ color: "#e74c3c", fontSize: "14px", marginBottom: "15px", textAlign: "center" }}>
                  {regError}
                </p>
              )}
              {regSuccess && (
                <p style={{ color: "#2ecc71", fontSize: "14px", marginBottom: "15px", textAlign: "center" }}>
                  {regSuccess}
                </p>
              )}

              <button type="submit" style={{ ...btnPrimary, marginBottom: "18px" }}>Crear Cuenta</button>

              <p style={{ textAlign: "center", color: "#888", fontSize: "14px" }}>
                ¿Ya tienes cuenta?{" "}
                <span onClick={() => { setTab("login"); setRegError(""); setRegSuccess(""); }}
                  style={{ color: "black", cursor: "pointer", fontWeight: "bold", textDecoration: "underline" }}>
                  Inicia sesión
                </span>
              </p>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
