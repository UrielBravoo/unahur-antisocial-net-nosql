// Configuración usada por Sequelize (modelos y sequelize-cli).
// Todos los valores salen de variables de entorno (ver src/config y .env.example).
const { env, db } = require("../../config");

module.exports = {
  [env]: db,
};
