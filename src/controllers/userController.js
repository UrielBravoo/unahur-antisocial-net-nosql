const { User, Post, Comment, Post_images } = require("../db/models");
const { borrarArchivosSubidos } = require("../utils/archivos");

const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await User.findAll({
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

    res.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener los usuarios" });
  }
};

const obtenerUsuario = async (req, res) => {
  res.status(200).json(req.usuario);
};

const crearUsuario = async (req, res) => {
  try {
    const { nickName, email } = req.body;

    const existeEmail = await User.findOne({ where: { email } });
    if (existeEmail) {
      return res.status(400).json({ message: "El email ya esta registrado" });
    }

    const existeNick = await User.findOne({ where: { nickName } });
    if (existeNick) {
      return res.status(400).json({ message: "El nickName ya esta en uso" });
    }

    const usuario = await User.create({
      nickName,
      email,
    });

    res.status(201).json({
      message: "Usuario creado con exito",
      usuario,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear el usuario" });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const { nickName, email } = req.body;
    const usuario = req.usuario;

    await usuario.update({
      nickName: nickName ?? usuario.nickName,
      email: email ?? usuario.email,
    });

    res.status(200).json({
      message: "Usuario actualizado con exito",
      usuario,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar el usuario" });
  }
};

const eliminarUsuario = async (req, res) => {
  try {
    const usuario = req.usuario;

    // Los posts y sus imágenes se borran de la base en cascada; los archivos hay que borrarlos a mano
    const posts = await Post.findAll({
      where: { userId: usuario.userId },
      attributes: ["postId"],
    });
    const imagenes = await Post_images.findAll({
      where: { postId: posts.map((post) => post.postId) },
      attributes: ["url"],
    });

    await usuario.destroy();
    await borrarArchivosSubidos(imagenes.map((imagen) => imagen.url));

    res.status(200).json({
      message: "Usuario eliminado con exito",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar el usuario" });
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
};