const { sequelize, Post, User, Post_images, Tag } = require("../db/models");
const {
  urlDeArchivo,
  rutaDeUrl,
  borrarArchivo,
  borrarArchivosSubidos,
} = require("../utils/archivos");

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
    const { descripcion, userId, images = [], tags = [] } = req.body;

    const usuarioExiste = await User.findByPk(userId);
    if (!usuarioExiste) {
      return res.status(404).json({ message: "El usuario especificado no existe" });
    }

    const tagsEncontrados = await Tag.findAll({ where: { tagId: tags } });
    if (tagsEncontrados.length !== tags.length) {
      const encontrados = tagsEncontrados.map((tag) => tag.tagId);
      const faltantes = tags.filter((tagId) => !encontrados.includes(tagId));
      return res
        .status(404)
        .json({ message: `Los siguientes tags no existen: ${faltantes.join(", ")}` });
    }

    // Post, imágenes y tags se guardan en una transacción: o se crea todo o nada
    const postId = await sequelize.transaction(async (transaction) => {
      const nuevoPost = await Post.create(
        {
          descripcion,
          userId,
          fecha: new Date(),
          images: images.map((url) => ({ url })),
        },
        { include: [{ model: Post_images, as: "images" }], transaction }
      );
      await nuevoPost.setTags(tagsEncontrados, { transaction });
      return nuevoPost.postId;
    });

    const post = await Post.findByPk(postId, {
      include: [
        { model: Post_images, as: "images", attributes: ["imageId", "url"] },
        { model: Tag, as: "tags", through: { attributes: [] } },
      ],
    });

    res.status(201).json({
      message: "Publicación creada con éxito",
      post,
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
    // Las imágenes del post se borran de la base en cascada; sus archivos hay que borrarlos a mano
    const urls = (req.post.images || []).map((imagen) => imagen.url);

    await req.post.destroy();
    await borrarArchivosSubidos(urls);
    res.status(200).json({ message: "Publicación eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la publicación" });
  }
};

const agregarImagen = async (req, res) => {
  try {
    const { url } = req.body;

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

const eliminarImagen = async (req, res) => {
  try {
    const imagen = await Post_images.findOne({
      where: { imageId: req.params.imageId, postId: req.post.postId },
    });
    if (!imagen) {
      return res.status(404).json({ message: "La imagen no existe en esta publicación" });
    }

    const archivo = rutaDeUrl(imagen.url); // null si es una URL externa

    await imagen.destroy();
    if (archivo) await borrarArchivo(archivo);
    res.status(200).json({ message: "Imagen eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la imagen" });
  }
};

// Imágenes subidas como archivo. Antes pasaron por el middleware recibirImagenes.
const subirImagenes = async (req, res) => {
  try {
    // Se registran todas juntas: o se guardan todas o ninguna
    const imagenes = await sequelize.transaction(async (transaction) => {
      const creadas = [];
      for (const archivo of req.files) {
        creadas.push(
          await Post_images.create(
            { url: urlDeArchivo(archivo.filename), postId: req.post.postId },
            { transaction }
          )
        );
      }
      return creadas;
    });

    res.status(201).json({
      message: imagenes.length === 1 ? "Imagen subida con éxito" : "Imágenes subidas con éxito",
      imagenes,
    });
  } catch (error) {
    // Si no se pudo registrar en la base no se dejan archivos huérfanos en el disco
    await Promise.all(req.files.map((archivo) => borrarArchivo(archivo.path)));
    res.status(500).json({ message: "Error al subir las imágenes" });
  }
};

const asignarTag = async (req, res) => {
  try {
    const tag = await Tag.findByPk(req.params.tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag no encontrado" });
    }

    if (await req.post.hasTag(tag)) {
      return res.status(409).json({ message: "El tag ya está asignado a esta publicación" });
    }

    await req.post.addTag(tag);
    res.status(201).json({ message: "Tag asignado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al asignar el tag" });
  }
};

const quitarTag = async (req, res) => {
  try {
    const tag = await Tag.findByPk(req.params.tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag no encontrado" });
    }

    if (!(await req.post.hasTag(tag))) {
      return res.status(404).json({ message: "El tag no está asignado a esta publicación" });
    }

    await req.post.removeTag(tag);
    res.status(200).json({ message: "Tag quitado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al quitar el tag" });
  }
};

module.exports = {
  obtenerPosts,
  obtenerPost,
  crearPost,
  actualizarPost,
  eliminarPost,
  agregarImagen,
  eliminarImagen,
  subirImagenes,
  asignarTag,
  quitarTag,
};