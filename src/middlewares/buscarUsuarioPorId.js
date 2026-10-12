const { User, Post, Comment } = require("../db/models");

const buscarUsuarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario = await User.findByPk(id, {
      attributes: ["userId", "nickName", "email"],
      include: [
        {
          model: Post,
          as: "posts",
          attributes: ["postId", "descripcion", "fecha"],
        },
        {
          model: Comment,
          as: "comments",
          attributes: ["commentId", "descripcion", "fecha"],
        },
      ],
    });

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