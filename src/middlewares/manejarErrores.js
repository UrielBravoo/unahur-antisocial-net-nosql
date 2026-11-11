const mongoose = require("mongoose");

// Si la ruta no existe
const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ message: `No existe la ruta ${req.method} ${req.originalUrl}` });
};

// Middleware global de errores (4 parámetros). Siempre responde JSON, conserva el código HTTP
// del error y deja el detalle técnico solo en el log del servidor.
const manejarErrores = (err, req, res, next) => {
  // Si ya se empezó a responder, Express debe cerrar la conexión
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo del pedido no es un JSON válido" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "El cuerpo del pedido es demasiado grande" });
  }
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || err.keyPattern || {})[0] || "valor";
    return res.status(409).json({ message: `El ${campo} ya está en uso` });
  }
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: err.message });
  }

  // Otros errores con código HTTP propio (4xx de Express/body-parser): se conserva el código
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status < 500) {
    return res.status(status).json({ message: err.expose && err.message ? err.message : "Pedido inválido" });
  }

  console.error(err);
  res.status(status).json({ message: "Error interno del servidor" });
};

module.exports = { rutaNoEncontrada, manejarErrores };
