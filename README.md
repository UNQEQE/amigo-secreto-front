# Amigo Secreto de Navidad (front end React)

## Cómo correrlo
    npm install
    cp .env.example .env     # Windows: copy .env.example .env
    npm run dev              # http://localhost:5173

Necesita el backend de Django corriendo en http://localhost:8000
(el proxy de Vite, en vite.config.js, envía /api hacia allá).

## Pantallas
- **Acceso**: pestañas "Iniciar sesión" y "Crear cuenta" (solo nombre y contraseña).
  Para crear cuenta, el nombre debe estar en la lista que armó el administrador.
- **Mi amigo secreto**: texto "tu amigo secreto es…" con la foto de la persona.
- **Administrador** (superusuario de Django): agrega participantes con foto, cambia fotos,
  quita gente, realiza y reinicia el sorteo. Si participa, ve también la pestaña "Mi amigo secreto".

Las fotos se recortan a cuadrado y se reducen a 400 px en el navegador antes de enviarse.
Toda la comunicación con la API está en `src/api.js`.

## Fotos de la familia en el menú de inicio
Pon tus imágenes (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.avif`, `.jfif`) dentro de `src/assets/familia/`.
Se detectan automáticamente y caen suavemente de fondo en la pantalla de inicio de sesión.
