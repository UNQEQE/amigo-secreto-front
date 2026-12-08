import { useState } from "react";
import api from "../api";

export default function Acceso({ onAcceso }) {
  const [modo, setModo] = useState("entrar"); // "entrar" | "registro"
  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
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
      const respuesta = registro
        ? await api.registrar(nombre.trim(), codigo.trim(), password)
        : await api.entrar(nombre.trim(), password);
      onAcceso(respuesta);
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
          Escribe tu nombre, el código secreto que te entregó el administrador y elige una
          contraseña (mínimo 6 caracteres).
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

        {registro && (
          <div className="campo">
            <label htmlFor="codigo">Código de invitación</label>
            <input
              id="codigo" type="text" className="campo__codigo" value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              placeholder="Ej: A7K9-M2P4"
              autoComplete="off" maxLength={16} required disabled={enviando}
            />
          </div>
        )}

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
          disabled={enviando || !nombre.trim() || !password || (registro && !codigo.trim())}
        >
          {enviando ? "Un momento…" : registro ? "Crear mi cuenta" : "Entrar"}
        </button>
      </form>
    </section>
  );
}
