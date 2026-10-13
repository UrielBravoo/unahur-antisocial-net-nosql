// Carga las variables definidas en el archivo .env (si existe) en process.env
require("dotenv").config({ quiet: true });

const env = process.env.NODE_ENV || "development";

const config = {
  env,
  port: parseInt(process.env.PORT, 10) || 3000,
  // Cantidad de meses a partir de la cual un comentario deja de mostrarse
  commentMaxMonths: parseInt(process.env.COMMENT_MAX_MONTHS, 10) || 6,

  // Configuración de la base de datos. Para cambiar de motor alcanza con
  // modificar DB_DIALECT (sqlite, mysql, mariadb, postgres, mssql) y las
  // demás variables, e instalar el driver correspondiente.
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
