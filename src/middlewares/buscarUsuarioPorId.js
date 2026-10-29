const { User } = require("../db/models");

const buscarUsuarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario = await User.findById(id)
      .populate("posts", "descripcion fecha")
      .populate("comments", "descripcion fecha");

    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el usuario" });
  }
};

module.exports = buscarUsuarioPorId;
