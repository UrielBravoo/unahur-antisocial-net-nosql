
const multer = require("multer");
const crypto = require("crypto");
const { uploads } = require("../config");
const { CARPETA_UPLOADS, esImagenValida, borrarArchivo } = require("../utils/archivos");

const TIPOS_PERMITIDOS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: CARPETA_UPLOADS, 
  filename: (req, file, cb) => {
n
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
