const { Post, User, Post_images } = require("../db/models");

const obtenerPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [
        { model: User, as: "user", attributes: ["userId", "nickName"] },
        { model: Post_images, as: "images", attributes: ["imageId", "url"] },
      ],
    });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las publicaciones" });
  }
};

const obtenerPost = async (req, res) => {
  const post = req.post.toJSON();
  // Solo se muestran los comentarios con menos de COMMENT_MAX_MONTHS meses
  post.comments = (post.comments || []).filter((comentario) => comentario.visible);
  res.status(200).json(post);
};

const crearPost = async (req, res) => {
  try {
    const { descripcion, userId } = req.body;

    const usuarioExiste = await User.findByPk(userId);
    if (!usuarioExiste) {
      return res.status(404).json({ message: "El usuario especificado no existe" });
    }

    const nuevoPost = await Post.create({
      descripcion,
      userId,
      fecha: new Date(),
    });

    res.status(201).json({
      message: "Publicación creada con éxito",
      post: nuevoPost,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al crear la publicación" });
  }
};

const actualizarPost = async (req, res) => {
  try {
    const { descripcion } = req.body;
    const post = req.post;

    await post.update({ descripcion: descripcion ?? post.descripcion });

    res.status(200).json({
      message: "Publicación actualizada con éxito",
      post,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la publicación" });
  }
};

const eliminarPost = async (req, res) => {
  try {
    await req.post.destroy();
    res.status(200).json({ message: "Publicación eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la publicación" });
  }
};

const agregarImagen = async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ message: "La URL de la imagen es obligatoria" });
    }

    const imagen = await Post_images.create({
      url,
      postId: req.post.postId,
    });

    res.status(201).json({
      message: "Imagen agregada con éxito",
      imagen,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al agregar la imagen" });
  }
};

module.exports = {
  obtenerPosts,
  obtenerPost,
  crearPost,
  actualizarPost,
  eliminarPost,
  agregarImagen,
};