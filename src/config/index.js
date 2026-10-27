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

  db: {
    dialect: process.env.DB_DIALECT || "sqlite",
    database: process.env.DB_NAME || "red_anti_social",
    username: process.env.DB_USER || null,
    password: process.env.DB_PASSWORD || null,
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    storage: process.env.DB_STORAGE || "./src/data/red-anti-social.db",
    logging: process.env.DB_LOGGING === "true" ? console.log : false,
  },
};

module.exports = config;
