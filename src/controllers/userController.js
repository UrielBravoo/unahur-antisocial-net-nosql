const { User, Post, Comment, Follow, Post_images } = require("../db/models");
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

    if (nickName && nickName !== usuario.nickName) {
      const existeNick = await User.findOne({ where: { nickName } });
      if (existeNick) {
        return res.status(400).json({ message: "El nickName ya esta en uso" });
      }
    }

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

// ─────────────── Seguidores ───────────────

// A quiénes sigue el usuario :id
const obtenerSeguidos = async (req, res) => {
  try {
    const seguidos = await req.usuario.getFollowing({
      attributes: ["userId", "nickName"],
      joinTableAttributes: [],
    });
    res.status(200).json(seguidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener los usuarios seguidos" });
  }
};

// Quiénes siguen al usuario :id
const obtenerSeguidores = async (req, res) => {
  try {
    const seguidores = await req.usuario.getFollowers({
      attributes: ["userId", "nickName"],
      joinTableAttributes: [],
    });
    res.status(200).json(seguidores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener los seguidores" });
  }
};

// El usuario :id empieza a seguir al usuario :targetId
const seguirUsuario = async (req, res) => {
  try {
    const seguidor = req.usuario;
    const seguidoId = Number(req.params.targetId);

    if (seguidor.userId === seguidoId) {
      return res
        .status(400)
        .json({ message: "Un usuario no puede seguirse a sí mismo" });
    }

    const seguido = await User.findByPk(seguidoId);
    if (!seguido) {
      return res.status(404).json({ message: "El usuario a seguir no existe" });
    }

    const yaLoSigue = await Follow.findOne({
      where: { followerId: seguidor.userId, followedId: seguidoId },
    });
    if (yaLoSigue) {
      return res.status(409).json({
        message: `${seguidor.nickName} ya sigue a ${seguido.nickName}`,
      });
    }

    await Follow.create({ followerId: seguidor.userId, followedId: seguidoId });

    res.status(201).json({
      message: `${seguidor.nickName} ahora sigue a ${seguido.nickName}`,
    });
  } catch (error) {
    // Si dos pedidos iguales llegan a la vez, la clave primaria compuesta frena el segundo
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "El usuario ya sigue a ese usuario" });
    }
    console.error(error);
    res.status(500).json({ message: "Error al seguir al usuario" });
  }
};

// El usuario :id deja de seguir al usuario :targetId
const dejarDeSeguir = async (req, res) => {
  try {
    const eliminados = await Follow.destroy({
      where: {
        followerId: req.usuario.userId,
        followedId: Number(req.params.targetId),
      },
    });

    if (eliminados === 0) {
      return res.status(404).json({ message: "El usuario no sigue a ese usuario" });
    }

    res.status(200).json({ message: "Se dejó de seguir al usuario con éxito" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al dejar de seguir al usuario" });
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  obtenerSeguidos,
  obtenerSeguidores,
  seguirUsuario,
  dejarDeSeguir,
};