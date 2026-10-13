const { Comment, User } = require("../db/models");

const buscarComentarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comentario = await Comment.findByPk(id, {
      include: [{ model: User, as: "user", attributes: ["userId", "nickName"] }],
    });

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
