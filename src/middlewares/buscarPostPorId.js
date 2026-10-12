const { Post, User, Post_images, Comment, Tag } = require("../db/models");

const buscarPostPorId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findByPk(id, {
      include: [
        { model: User, as: "user", attributes: ["userId", "nickName"] },
        { model: Post_images, as: "images", attributes: ["imageId", "url"] },
        { model: Comment, as: "comments" },
        { model: Tag, as: "tags", through: { attributes: [] } },
      ],
    });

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