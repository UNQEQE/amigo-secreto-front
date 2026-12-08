import { useMemo } from "react";

// Copos de nieve y destellos dorados decorativos (se desactivan con "reducir movimiento").
export default function Nieve({ cantidad = 42 }) {
  const copos = useMemo(
    () =>
      Array.from({ length: cantidad }, (_, i) => {
        const dorado = i % 6 === 0;
        const tamano = dorado ? 3 + Math.random() * 3.5 : 2.5 + Math.random() * 5.5;
        return {
          id: i,
          dorado,
          izquierda: Math.random() * 100,
          tamano,
          opacidad: +(0.35 + Math.random() * 0.55).toFixed(2),
          duracion: 9 + Math.random() * 13,
          retraso: -Math.random() * 22,
          deriva: (Math.random() - 0.5) * 90,
        };
      }),
    [cantidad]
  );

  return (
    <div className="nieve" aria-hidden="true">
      {copos.map((c) => (
        <span
          key={c.id}
          className={c.dorado ? "nieve__dorado" : ""}
          style={{
            left: `${c.izquierda}%`,
            width: c.tamano,
            height: c.tamano,
            opacity: c.opacidad,
            animationDuration: `${c.duracion}s`,
            animationDelay: `${c.retraso}s`,
            "--deriva": `${c.deriva}px`,
          }}
        />
      ))}
    </div>
  );
}
