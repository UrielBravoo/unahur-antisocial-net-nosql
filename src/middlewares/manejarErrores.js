const mongoose = require("mongoose");

// si ruta no exste
const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ message: `No existe la ruta ${req.method} ${req.originalUrl}` });
};
const manejarErrores = (err, req, res, next) =>{
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo del rqst no es un JSON valido" });
      }
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || err.keyPattern || {})[0] || "valor";
    return res.status(409).json({ message: `El ${campo} ya está en uso` });
   }
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError){
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: "Error interno del servidor" });
};

module.exports = { rutaNoEncontrada, manejarErrores };