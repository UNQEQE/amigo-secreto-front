import { useCallback, useEffect, useState } from "react";
import api from "../api";
import Foto from "./Foto";

export default function MiAmigo({ usuario }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setDatos(await api.miAmigo());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (cargando && !datos) return <p className="cargando">Buscando tu regalo…</p>;

  if (error) {
    return (
      <section className="panel panel--centro">
        <div className="aviso aviso--error" role="alert"><span>{error}</span></div>
        <button className="boton boton--dorado" onClick={cargar}>Reintentar</button>
      </section>
    );
  }

  if (!datos.participa) {
    return (
      <section className="panel panel--centro">
        <h2>No estás en el sorteo</h2>
        <p className="ayuda">Tu cuenta no está en la lista de participantes.</p>
      </section>
    );
  }

  if (!datos.sorteado || !datos.amigo) {
    return (
      <section className="panel panel--centro">
        <h2>Todavía no hay sorteo</h2>
        <p className="ayuda">
          Cuando el administrador haga el sorteo, aquí aparecerá tu amigo secreto.
        </p>
        <div className="acciones">
          <button className="boton boton--dorado" onClick={cargar} disabled={cargando}>
            {cargando ? "Revisando…" : "Revisar de nuevo"}
          </button>
        </div>
      </section>
    );
  }

  const { amigo } = datos;
  return (
    <section className="panel panel--centro" aria-live="polite">
      <p className="revelar__intro">{usuario.nombre}, tu amigo secreto es…</p>
      <div className="etiqueta-grande">
        <span className="etiqueta-grande__hilo" aria-hidden="true" />
        <div className="etiqueta-grande__foto">
          <Foto nombre={amigo.nombre} foto={amigo.foto} tamano="grande" />
        </div>
        <p className="etiqueta-grande__para">Le regalas a</p>
        <p className="etiqueta-grande__nombre">{amigo.nombre}</p>
      </div>
      <p className="ayuda">Guárdalo en secreto 🤫</p>
    </section>
  );
}
