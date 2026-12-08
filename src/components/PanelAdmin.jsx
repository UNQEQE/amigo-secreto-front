import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api";
import { redimensionarImagen } from "../imagen";
import Foto from "./Foto";

const MINIMO = 3;

export default function PanelAdmin({ usuario, onUsuarioCambio }) {
  const [participantes, setParticipantes] = useState([]);
  const [sorteado, setSorteado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  const [nombre, setNombre] = useState("");
  const [foto, setFoto] = useState("");
  const [soyYo, setSoyYo] = useState(false);
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  const [copiadoId, setCopiadoId] = useState(null);
  const entradaFoto = useRef(null);

  const copiarInvitacion = async (p) => {
    const mensaje = [
      `🎄 ¡Hola ${p.nombre}! Te invito al Amigo Secreto.`,
      `Entra aquí: ${window.location.origin}`,
      `Toca "Crear cuenta", escribe tu nombre (${p.nombre}) y usa tu código secreto: ${p.codigo_invitacion}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(mensaje);
      setCopiadoId(p.id);
      setTimeout(() => setCopiadoId((actual) => (actual === p.id ? null : actual)), 2200);
    } catch {
      setError(`No se pudo copiar automáticamente. Su código es: ${p.codigo_invitacion}`);
    }
  };

  const cargar = useCallback(async () => {
    try {
      const [lista, estado] = await Promise.all([api.listarParticipantes(), api.estadoSorteo()]);
      setParticipantes(lista);
      setSorteado(estado.sorteado);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Ejecuta una acción de la API, muestra el error si falla y recarga los datos.
  const ejecutar = async (accion) => {
    setError("");
    setOcupado(true);
    try {
      await accion();
      await cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const prepararFoto = async (archivo, alTerminar) => {
    if (!archivo) return;
    try {
      alTerminar(await redimensionarImagen(archivo));
    } catch (e) {
      setError(e.message);
    }
  };

  const agregar = (e) => {
    e.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) return;
    ejecutar(async () => {
      await api.agregarParticipante({ nombre: limpio, foto, soy_yo: soyYo });
      const eraYo = soyYo;
      setNombre("");
      setFoto("");
      setSoyYo(false);
      if (entradaFoto.current) entradaFoto.current.value = "";
      if (eraYo) onUsuarioCambio();
    });
  };

  const registrados = participantes.filter((p) => p.registrado).length;
  const faltan = MINIMO - participantes.length;

  if (cargando) return <p className="cargando">Cargando participantes…</p>;

  return (
    <div className="admin">
      {error && (
        <div className="aviso aviso--error" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Cerrar aviso">✕</button>
        </div>
      )}

      <section className="panel" aria-labelledby="titulo-lista">
        <h2 id="titulo-lista">Participantes</h2>

        {sorteado ? (
          <p className="ayuda ayuda--arriba">
            El sorteo ya se realizó, así que la lista quedó bloqueada. Para agregar o quitar gente,
            reinicia el sorteo.
          </p>
        ) : (
          <form className="agregar" onSubmit={agregar}>
            <div className="campo">
              <label htmlFor="nuevo-nombre">Nombre</label>
              <input
                id="nuevo-nombre" type="text" value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={40} autoComplete="off" disabled={ocupado}
              />
            </div>

            <div className="agregar__foto">
              <Foto nombre={nombre || "?"} foto={foto} tamano="chica" />
              <label className="boton boton--borde boton--chico boton--archivo">
                {foto ? "Cambiar foto" : "Elegir foto"}
                <input
                  ref={entradaFoto} type="file" accept="image/*" className="visualmente-oculto"
                  disabled={ocupado}
                  onChange={(e) => prepararFoto(e.target.files[0], setFoto)}
                />
              </label>
              {foto && (
                <button
                  type="button" className="boton boton--borde boton--chico"
                  onClick={() => {
                    setFoto("");
                    if (entradaFoto.current) entradaFoto.current.value = "";
                  }}
                >
                  Quitar
                </button>
              )}
            </div>

            {!usuario.participante && (
              <label className="casilla">
                <input type="checkbox" checked={soyYo} onChange={(e) => setSoyYo(e.target.checked)} />
                Este participante soy yo
              </label>
            )}

            <button type="submit" className="boton boton--dorado" disabled={ocupado || !nombre.trim()}>
              Agregar a la lista
            </button>
          </form>
        )}

        {participantes.length === 0 ? (
          <p className="vacio">Todavía no hay nadie. Agrega al primer participante.</p>
        ) : (
          <ul className="filas">
            {participantes.map((p) => (
              <li key={p.id} className="fila">
                <Foto nombre={p.nombre} foto={p.foto} tamano="chica" />
                <div className="fila__texto">
                  <span className="fila__nombre">{p.nombre}</span>
                  <span className={`insignia ${p.registrado ? "insignia--verde" : ""}`}>
                    {p.registrado ? "Con cuenta" : "Sin cuenta"}
                  </span>
                  {!p.registrado && p.codigo_invitacion && (
                    <div className="fila__codigo">
                      <code>{p.codigo_invitacion}</code>
                      <button
                        type="button"
                        className="fila__codigo-btn"
                        onClick={() => copiarInvitacion(p)}
                        disabled={ocupado}
                      >
                        {copiadoId === p.id ? "¡Copiado!" : "Copiar invitación"}
                      </button>
                      <button
                        type="button"
                        className="fila__codigo-btn fila__codigo-btn--suave"
                        title="Generar un código nuevo"
                        aria-label={`Generar nuevo código para ${p.nombre}`}
                        onClick={() => ejecutar(() => api.regenerarCodigo(p.id))}
                        disabled={ocupado}
                      >
                        ↻
                      </button>
                    </div>
                  )}
                </div>
                <div className="fila__acciones">
                  <label className="boton boton--oscuro boton--chico boton--archivo">
                    Foto
                    <input
                      type="file" accept="image/*" className="visualmente-oculto" disabled={ocupado}
                      aria-label={`Cambiar la foto de ${p.nombre}`}
                      onChange={(e) => {
                        const archivo = e.target.files[0];
                        e.target.value = "";
                        prepararFoto(archivo, (dataUrl) =>
                          ejecutar(() => api.editarParticipante(p.id, { foto: dataUrl }))
                        );
                      }}
                    />
                  </label>
                  <button
                    className="quitar" disabled={ocupado || sorteado}
                    onClick={() => ejecutar(() => api.eliminarParticipante(p.id))}
                    aria-label={`Quitar a ${p.nombre}`}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {participantes.length > 0 && (
          <p className="ayuda">
            {registrados} de {participantes.length} ya crearon su cuenta.
          </p>
        )}
      </section>

      <section className="panel panel--centro" aria-labelledby="titulo-sorteo">
        <h2 id="titulo-sorteo">Sorteo</h2>

        {!sorteado ? (
          <>
            <p className="ayuda ayuda--arriba">
              El sorteo es automático y nadie se regala a sí mismo. Cada persona verá su resultado al
              iniciar sesión.
            </p>
            <div className="acciones">
              <button
                className="boton boton--rojo boton--grande"
                onClick={() => ejecutar(() => api.realizarSorteo())}
                disabled={ocupado || faltan > 0}
              >
                {ocupado ? "Sorteando…" : "Realizar sorteo"}
              </button>
              {faltan > 0 && (
                <p className="ayuda">
                  {faltan === 1 ? "Falta 1 persona" : `Faltan ${faltan} personas`} para poder sortear
                  (mínimo {MINIMO}).
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="ayuda ayuda--arriba">
              Sorteo realizado. Las personas sin cuenta pueden crearla cuando quieran y ver su
              resultado.
            </p>
            <div className="acciones">
              {confirmandoReinicio ? (
                <div className="aviso aviso--alerta">
                  <span>Se borrarán los resultados y habrá que sortear de nuevo.</span>
                  <span className="acciones--fila">
                    <button
                      className="boton boton--rojo boton--chico" disabled={ocupado}
                      onClick={() => {
                        setConfirmandoReinicio(false);
                        ejecutar(() => api.reiniciarSorteo());
                      }}
                    >
                      Reiniciar sorteo
                    </button>
                    <button className="boton boton--oscuro boton--chico" onClick={() => setConfirmandoReinicio(false)}>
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
          </>
        )}
      </section>
    </div>
  );
}
