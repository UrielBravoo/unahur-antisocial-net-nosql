const { User, Post, Comment } = require("../db/models");
const { borrarArchivosSubidos } = require("../utils/archivos");

const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await User.find()
      .populate("posts", "descripcion fecha")
      .populate("comments", "descripcion fecha");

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

    const existeEmail = await User.exists({ email });
    if (existeEmail) {
      return res.status(400).json({ message: "El email ya esta registrado" });
    }

    const existeNick = await User.exists({ nickName });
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
      const existeNick = await User.exists({ nickName });
      if (existeNick) {
        return res.status(400).json({ message: "El nickName ya esta en uso" });
      }
    }

    usuario.nickName = nickName ?? usuario.nickName;
    usuario.email = email ?? usuario.email;
    await usuario.save();

    res.status(200).json({
      message: "Usuario actualizado con exito",
      usuario,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar el usuario" });
  }
};

// MongoDB no borra en cascada: hay que borrar a mano los posts del usuario, los comentarios
// (los suyos y los que recibieron sus posts), las referencias de sus seguidores y los archivos.
// El usuario se borra al final para que, si algo falla a mitad de camino, se pueda reintentar.
const eliminarUsuario = async (req, res) => {
  try {
    const usuario = req.usuario;

    const posts = await Post.find({ userId: usuario._id }).select("images");
    const postIds = posts.map((post) => post._id);
    const urls = posts.flatMap((post) => post.images.map((imagen) => imagen.url));

    await Comment.deleteMany({ $or: [{ userId: usuario._id }, { postId: { $in: postIds } }] });
    await Post.deleteMany({ userId: usuario._id });
    await User.updateMany({ following: usuario._id }, { $pull: { following: usuario._id } });
    await usuario.deleteOne();
    await borrarArchivosSubidos(urls);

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
    const seguidos = await User.find({ _id: { $in: req.usuario.following } }).select("nickName");
    res.status(200).json(seguidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener los usuarios seguidos" });
  }
};

// Quiénes siguen al usuario :id
const obtenerSeguidores = async (req, res) => {
  try {
    const seguidores = await User.find({ following: req.usuario._id }).select("nickName");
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
    const { targetId } = req.params;

    if (seguidor._id.equals(targetId)) {
      return res
        .status(400)
        .json({ message: "Un usuario no puede seguirse a sí mismo" });
    }

    const seguido = await User.findById(targetId).select("nickName");
    if (!seguido) {
      return res.status(404).json({ message: "El usuario a seguir no existe" });
    }

    // El filtro solo coincide si todavía no lo seguía (también cubre dos pedidos simultáneos)
    const { matchedCount } = await User.updateOne(
      { _id: seguidor._id, following: { $ne: seguido._id } },
      { $addToSet: { following: seguido._id } }
    );
    if (matchedCount === 0) {
      return res.status(409).json({
        message: `${seguidor.nickName} ya sigue a ${seguido.nickName}`,
      });
    }

    res.status(201).json({
      message: `${seguidor.nickName} ahora sigue a ${seguido.nickName}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al seguir al usuario" });
  }
};

// El usuario :id deja de seguir al usuario :targetId
const dejarDeSeguir = async (req, res) => {
  try {
    const { matchedCount } = await User.updateOne(
      { _id: req.usuario._id, following: req.params.targetId },
      { $pull: { following: req.params.targetId } }
    );

    if (matchedCount === 0) {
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
