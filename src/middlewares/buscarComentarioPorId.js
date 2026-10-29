const { Comment } = require("../db/models");

const buscarComentarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comentario = await Comment.findById(id).populate("user", "nickName");

    if (!comentario) {
      return res.status(404).json({ message: "Comentario no encontrado" });
    }

    req.comentario = comentario;
    next();
  } catch (error) {
    res.status(500).json({ message: "Error al buscar el comentario" });
  }
};

module.exports = buscarComentarioPorId;
