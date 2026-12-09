import { useEffect, useState } from "react";
import api, { alPerderSesion, borrarToken, guardarToken, leerToken } from "./api";
import Nieve from "./components/Nieve";
import FotosFamilia from "./components/FotosFamilia";
import LucesNavidad from "./components/LucesNavidad";
import ArbolNavidad from "./components/ArbolNavidad";
import Tutorial, { debeMostrarTutorial } from "./components/Tutorial";
import Acceso from "./components/Acceso";
import MiAmigo from "./components/MiAmigo";
import PanelAdmin from "./components/PanelAdmin";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [iniciando, setIniciando] = useState(Boolean(leerToken()));
  const [errorInicio, setErrorInicio] = useState("");
  const [vista, setVista] = useState("panel"); // solo para el administrador: "panel" | "amigo"
  const [mostrarTutorial, setMostrarTutorial] = useState(() => debeMostrarTutorial());

  const recuperarSesion = () => {
    setErrorInicio("");
    setIniciando(true);
    api
      .yo()
      .then(setUsuario)
      .catch((e) => setErrorInicio(e.message))
      .finally(() => setIniciando(false));
  };

  useEffect(() => {
    // Si el token ya no sirve (401), se cierra la sesión.
    alPerderSesion(() => {
      borrarToken();
      setUsuario(null);
    });
    if (leerToken()) recuperarSesion();
  }, []);

  const alEntrar = ({ token, usuario: datos }) => {
    guardarToken(token);
    setUsuario(datos);
    setVista(datos.es_admin ? "panel" : "amigo");
  };

  const salir = () => {
    api.salir().catch(() => {}).finally(() => {
      borrarToken();
      setUsuario(null);
    });
  };

  const refrescarUsuario = () => api.yo().then(setUsuario).catch(() => {});

  const subtitulo = !usuario
    ? "Entra para descubrir a quién le regalas esta Navidad."
    : usuario.es_admin
    ? "Arma la lista de participantes y haz el sorteo."
    : "Aquí te esperan las novedades de tu regalo.";

  let contenido;
  if (iniciando) {
    contenido = <p className="cargando">Preparando el árbol…</p>;
  } else if (errorInicio) {
    contenido = (
      <section className="panel panel--centro">
        <div className="aviso aviso--error" role="alert"><span>{errorInicio}</span></div>
        <button className="boton boton--dorado" onClick={recuperarSesion}>Reintentar</button>
      </section>
    );
  } else if (!usuario) {
    contenido = <Acceso onAcceso={alEntrar} />;
  } else {
    contenido = (
      <>
        <div className="barra">
          <p className="barra__saludo">
            Hola, <strong>{usuario.nombre}</strong>
            {usuario.es_admin && <span className="insignia insignia--dorada">Administrador</span>}
          </p>
          <button className="boton boton--borde boton--chico" onClick={salir}>Cerrar sesión</button>
        </div>

        {usuario.es_admin && usuario.participante && (
          <div className="pestanas" role="tablist" aria-label="Secciones">
            <button
              type="button" role="tab" className="pestana"
              aria-selected={vista === "panel"} onClick={() => setVista("panel")}
            >
              Participantes y sorteo
            </button>
            <button
              type="button" role="tab" className="pestana"
              aria-selected={vista === "amigo"} onClick={() => setVista("amigo")}
            >
              Mi amigo secreto
            </button>
          </div>
        )}

        {usuario.es_admin && vista === "panel" ? (
          <PanelAdmin usuario={usuario} onUsuarioCambio={refrescarUsuario} />
        ) : (
          <MiAmigo usuario={usuario} />
        )}
      </>
    );
  }

  const enInicio = !usuario && !iniciando;

  return (
    <>
      <FotosFamilia />
      <Nieve />
      <LucesNavidad />
      <main className={`pagina ${enInicio ? "pagina--inicio" : ""}`}>
        <header className="cabecera">
          <div className="cabecera__emblema" aria-hidden="true">
            <svg className="cabecera__acebo" viewBox="0 0 120 44" fill="none">
              <path
                d="M58 26 C46 14, 30 12, 16 18 C22 24, 20 31, 12 34 C26 38, 44 35, 58 26 Z"
                fill="#1d6f4e"
                stroke="#e3b04b"
                strokeWidth="1.4"
              />
              <path
                d="M62 26 C74 14, 90 12, 104 18 C98 24, 100 31, 108 34 C94 38, 76 35, 62 26 Z"
                fill="#1d6f4e"
                stroke="#e3b04b"
                strokeWidth="1.4"
              />
              <path d="M54 25 C40 24, 28 24, 18 27" stroke="#62b58f" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M66 25 C80 24, 92 24, 102 27" stroke="#62b58f" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="60" cy="24" r="6" fill="#d42a48" stroke="#f7d58b" strokeWidth="1.3" />
              <circle cx="53.5" cy="29.5" r="5" fill="#b3203b" stroke="#f7d58b" strokeWidth="1.2" />
              <circle cx="66.5" cy="29.5" r="5" fill="#b3203b" stroke="#f7d58b" strokeWidth="1.2" />
              <circle cx="58.2" cy="22" r="1.6" fill="rgba(255,255,255,0.65)" />
              <circle cx="52" cy="28" r="1.2" fill="rgba(255,255,255,0.55)" />
              <circle cx="65" cy="28" r="1.2" fill="rgba(255,255,255,0.55)" />
            </svg>
            <span className="cabecera__etiqueta">✦ Navidad en familia ✦</span>
          </div>
          <h1>Amigo Secreto</h1>
          <div className="cabecera__adorno" aria-hidden="true">
            <span />
            <i>❄</i>
            <span />
          </div>
          <p className="cabecera__sub">{subtitulo}</p>
          <button
            type="button"
            className="cabecera__ayuda"
            onClick={() => setMostrarTutorial(true)}
          >
            <span aria-hidden="true">📖</span> ¿Cómo funciona?
          </button>
        </header>
        {contenido}
        {!iniciando && <ArbolNavidad />}
        <footer className="pie">
          <span aria-hidden="true">✦</span> Hecho con cariño para esta Navidad 🎄 <span aria-hidden="true">✦</span>
        </footer>
      </main>
      <Tutorial abierto={mostrarTutorial} onCerrar={() => setMostrarTutorial(false)} />
    </>
  );
}
