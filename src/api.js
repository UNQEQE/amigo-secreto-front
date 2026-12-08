// ─────────────────────────────────────────────────────────────
//  Todo el contacto con el backend de Django está en este archivo.
//  La sesión usa un token que se guarda en localStorage y se envía
//  en la cabecera  Authorization: Token <token>.
// ─────────────────────────────────────────────────────────────

const BASE = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/+$/, "");
const CLAVE_TOKEN = "amigo-secreto-token";

export const leerToken = () => localStorage.getItem(CLAVE_TOKEN);
export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN);

// App.jsx registra aquí qué hacer cuando el servidor dice que la sesión ya no vale.
let alExpirarSesion = () => {};
export const alPerderSesion = (fn) => {
  alExpirarSesion = fn;
};

async function request(path, { metodo = "GET", cuerpo, conSesion = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = leerToken();
  if (conSesion && token) headers.Authorization = `Token ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: metodo,
      headers,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Revisa que el backend esté encendido.");
  }

  if (!res.ok) {
    let mensaje = "Ocurrió un error. Inténtalo de nuevo.";
    try {
      const datos = await res.json();
      mensaje = datos.detail || mensaje;
    } catch {
      /* la respuesta no era JSON */
    }
    if (res.status === 401 && conSesion && token) alExpirarSesion();
    throw new Error(mensaje);
  }
  return res.status === 204 ? null : res.json();
}

const api = {
  // Sesión
  registrar: (nombre, codigo, password) =>
    request("/auth/registro/", { metodo: "POST", cuerpo: { nombre, codigo, password }, conSesion: false }),
  entrar: (nombre, password) =>
    request("/auth/login/", { metodo: "POST", cuerpo: { nombre, password }, conSesion: false }),
  salir: () => request("/auth/logout/", { metodo: "POST" }),
  yo: () => request("/auth/yo/"),

  // Administrador
  listarParticipantes: () => request("/participantes/"),
  agregarParticipante: (datos) => request("/participantes/", { metodo: "POST", cuerpo: datos }),
  editarParticipante: (id, datos) => request(`/participantes/${id}/`, { metodo: "PATCH", cuerpo: datos }),
  eliminarParticipante: (id) => request(`/participantes/${id}/`, { metodo: "DELETE" }),
  regenerarCodigo: (id) => request(`/participantes/${id}/regenerar-codigo/`, { metodo: "POST" }),
  realizarSorteo: () => request("/sorteo/", { metodo: "POST" }),
  reiniciarSorteo: () => request("/sorteo/reiniciar/", { metodo: "POST" }),
  estadoSorteo: () => request("/sorteo/estado/"),

  // Cualquier persona con sesión
  miAmigo: () => request("/mi-amigo/"),
};

export default api;
