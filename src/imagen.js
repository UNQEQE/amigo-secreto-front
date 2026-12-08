// Recorta la imagen a un cuadrado centrado y la reduce (400 px, JPEG).
// Así la foto pesa ~50 KB y se puede guardar directo en la base de datos.
export function redimensionarImagen(archivo, lado = 400, calidad = 0.82) {
  return new Promise((resolve, reject) => {
    if (!archivo.type.startsWith("image/")) {
      reject(new Error("El archivo debe ser una imagen."));
      return;
    }
    const url = URL.createObjectURL(archivo);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      const lado0 = Math.min(img.width, img.height);
      const salida = Math.min(lado, lado0);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = salida;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, salida, salida);
      ctx.drawImage(
        img,
        (img.width - lado0) / 2,
        (img.height - lado0) / 2,
        lado0,
        lado0,
        0,
        0,
        salida,
        salida
      );
      resolve(canvas.toDataURL("image/jpeg", calidad));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen. Prueba con una JPG o PNG."));
    };
    img.src = url;
  });
}
