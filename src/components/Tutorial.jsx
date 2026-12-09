import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const CLAVE_OCULTAR = "amigo-secreto-ocultar-tutorial";

export function debeMostrarTutorial() {
  try {
    return localStorage.getItem(CLAVE_OCULTAR) !== "true";
  } catch {
    return true;
  }
}

function guardarNoMostrar() {
  try {
    localStorage.setItem(CLAVE_OCULTAR, "true");
  } catch {
    /* modo privado o almacenamiento bloqueado */
  }
}

const PASOS = [
  {
    icono: "🎄",
    titulo: "¡Bienvenidos al Amigo Secreto!",
    subtitulo: "Guía rápida para toda la familia",
    puntos: [
      "Aquí vas a descubrir en secreto a quién te toca hacerle un regalo esta Navidad.",
      "Es muy fácil, seguro y nadie más podrá ver quién te tocó.",
    ],
    nota: "Puedes avanzar paso a paso con el botón dorado de abajo.",
  },
  {
    icono: "✍️",
    titulo: "Si es tu primera vez aquí",
    subtitulo: "Crea tu cuenta en 3 pasitos",
    chip: { texto: "Crear cuenta", estilo: "dorado" },
    puntos: [
      <>Toca arriba la pestaña <strong>Crear cuenta</strong>.</>,
      <>En <strong>Nombre</strong>, escribe tu nombre tal como te anotaron en la lista de la familia.</>,
      <>En <strong>Contraseña</strong>, inventa una clave fácil de recordar (mínimo 4 letras o números) y toca el botón rojo <strong>Crear mi cuenta</strong>.</>,
    ],
    nota: "Consejo: puedes tocar «Mostrar» para revisar bien la clave que escribiste.",
  },
  {
    icono: "🔑",
    titulo: "Si ya creaste tu cuenta antes",
    subtitulo: "Cómo volver a entrar",
    chip: { texto: "Iniciar sesión", estilo: "dorado" },
    puntos: [
      <>Quédate en la pestaña <strong>Iniciar sesión</strong>.</>,
      <>Escribe el mismo <strong>Nombre</strong> y la <strong>Contraseña</strong> que elegiste antes.</>,
      <>Toca el botón rojo <strong>Entrar</strong>.</>,
    ],
    nota: "Si olvidaste tu clave o tu nombre no aparece, avísale al organizador de la familia para que te ayude.",
  },
  {
    icono: "🎁",
    titulo: "¡Descubre a tu amigo secreto!",
    subtitulo: "Guárdalo en secreto 🤫",
    chip: { texto: "Tu amigo secreto es…", estilo: "rojo" },
    puntos: [
      <>Apenas entres verás la <strong>foto y el nombre</strong> de la persona a la que le regalas.</>,
      <>Si el sorteo todavía no se hace, vuelve a entrar más tarde o toca <strong>Revisar de nuevo</strong>.</>,
      <>Abajo también puedes tocar cualquier carita en <strong>Nuestro Arbolito</strong> para verla en grande.</>,
    ],
    nota: "Si quieres volver a leer esta ayuda después, toca «¿Cómo funciona?» arriba.",
  },
];

export default function Tutorial({ abierto, onCerrar }) {
  const [paso, setPaso] = useState(0);
  const [noVolverAMostrar, setNoVolverAMostrar] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setPaso(0);
    setNoVolverAMostrar(false);
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return undefined;
    const alTecla = (e) => {
      if (e.key === "Escape") {
        if (noVolverAMostrar) guardarNoMostrar();
        onCerrar();
      }
    };
    window.addEventListener("keydown", alTecla);
    return () => window.removeEventListener("keydown", alTecla);
  }, [abierto, noVolverAMostrar, onCerrar]);

  if (!abierto) return null;

  const actual = PASOS[paso];
  const esPrimero = paso === 0;
  const esUltimo = paso === PASOS.length - 1;

  const cerrar = () => {
    if (noVolverAMostrar) guardarNoMostrar();
    onCerrar();
  };

  const omitirParaSiempre = () => {
    guardarNoMostrar();
    onCerrar();
  };

  return createPortal(
    <div
      className="tutorial-fondo"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-titulo"
      onClick={cerrar}
    >
      <div className="tutorial" onClick={(e) => e.stopPropagation()}>
        <div className="tutorial__barra">
          <span className="tutorial__contador">
            Paso {paso + 1} de {PASOS.length}
          </span>
          <button
            type="button"
            className="tutorial__cerrar"
            onClick={cerrar}
            aria-label="Cerrar guía"
          >
            ✕
          </button>
        </div>

        {/* Indicadores de paso */}
        <div className="tutorial__puntos" aria-hidden="true">
          {PASOS.map((_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              className={`tutorial__punto ${i === paso ? "tutorial__punto--activo" : ""}`}
              onClick={() => setPaso(i)}
            />
          ))}
        </div>

        {/* Contenido del paso actual */}
        <div key={paso} className="tutorial__cuerpo">
          <p className="tutorial__icono" aria-hidden="true">{actual.icono}</p>
          <h2 id="tutorial-titulo" className="tutorial__titulo">{actual.titulo}</h2>
          <p className="tutorial__sub">{actual.subtitulo}</p>

          {actual.chip && (
            <p className="tutorial__ejemplo" aria-hidden="true">
              <span className={`tutorial__chip tutorial__chip--${actual.chip.estilo}`}>
                {actual.chip.texto}
              </span>
            </p>
          )}

          <ol className="tutorial__lista">
            {actual.puntos.map((texto, idx) => (
              <li key={idx} className="tutorial__item">
                <span className="tutorial__num" aria-hidden="true">{idx + 1}</span>
                <span>{texto}</span>
              </li>
            ))}
          </ol>

          {actual.nota && <p className="tutorial__nota">{actual.nota}</p>}
        </div>

        {/* Navegación grande y fácil de tocar */}
        <div className="tutorial__nav">
          {!esPrimero && (
            <button
              type="button"
              className="boton boton--borde tutorial__btn"
              onClick={() => setPaso((p) => p - 1)}
            >
              ← Anterior
            </button>
          )}
          {!esUltimo ? (
            <button
              type="button"
              className="boton boton--dorado tutorial__btn tutorial__btn--principal"
              onClick={() => setPaso((p) => p + 1)}
            >
              Siguiente →
            </button>
          ) : (
            <button
              type="button"
              className="boton boton--rojo tutorial__btn tutorial__btn--principal"
              onClick={cerrar}
            >
              ¡Entendido, empezar! 🎁
            </button>
          )}
        </div>

        {/* Opciones de no volver a mostrar */}
        <div className="tutorial__pie">
          <label className="tutorial__casilla">
            <input
              type="checkbox"
              checked={noVolverAMostrar}
              onChange={(e) => setNoVolverAMostrar(e.target.checked)}
            />
            <span>No volver a mostrar esta guía</span>
          </label>

          {!esUltimo && (
            <button
              type="button"
              className="tutorial__omitir"
              onClick={omitirParaSiempre}
            >
              Ya sé cómo usarlo, no volver a mostrar
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
