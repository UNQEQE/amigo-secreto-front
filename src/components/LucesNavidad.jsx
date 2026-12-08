// Guirnalda sutil de luces navideñas cálidas en el borde superior de la pantalla.
const BOMBILLAS = [
  { color: "dorada", retraso: 0 },
  { color: "roja", retraso: 0.9 },
  { color: "crema", retraso: 1.7 },
  { color: "verde", retraso: 0.4 },
  { color: "dorada", retraso: 1.3 },
  { color: "roja", retraso: 2.1 },
  { color: "crema", retraso: 0.7 },
  { color: "dorada", retraso: 1.5 },
  { color: "verde", retraso: 0.2 },
  { color: "roja", retraso: 1.1 },
  { color: "crema", retraso: 1.9 },
  { color: "dorada", retraso: 0.6 },
  { color: "roja", retraso: 1.4 },
  { color: "verde", retraso: 2.2 },
  { color: "crema", retraso: 0.3 },
];

export default function LucesNavidad() {
  return (
    <div className="guirnalda" aria-hidden="true">
      <svg className="guirnalda__cable" viewBox="0 0 1200 32" preserveAspectRatio="none">
        <path
          d="M0,4 Q150,28 300,6 T600,6 T900,6 T1200,4"
          fill="none"
          stroke="rgba(7, 27, 20, 0.85)"
          strokeWidth="2.5"
        />
      </svg>
      <ul className="guirnalda__luces">
        {BOMBILLAS.map((b, i) => (
          <li
            key={i}
            className={`guirnalda__foco guirnalda__foco--${b.color}`}
            style={{ animationDelay: `${b.retraso}s` }}
          />
        ))}
      </ul>
    </div>
  );
}
