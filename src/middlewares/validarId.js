const { esObjectId } = require("../utils/objectId");

// Valida que todos los parámetros de la ruta (:id, :tagId, :imageId, ...) sean ObjectId válidos
const validarId = (req, res, next) => {
  for (const [nombre, valor] of Object.entries(req.params)) {
    if (!esObjectId(valor)) {
      return res
        .status(400)
        .json({ message: `El parámetro ${nombre} no es un id válido.` });
    }
  }

  next();
};

module.exports = validarId;
