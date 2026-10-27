// Valida que todos los parámetros de la ruta (:id, :tagId, :imageId, ...) sean enteros positivos
const validarId = (req, res, next) => {
  for (const [nombre, valor] of Object.entries(req.params)) {
    const idNumero = Number(valor);

    if (!Number.isInteger(idNumero) || idNumero <= 0) {
      return res
        .status(400)
        .json({ message: `El parámetro ${nombre} debe ser entero y positivo.` });
    }
  }

  next();
};

module.exports = validarId;
