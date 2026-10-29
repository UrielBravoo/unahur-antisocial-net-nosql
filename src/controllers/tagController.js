const { Tag, Post } = require("../db/models");

const obtenerTags = async (req, res) => {
  try {
    const tags = await Tag.find();
    res.status(200).json(tags);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los tags" });
  }
};

const obtenerTag = async (req, res) => {
  res.status(200).json(req.tag);
};

const obtenerPostsDeTag = async (req, res) => {
  try {
    const posts = await Post.find({ tags: req.tag._id }).populate("user", "nickName");
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las publicaciones del tag" });
  }
};

const crearTag = async (req, res) => {
  try {
    const { descripcion } = req.body;

    const existe = await Tag.exists({ descripcion });
    if (existe) {
      return res.status(409).json({ message: "El tag ya existe" });
    }

    const tag = await Tag.create({ descripcion });

    res.status(201).json({
      message: "Tag creado con éxito",
      tag,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al crear el tag" });
  }
};

const actualizarTag = async (req, res) => {
  try {
    const { descripcion } = req.body;
    const tag = req.tag;

    const existe = await Tag.exists({ descripcion, _id: { $ne: tag._id } });
    if (existe) {
      return res.status(409).json({ message: "Ya existe otro tag con esa descripción" });
    }

    tag.descripcion = descripcion;
    await tag.save();

    res.status(200).json({
      message: "Tag actualizado con éxito",
      tag,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el tag" });
  }
};

// MongoDB no tiene claves foráneas: al borrar un tag hay que sacarlo de los posts que lo usan
const eliminarTag = async (req, res) => {
  try {
    await Post.updateMany({ tags: req.tag._id }, { $pull: { tags: req.tag._id } });
    await req.tag.deleteOne();
    res.status(200).json({ message: "Tag eliminado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el tag" });
  }
};

module.exports = {
  obtenerTags,
  obtenerTag,
  obtenerPostsDeTag,
  crearTag,
  actualizarTag,
  eliminarTag,
};
