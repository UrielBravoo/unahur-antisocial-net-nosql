// Carga las variables definidas en el archivo .env (si existe) en process.env
require("dotenv").config({ quiet: true });
const path = require("path");

const env = process.env.NODE_ENV || "development";

const numeroPositivo = (valor, porDefecto) => {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : porDefecto;
};

const config = {
  env,
  port: parseInt(process.env.PORT, 10) || 3000,
  commentMaxMonths: parseInt(process.env.COMMENT_MAX_MONTHS, 10) || 6,


  uploads: {
    dir: path.resolve(__dirname, "..", "..", process.env.UPLOADS_DIR || "uploads"),
    maxFileSizeMb: numeroPositivo(process.env.UPLOAD_MAX_MB, 5),
    maxFiles: Math.max(1, Math.floor(numeroPositivo(process.env.UPLOAD_MAX_FILES, 5))),
  },

  // Cadena de conexión a MongoDB (local, Docker o Atlas)
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/unahur_antisocial",
};

module.exports = config;
