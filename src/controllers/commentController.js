const { Comment, User, Post } = require("../db/models");

const obtenerComentarios = async (req, res) => {
  try {
    const comentarios = await Comment.find().populate("user", "nickName");
    res.status(200).json(comentarios);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los comentarios" });
  }
};

const obtenerComentario = async (req, res) => {
  res.status(200).json(req.comentario);
};

const crearComentario = async (req, res) => {
  try {
    const { descripcion, userId, postId, fecha } = req.body;

    const usuarioExiste = await User.exists({ _id: userId });
    if (!usuarioExiste) {
      return res.status(404).json({ message: "El usuario especificado no existe" });
    }

    const postExiste = await Post.exists({ _id: postId });
    if (!postExiste) {
      return res.status(404).json({ message: "La publicación especificada no existe" });
    }

    const comentario = await Comment.create({
      descripcion,
      userId,
      postId,
      fecha: fecha ?? new Date(),
    });

    res.status(201).json({
      message: "Comentario creado con éxito",
      comentario,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al crear el comentario" });
  }
};

const actualizarComentario = async (req, res) => {
  try {
    const comentario = req.comentario;

    comentario.descripcion = req.body.descripcion;
    await comentario.save();

    res.status(200).json({
      message: "Comentario actualizado con éxito",
      comentario,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el comentario" });
  }
};

const eliminarComentario = async (req, res) => {
  try {
    await req.comentario.deleteOne();
    res.status(200).json({ message: "Comentario eliminado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el comentario" });
  }
};

module.exports = {
  obtenerComentarios,
  obtenerComentario,
  crearComentario,
  actualizarComentario,
  eliminarComentario,
};
