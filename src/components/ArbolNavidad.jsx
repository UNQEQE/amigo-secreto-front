import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

// Carga automáticamente todas las fotos de caras que pongas dentro de src/assets/arbol/
const modulosChiches = import.meta.glob(
  "../assets/arbol/**/*.{jpg,jpeg,png,webp,gif,avif,jfif,JPG,JPEG,PNG,WEBP,GIF,AVIF,JFIF}",
  { eager: true, query: "?url", import: "default" }
);

const COLORES = ["rojo", "dorado", "esmeralda", "champan"];

// Si el archivo tiene un nombre legible (ej. "Tia_Maria.jpg"), lo muestra bonito;
// si parece un nombre automático de cámara/WhatsApp, lo omite.
function extraerNombre(ruta) {
  const archivo = ruta.split("/").pop() || "";
  const base = archivo.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  if (!base || base.length > 26) return "";
  if (/^(whatsapp|img|dsc|pxl|photo|foto|image|captura|screenshot|\d)/i.test(base)) {
    return "";
  }
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function esAbuelaVega(nombre) {
  return /^abue?la\s+vega$/i.test(nombre.trim());
}

const CHICHES_FOTOS = Object.entries(modulosChiches)
  .map(([ruta, src]) => ({
    id: ruta,
    src,
    nombre: extraerNombre(ruta),
  }))
  .sort((a, b) => {
    if (esAbuelaVega(a.nombre)) return -1;
    if (esAbuelaVega(b.nombre)) return 1;
    return a.id.localeCompare(b.id, "es");
  })
  .map((item, indice) => ({
    ...item,
    destacado: esAbuelaVega(item.nombre),
    color: esAbuelaVega(item.nombre) ? "dorado" : COLORES[indice % COLORES.length],
  }));

// Chiches decorativos de muestra cuando todavía no se han puesto fotos en src/assets/arbol/
const CHICHES_DECORATIVOS = Array.from({ length: 10 }, (_, i) => ({
  id: `deco-${i}`,
  src: "",
  nombre: "",
  color: COLORES[i % COLORES.length],
  simbolo: ["★", "❄", "✦", "🎁", "❄", "★", "✦", "❄", "★", "✦"][i],
}));

// Distribuye cualquier cantidad de fotos en filas triangulares crecientes hacia abajo.
function distribuirEnFilas(lista) {
  const total = lista.length;
  if (total === 0) return [];
  const numFilas = Math.ceil((Math.sqrt(8 * total + 1) - 1) / 2);
  const tamanos = Array.from({ length: numFilas }, (_, i) => i + 1);
  let exceso = (numFilas * (numFilas + 1)) / 2 - total;
  for (let i = numFilas - 1; i >= 1 && exceso > 0; i -= 1) {
    tamanos[i] -= 1;
    exceso -= 1;
  }

  const filas = [];
  let cursor = 0;
  for (const cantidad of tamanos) {
    filas.push(lista.slice(cursor, cursor + cantidad));
    cursor += cantidad;
  }
  return filas;
}

export default function ArbolNavidad() {
  const [elegido, setElegido] = useState(null);
  const tieneFotos = CHICHES_FOTOS.length > 0;
  const lista = tieneFotos ? CHICHES_FOTOS : CHICHES_DECORATIVOS;

  const { filas, maxPorFila } = useMemo(() => {
    const f = distribuirEnFilas(lista);
    const max = f.reduce((acc, fila) => Math.max(acc, fila.length), 1);
    return { filas: f, maxPorFila: max };
  }, [lista]);

  useEffect(() => {
    if (!elegido) return undefined;
    const alTecla = (e) => {
      if (e.key === "Escape") setElegido(null);
    };
    window.addEventListener("keydown", alTecla);
    return () => window.removeEventListener("keydown", alTecla);
  }, [elegido]);

  const tamanoDesktop = maxPorFila <= 3 ? 72 : maxPorFila === 4 ? 64 : maxPorFila === 5 ? 56 : 48;
  const tamanoMovil = maxPorFila <= 3 ? 60 : maxPorFila === 4 ? 54 : maxPorFila === 5 ? 46 : 40;

  return (
    <section className="panel panel--centro arbol-seccion" aria-labelledby="titulo-arbol">
      <h2 id="titulo-arbol">Nuestro Arbolito</h2>
      <p className="ayuda ayuda--arriba">
        {tieneFotos
          ? "Toca cualquier chiche para ver la foto de cerca."
          : "Pronto colgaremos las caras de toda la familia en el árbol."}
      </p>

      <div
        className="arbol"
        style={{
          "--chiche-pc": `${tamanoDesktop}px`,
          "--chiche-movil": `${tamanoMovil}px`,
        }}
      >
        {/* Estrella dorada superior */}
        <div className="arbol__estrella" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none">
            <path
              d="M32 4 L39.5 22 L59 23.8 L44 36.6 L48.5 56 L32 45.6 L15.5 56 L20 36.6 L5 23.8 L24.5 22 Z"
              fill="url(#estrella-grad)"
              stroke="#fff4cc"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="estrella-grad" x1="32" y1="4" x2="32" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff7d6" />
                <stop offset="50%" stopColor="#f5c95c" />
                <stop offset="100%" stopColor="#c9891e" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Copa del pino + guirnaldas + chiches colgantes */}
        <div className="arbol__cuerpo">
          <svg
            className="arbol__pino"
            viewBox="0 0 400 440"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pino-capa-1" x1="200" y1="0" x2="200" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#26855f" />
                <stop offset="100%" stopColor="#124c37" />
              </linearGradient>
              <linearGradient id="pino-capa-2" x1="200" y1="90" x2="200" y2="310" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1f7553" />
                <stop offset="100%" stopColor="#0e412f" />
              </linearGradient>
              <linearGradient id="pino-capa-3" x1="200" y1="210" x2="200" y2="440" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#196648" />
                <stop offset="100%" stopColor="#0a3324" />
              </linearGradient>
            </defs>

            {/* Capa inferior */}
            <path
              d="M200 185 L388 424 Q300 444 200 434 Q100 444 12 424 Z"
              fill="url(#pino-capa-3)"
              stroke="rgba(227,176,75,0.28)"
              strokeWidth="2"
            />
            {/* Capa media */}
            <path
              d="M200 92 L352 308 Q276 328 200 318 Q124 328 48 308 Z"
              fill="url(#pino-capa-2)"
              stroke="rgba(227,176,75,0.26)"
              strokeWidth="2"
            />
            {/* Capa superior */}
            <path
              d="M200 4 L306 176 Q252 194 200 186 Q148 194 94 176 Z"
              fill="url(#pino-capa-1)"
              stroke="rgba(227,176,75,0.28)"
              strokeWidth="2"
            />

            {/* Guirnaldas doradas */}
            <path
              className="arbol__guirnalda"
              d="M126 128 Q202 164 282 134"
              fill="none"
              stroke="rgba(246,213,128,0.58)"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            <path
              className="arbol__guirnalda arbol__guirnalda--2"
              d="M84 248 Q200 296 322 252"
              fill="none"
              stroke="rgba(246,213,128,0.55)"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            <path
              className="arbol__guirnalda arbol__guirnalda--3"
              d="M42 372 Q200 420 358 372"
              fill="none"
              stroke="rgba(246,213,128,0.52)"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />

            {/* Lucecitas parpadeantes en el follaje */}
            <circle className="arbol__luz arbol__luz--1" cx="164" cy="112" r="4" fill="#ffe58f" />
            <circle className="arbol__luz arbol__luz--2" cx="242" cy="126" r="4" fill="#ff6b81" />
            <circle className="arbol__luz arbol__luz--3" cx="198" cy="154" r="3.6" fill="#fff4d6" />
            <circle className="arbol__luz arbol__luz--2" cx="132" cy="216" r="4" fill="#fff4d6" />
            <circle className="arbol__luz arbol__luz--1" cx="276" cy="222" r="4" fill="#ffe58f" />
            <circle className="arbol__luz arbol__luz--3" cx="204" cy="254" r="4" fill="#ff6b81" />
            <circle className="arbol__luz arbol__luz--1" cx="148" cy="288" r="3.5" fill="#6ee7b7" />
            <circle className="arbol__luz arbol__luz--2" cx="260" cy="296" r="3.8" fill="#ffe58f" />
            <circle className="arbol__luz arbol__luz--3" cx="96" cy="336" r="4" fill="#ffe58f" />
            <circle className="arbol__luz arbol__luz--1" cx="310" cy="342" r="4" fill="#fff4d6" />
            <circle className="arbol__luz arbol__luz--2" cx="166" cy="396" r="4" fill="#ff6b81" />
            <circle className="arbol__luz arbol__luz--3" cx="250" cy="402" r="4" fill="#ffe58f" />
            <circle className="arbol__luz arbol__luz--1" cx="62" cy="404" r="3.6" fill="#6ee7b7" />
            <circle className="arbol__luz arbol__luz--2" cx="342" cy="406" r="3.6" fill="#ff6b81" />
          </svg>

          {/* Filas de chiches */}
          <div className="arbol__filas">
            {filas.map((fila, indiceFila) => (
              <div
                key={indiceFila}
                className="arbol__fila"
                style={{ "--entrada": `${(indiceFila * 0.08).toFixed(2)}s` }}
              >
                {fila.map((chiche, indiceCol) => {
                  const retraso = ((indiceFila * 3 + indiceCol) % 6) * 0.45;
                  const desplazamiento = (indiceCol % 2 === 0 ? -2 : 3);
                  if (!chiche.src) {
                    return (
                      <span
                        key={chiche.id}
                        className={`chiche chiche--${chiche.color} chiche--deco`}
                        style={{
                          "--retraso": `${retraso}s`,
                          "--desfase": `${desplazamiento}px`,
                        }}
                        aria-hidden="true"
                      >
                        <span className="chiche__tapa" />
                        <span className="chiche__esfera">
                          <span className="chiche__simbolo">{chiche.simbolo}</span>
                        </span>
                      </span>
                    );
                  }

                  return (
                    <button
                      key={chiche.id}
                      type="button"
                      className={`chiche chiche--${chiche.color} ${chiche.destacado ? "chiche--destacado" : ""}`}
                      style={{
                        "--retraso": `${retraso}s`,
                        "--desfase": `${chiche.destacado ? 0 : desplazamiento}px`,
                      }}
                      onClick={() => setElegido(chiche)}
                      title={chiche.nombre || "Ver foto"}
                      aria-label={chiche.nombre ? `Ver chiche de ${chiche.nombre}` : "Ver foto del arbolito"}
                    >
                      <span className="chiche__tapa" aria-hidden="true" />
                      <span className="chiche__esfera">
                        <img src={chiche.src} alt={chiche.nombre || "Foto familiar"} decoding="async" />
                      </span>
                      {chiche.nombre && <span className="chiche__nombre">{chiche.nombre}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Tronco y regalos en la base */}
        <div className="arbol__base" aria-hidden="true">
          <span className="arbol__regalo arbol__regalo--izq" />
          <span className="arbol__tronco" />
          <span className="arbol__regalo arbol__regalo--der" />
        </div>
      </div>

      <p className="arbol__subtitulo">Algo chico para los pocos que somos</p>

      {/* Modal al tocar un chiche para ver la cara bien grande */}
      {elegido &&
        createPortal(
          <div
            className="chiche-modal"
            role="dialog"
            aria-modal="true"
            aria-label={elegido.nombre ? `Chiche de ${elegido.nombre}` : "Foto del arbolito"}
            onClick={() => setElegido(null)}
          >
            <div className="chiche-modal__contenido" onClick={(e) => e.stopPropagation()}>
              <div className={`chiche-grande chiche--${elegido.color}`}>
                <span className="chiche__tapa" aria-hidden="true" />
                <span className="chiche__esfera">
                  <img src={elegido.src} alt={elegido.nombre || "Foto familiar"} />
                </span>
              </div>
              {elegido.nombre && <p className="chiche-modal__nombre">{elegido.nombre}</p>}
              <button
                type="button"
                className="boton boton--dorado boton--chico"
                onClick={() => setElegido(null)}
              >
                Cerrar
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
