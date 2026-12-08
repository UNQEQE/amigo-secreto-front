import { useState } from "react";

const MINIMO = 3;

export default function Participantes({ participantes, ocupado, onAgregar, onEliminar, onSortear }) {
  const [nombre, setNombre] = useState("");

  const enviar = (e) => {
    e.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) return;
    onAgregar(limpio);
    setNombre("");
  };

  const faltan = MINIMO - participantes.length;

  return (
    <section className="panel" aria-labelledby="titulo-participantes">
      <h2 id="titulo-participantes">¿Quiénes juegan?</h2>

      <form className="agregar" onSubmit={enviar}>
        <label htmlFor="nombre" className="visualmente-oculto">Nombre del participante</label>
        <input
          id="nombre"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Escribe un nombre"
          maxLength={40}
          autoComplete="off"
          disabled={ocupado}
        />
        <button type="submit" className="boton boton--dorado" disabled={ocupado || !nombre.trim()}>
          Agregar
        </button>
      </form>

      {participantes.length === 0 ? (
        <p className="vacio">Todavía no hay nadie. Agrega al primer participante.</p>
      ) : (
        <ul className="lista">
          {participantes.map((p) => (
            <li key={p.id} className="etiqueta-regalo">
              <span>{p.nombre}</span>
              <button
                className="quitar"
                onClick={() => onEliminar(p.id)}
                disabled={ocupado}
                aria-label={`Quitar a ${p.nombre}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="acciones">
        <button className="boton boton--rojo boton--grande" onClick={onSortear} disabled={ocupado || faltan > 0}>
          {ocupado ? "Sorteando…" : "Realizar sorteo"}
        </button>
        {faltan > 0 && (
          <p className="ayuda">
            {faltan === 1 ? "Falta 1 persona" : `Faltan ${faltan} personas`} para poder sortear (mínimo {MINIMO}).
          </p>
        )}
      </div>
    </section>
  );
}
