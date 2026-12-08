// Muestra la foto de la persona o, si no tiene, un círculo con su inicial.
export default function Foto({ nombre, foto, tamano = "chica" }) {
  if (foto) {
    return <img className={`foto foto--${tamano}`} src={foto} alt={`Foto de ${nombre}`} />;
  }
  return (
    <span className={`foto foto--${tamano} foto--inicial`} role="img" aria-label={`${nombre}, sin foto`}>
      {nombre.trim().charAt(0).toUpperCase()}
    </span>
  );
}
