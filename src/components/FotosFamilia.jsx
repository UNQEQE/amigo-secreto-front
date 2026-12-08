import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Carga automáticamente todas las imágenes que pongas dentro de src/assets/familia/
const modulosFotos = import.meta.glob(
  "../assets/familia/**/*.{jpg,jpeg,png,webp,gif,avif,jfif,JPG,JPEG,PNG,WEBP,GIF,AVIF,JFIF}",
  { eager: true, query: "?url", import: "default" }
);

const FOTOS_FAMILIA = Object.values(modulosFotos);

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function useEsMovil() {
  const [esMovil, setEsMovil] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 600px)").matches : false
  );

  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 600px)");
    const actualizar = (e) => setEsMovil(e.matches);
    if (consulta.addEventListener) {
      consulta.addEventListener("change", actualizar);
      return () => consulta.removeEventListener("change", actualizar);
    }
    consulta.addListener(actualizar);
    return () => consulta.removeListener(actualizar);
  }, []);

  return esMovil;
}

function TarjetaFoto({ estilo, srcInicial, siguienteFoto }) {
  const [src, setSrc] = useState(srcInicial);
  const [fallo, setFallo] = useState(false);

  const alRepetir = () => {
    if (!siguienteFoto) return;
    setFallo(false);
    setSrc(siguienteFoto());
  };

  if (fallo) return null;

  return (
    <div className="lluvia-fotos__item" style={estilo} onAnimationIteration={alRepetir}>
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        onError={() => setFallo(true)}
      />
    </div>
  );
}

// Fotos familiares cayendo suavemente en el fondo del menú de inicio.
export default function FotosFamilia({ cantidad }) {
  const esMovil = useEsMovil();
  const total = cantidad ?? (esMovil ? 7 : 10);

  const fotosOrdenadas = useMemo(() => mezclar(FOTOS_FAMILIA), [FOTOS_FAMILIA]);
  const cursorRef = useRef(total);

  useEffect(() => {
    cursorRef.current = total;
  }, [total, fotosOrdenadas]);

  const siguienteFoto = useCallback(() => {
    if (fotosOrdenadas.length === 0) return "";
    const foto = fotosOrdenadas[cursorRef.current % fotosOrdenadas.length];
    cursorRef.current += 1;
    return foto;
  }, [fotosOrdenadas]);

  const tarjetas = useMemo(() => {
    if (fotosOrdenadas.length === 0) return [];

    // Reparte las fotos en carriles horizontales simétricos (centradas con translateX(-50%)).
    const carriles = mezclar(Array.from({ length: total }, (_, i) => i));
    const margen = esMovil ? 15 : 9;
    const rango = 100 - margen * 2;
    const anchoCarril = rango / total;

    return Array.from({ length: total }, (_, i) => {
      const profundidad = Math.random(); // 0 = más lejos, 1 = más cerca
      const izquierda = margen + (carriles[i] + 0.15 + Math.random() * 0.7) * anchoCarril;

      // Más grandes y bien visibles tanto en celular como en computadora.
      const ancho = esMovil
        ? Math.round(148 + profundidad * 64) // 148 px – 212 px en celular
        : Math.round(180 + profundidad * 90); // 180 px – 270 px en computadora

      const opacidad = +(0.46 + profundidad * 0.3).toFixed(2);
      const duracion = +(25 - profundidad * 8 + (Math.random() - 0.5) * 3).toFixed(2);
      const retraso = -(((i + Math.random() * 0.65) / total) * duracion);
      const derivaMax = esMovil ? 36 : 90;
      const deriva = Math.round((Math.random() - 0.5) * derivaMax);
      const rotInicio = Math.round((Math.random() - 0.5) * 20);
      const rotFin = rotInicio + Math.round((Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 12));

      return {
        id: `${esMovil ? "m" : "d"}-${i}`,
        srcInicial: fotosOrdenadas[i % fotosOrdenadas.length],
        estilo: {
          left: `${izquierda.toFixed(2)}%`,
          "--ancho": `${ancho}px`,
          "--opacidad": opacidad,
          "--deriva": `${deriva}px`,
          "--rot-inicio": `${rotInicio}deg`,
          "--rot-fin": `${rotFin}deg`,
          animationDuration: `${duracion}s`,
          animationDelay: `${retraso.toFixed(2)}s`,
        },
      };
    });
  }, [total, esMovil, fotosOrdenadas]);

  if (tarjetas.length === 0) return null;

  const rotarFotos = fotosOrdenadas.length > total ? siguienteFoto : null;

  return (
    <div className="lluvia-fotos" aria-hidden="true">
      {tarjetas.map((t) => (
        <TarjetaFoto
          key={`${t.id}-${t.srcInicial}`}
          estilo={t.estilo}
          srcInicial={t.srcInicial}
          siguienteFoto={rotarFotos}
        />
      ))}
    </div>
  );
}
