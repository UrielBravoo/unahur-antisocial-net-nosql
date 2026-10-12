// Carga las variables definidas en el archivo .env (si existe) en process.env
require("dotenv").config({ quiet: true });

const env = process.env.NODE_ENV || "development";

const config = {
  env,
  port: parseInt(process.env.PORT, 10) || 3000,
  // Cantidad de meses a partir de la cual un comentario deja de mostrarse
  commentMaxMonths: parseInt(process.env.COMMENT_MAX_MONTHS, 10) || 6,
};

module.exports = config;
