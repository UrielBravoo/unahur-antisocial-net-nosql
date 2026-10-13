// Recibe imágenes enviadas como archivo (multipart/form-data, campo "imagenes") y las
// guarda en la carpeta de uploads. Deja los archivos guardados en req.files.
// Si algo falla responde el error y los archivos no quedan en disco.
const multer = require("multer");
const crypto = require("crypto");
const { uploads } = require("../config");
const { CARPETA_UPLOADS, esImagenValida, borrarArchivo } = require("../utils/archivos");

// Tipos permitidos y extensión con la que se guardan. La extensión sale del tipo,
// nunca del nombre que mandó el cliente.
const TIPOS_PERMITIDOS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: CARPETA_UPLOADS, // multer crea la carpeta si no existe
  filename: (req, file, cb) => {
    // Nombre único: dos archivos "foto.jpg" no se pisan
    const nombre = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    cb(null, nombre + TIPOS_PERMITIDOS[file.mimetype]);
  },
});

const fileFilter = (req, file, cb) => {
  if (!TIPOS_PERMITIDOS[file.mimetype]) {
    const error = new Error("Solo se permiten imágenes jpeg, png, gif o webp");
    error.code = "TIPO_NO_PERMITIDO";
    return cb(error);
  }
  cb(null, true);
};

const subida = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploads.maxFileSizeMb * 1024 * 1024,
    files: uploads.maxFiles,
  },
}).array("imagenes", uploads.maxFiles);

const responderError = (error, res) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .json({ message: `Cada imagen puede pesar como máximo ${uploads.maxFileSizeMb} MB` });
    }
    if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        message: `Se pueden subir hasta ${uploads.maxFiles} imágenes por vez, en el campo "imagenes"`,
      });
    }
    return res.status(400).json({ message: "Los datos del formulario no son válidos" });
  }

  if (error.code === "TIPO_NO_PERMITIDO") {
    return res.status(415).json({ message: error.message });
  }

  // Formulario multipart mal armado (sin boundary, cortado, etc.)
  if (/^(Multipart|Unexpected end of form)/.test(error.message)) {
    return res.status(400).json({ message: "El formulario multipart está mal formado" });
  }

  console.error(error);
  res.status(500).json({ message: "Error al subir las imágenes" });
};

const borrarTodos = (archivos) => Promise.all(archivos.map((archivo) => borrarArchivo(archivo.path)));

const recibirImagenes = (req, res, next) => {
  // Si multer falla, él mismo borra los archivos que ya había guardado
  subida(req, res, async (error) => {
    if (error) return responderError(error, res);

    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ message: 'Tenés que adjuntar al menos una imagen en el campo "imagenes"' });
    }

    // El tipo declarado por el cliente se puede falsificar: se verifica el contenido real
    let validas;
    try {
      const resultados = await Promise.all(
        req.files.map((archivo) => esImagenValida(archivo.path, archivo.mimetype))
      );
      validas = resultados.every(Boolean);
    } catch (errorLectura) {
      console.error(errorLectura);
      await borrarTodos(req.files);
      return res.status(500).json({ message: "Error al procesar las imágenes" });
    }

    if (!validas) {
      await borrarTodos(req.files);
      return res.status(415).json({
        message: "El contenido de uno de los archivos no coincide con una imagen válida",
      });
    }

    next();
  });
};

module.exports = recibirImagenes;
