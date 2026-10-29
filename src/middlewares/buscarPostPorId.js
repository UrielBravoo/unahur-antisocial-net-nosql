const { Post } = require("../db/models");

const buscarPostPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id)
      .populate("user", "nickName")
      .populate("tags")
      .populate("comments");

    if (!post) {
      return res.status(404).json({ message: "Publicación no encontrada" });
    }

    req.post = post;
    next();
  } catch (error) {
    res.status(500).json({ message: "Error al buscar la publicación" });
  }
};

module.exports = buscarPostPorId;
