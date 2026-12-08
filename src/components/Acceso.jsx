import { useState } from "react";
import api from "../api";

export default function Acceso({ onAcceso }) {
  const [modo, setModo] = useState("entrar"); // "entrar" | "registro"
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const registro = modo === "registro";

  const cambiarModo = (nuevo) => {
    setModo(nuevo);
    setError("");
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      const accion = registro ? api.registrar : api.entrar;
      onAcceso(await accion(nombre.trim(), password));
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="panel" aria-labelledby="titulo-acceso">
      <h2 id="titulo-acceso" className="visualmente-oculto">Acceso</h2>

      <div className="pestanas" role="tablist" aria-label="Elige una opción">
        <button
          type="button" role="tab" className="pestana"
          aria-selected={!registro} onClick={() => cambiarModo("entrar")}
        >
          Iniciar sesión
        </button>
        <button
          type="button" role="tab" className="pestana"
          aria-selected={registro} onClick={() => cambiarModo("registro")}
        >
          Crear cuenta
        </button>
      </div>

      {registro && (
        <p className="ayuda ayuda--arriba">
          Escribe tu nombre tal como el administrador te agregó a la lista y elige una contraseña
          (mínimo 4 caracteres).
        </p>
      )}

      {error && (
        <div className="aviso aviso--error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre" type="text" value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="username" maxLength={40} required disabled={enviando}
          />
        </div>

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <div className="campo__clave">
            <input
              id="password" type={verClave ? "text" : "password"} value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={registro ? "new-password" : "current-password"}
              required disabled={enviando}
            />
            <button type="button" className="campo__mostrar" onClick={() => setVerClave((v) => !v)}>
              {verClave ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        <button
          type="submit" className="boton boton--rojo boton--grande boton--ancho"
          disabled={enviando || !nombre.trim() || !password}
        >
          {enviando ? "Un momento…" : registro ? "Crear mi cuenta" : "Entrar"}
        </button>
      </form>
    </section>
  );
}
