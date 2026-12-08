import { useState } from "react";
import api from "../api";

// Pasos: elegir nombre -> confirmar -> ver amigo secreto (etiqueta que se voltea).
export default function Revelar({ participantes, ocupado, onReiniciar, onError }) {
  const [elegido, setElegido] = useState(null);
  const [amigo, setAmigo] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);

  const descubrir = async () => {
    setBuscando(true);
    try {
      const resultado = await api.obtenerAmigo(elegido.id);
      setAmigo(resultado);
    } catch (e) {
      onError(e.message);
      setElegido(null);
    } finally {
      setBuscando(false);
    }
  };

  const volver = () => {
    setElegido(null);
    setAmigo(null);
  };

  // Paso 3: etiqueta con el resultado
  if (elegido && amigo) {
    return (
      <section className="panel panel--centro" aria-live="polite">
        <p className="revelar__intro">{elegido.nombre}, tu amigo secreto es…</p>
        <div className="etiqueta-grande">
          <span className="etiqueta-grande__hilo" aria-hidden="true" />
          <p className="etiqueta-grande__para">Para</p>
          <p className="etiqueta-grande__nombre">{amigo.nombre}</p>
        </div>
        <p className="ayuda">Guárdalo en secreto. Cuando termines, oculta la pantalla para la siguiente persona.</p>
        <button className="boton boton--dorado" onClick={volver}>
          Ocultar y volver
        </button>
      </section>
    );
  }

  // Paso 2: confirmar identidad
  if (elegido) {
    return (
      <section className="panel panel--centro">
        <h2>¿Eres {elegido.nombre}?</h2>
        <p className="ayuda">Solo {elegido.nombre} debería ver la siguiente pantalla.</p>
        <div className="acciones acciones--fila">
          <button className="boton boton--rojo" onClick={descubrir} disabled={buscando}>
            {buscando ? "Abriendo…" : "Sí, descubrir"}
          </button>
          <button className="boton boton--borde" onClick={volver} disabled={buscando}>
            No soy yo
          </button>
        </div>
      </section>
    );
  }

  // Paso 1: elegir nombre
  return (
    <section className="panel" aria-labelledby="titulo-revelar">
      <h2 id="titulo-revelar">Toca tu nombre</h2>
      <ul className="lista lista--botones">
        {participantes.map((p) => (
          <li key={p.id}>
            <button className="etiqueta-regalo etiqueta-regalo--boton" onClick={() => setElegido(p)}>
              {p.nombre}
            </button>
          </li>
        ))}
      </ul>

      <div className="acciones">
        {confirmandoReinicio ? (
          <div className="aviso aviso--alerta">
            <span>Se borrarán los resultados y habrá que sortear de nuevo.</span>
            <span className="acciones--fila">
              <button
                className="boton boton--rojo boton--chico"
                disabled={ocupado}
                onClick={() => {
                  setConfirmandoReinicio(false);
                  onReiniciar();
                }}
              >
                Reiniciar sorteo
              </button>
              <button className="boton boton--borde boton--chico" onClick={() => setConfirmandoReinicio(false)}>
                Cancelar
              </button>
            </span>
          </div>
        ) : (
          <button className="boton boton--borde boton--chico" onClick={() => setConfirmandoReinicio(true)}>
            Reiniciar sorteo
          </button>
        )}
      </div>
    </section>
  );
}
