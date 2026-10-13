// Funciones auxiliares para las imágenes que se suben al servidor.
// Las imágenes subidas se guardan en la carpeta UPLOADS_DIR y en la base se
// registra su ruta pública: /uploads/<nombre-del-archivo>
const fs = require("fs");
const path = require("path");
const { uploads } = require("../config");

const CARPETA_UPLOADS = uploads.dir;
const PREFIJO_URL = "/uploads/";

// Primeros bytes ("firma") de cada formato de imagen. El tipo que declara el cliente
// (Content-Type) se puede falsificar, el contenido real del archivo no.
const FIRMAS = {
  "image/jpeg": (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) =>
    b.length >= 8 &&
    b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/gif": (b) =>
    b.length >= 6 && ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString("latin1")),
  "image/webp": (b) =>
    b.length >= 12 &&
    b.subarray(0, 4).toString("latin1") === "RIFF" &&
    b.subarray(8, 12).toString("latin1") === "WEBP",
};

// true si el contenido del archivo coincide con el tipo de imagen que declaró el cliente
const esImagenValida = async (ruta, mimetype) => {
  const verificar = FIRMAS[mimetype];
  if (!verificar) return false;

  const archivo = await fs.promises.open(ruta, "r");
  try {
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await archivo.read(buffer, 0, 12, 0);
    return verificar(buffer.subarray(0, bytesRead));
  } finally {
    await archivo.close();
  }
};

// Ruta pública con la que se registra un archivo subido: /uploads/<nombre>
const urlDeArchivo = (nombreArchivo) => `${PREFIJO_URL}${nombreArchivo}`;

// Ruta en disco de una imagen subida a partir de su url. Devuelve null si la url
// no corresponde a un archivo subido (por ejemplo una URL externa).
const rutaDeUrl = (url) => {
  if (typeof url !== "string" || !url.startsWith(PREFIJO_URL)) return null;
  // basename evita salirse de la carpeta con cosas como ../
  return path.join(CARPETA_UPLOADS, path.basename(url));
};

// Borra un archivo del disco. Si ya no existe no es un error.
const borrarArchivo = async (ruta) => {
  try {
    await fs.promises.unlink(ruta);
  } catch (error) {
    if (error.code !== "ENOENT") console.error("No se pudo borrar el archivo:", ruta, error);
  }
};

// Borra del disco los archivos de las urls que corresponden a imágenes subidas
const borrarArchivosSubidos = async (urls) => {
  const rutas = urls.map(rutaDeUrl).filter(Boolean);
  await Promise.all(rutas.map(borrarArchivo));
};

module.exports = {
  CARPETA_UPLOADS,
  esImagenValida,
  urlDeArchivo,
  rutaDeUrl,
  borrarArchivo,
  borrarArchivosSubidos,
};
