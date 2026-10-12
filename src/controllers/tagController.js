const { Tag, User, Post_images } = require("../db/models");

const obtenerTags = async (req, res) => {
  try {
    const tags = await Tag.findAll();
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
    const posts = await req.tag.getPosts({
      joinTableAttributes: [],
      include: [
        { model: User, as: "user", attributes: ["userId", "nickName"] },
        { model: Post_images, as: "images", attributes: ["imageId", "url"] },
      ],
    });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las publicaciones del tag" });
  }
};

const crearTag = async (req, res) => {
  try {
    const { descripcion } = req.body;

    const existe = await Tag.findOne({ where: { descripcion } });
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

    const existe = await Tag.findOne({ where: { descripcion } });
    if (existe && existe.tagId !== tag.tagId) {
      return res.status(409).json({ message: "Ya existe otro tag con esa descripción" });
    }

    await tag.update({ descripcion });

    res.status(200).json({
      message: "Tag actualizado con éxito",
      tag,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el tag" });
  }
};

const eliminarTag = async (req, res) => {
  try {
    await req.tag.destroy();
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
