const { Post, User, Tag, Comment } = require("../db/models");
const {
  urlDeArchivo,
  rutaDeUrl,
  borrarArchivo,
  borrarArchivosSubidos,
} = require("../utils/archivos");

const obtenerPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate("user", "nickName");
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las publicaciones" });
  }
};

const obtenerPost = async (req, res) => {

  const post = req.post.toJSON({ virtuals: true });
  // Solo se muestran los comentarios con menos de COMMENT_MAX_MONTHS meses
  post.comments = (post.comments || []).filter((comentario) => comentario.visible);
  res.status(200).json(post);
};

const crearPost = async (req, res) => {
  try {
    const { descripcion, userId, images = [], tags = [] } = req.body;

    const usuarioExiste = await User.exists({ _id: userId });
    if (!usuarioExiste) {
      return res.status(404).json({ message: "El usuario especificado no existe" });
    }

    const tagsEncontrados = await Tag.find({ _id: { $in: tags } });
    if (tagsEncontrados.length !== tags.length) {
      const encontrados = tagsEncontrados.map((tag) => tag._id.toString());
      const faltantes = tags.filter((tagId) => !encontrados.includes(tagId));
      return res
        .status(404)
        .json({ message: `Los siguientes tags no existen: ${faltantes.join(", ")}` });
    }

    const post = await Post.create({
      descripcion,
      userId,
      fecha: new Date(),
      images: images.map((url) => ({ url })),
      tags: tagsEncontrados.map((tag) => tag._id),
    });
    await post.populate("tags");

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

    post.descripcion = descripcion ?? post.descripcion;
    await post.save();

    res.status(200).json({
      message: "Publicación actualizada con éxito",
      post,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la publicación" });
  }
};

// MongoDB no borra en cascada: hay que borrar a mano los comentarios y los archivos de las imágenes
const eliminarPost = async (req, res) => {
  try {
    const urls = req.post.images.map((imagen) => imagen.url);

    await Comment.deleteMany({ postId: req.post._id });
    await req.post.deleteOne();
    await borrarArchivosSubidos(urls);
    res.status(200).json({ message: "Publicación eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la publicación" });
  }
};

const agregarImagen = async (req, res) => {
  try {
    const { url } = req.body;

    req.post.images.push({ url });
    await req.post.save();

    res.status(201).json({
      message: "Imagen agregada con éxito",
      imagen: req.post.images.at(-1),
    });
  } catch (error) {
    res.status(500).json({ message: "Error al agregar la imagen" });
  }
};

const eliminarImagen = async (req, res) => {
  try {
    const imagen = req.post.images.id(req.params.imageId);
    if (!imagen) {
      return res.status(404).json({ message: "La imagen no existe en esta publicación" });
    }

    const archivo = rutaDeUrl(imagen.url); // null si es una URL externa

    req.post.images.pull(imagen._id);
    await req.post.save();
    if (archivo) await borrarArchivo(archivo);
    res.status(200).json({ message: "Imagen eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la imagen" });
  }
};

const subirImagenes = async (req, res) => {
  try {
    req.post.images.push(...req.files.map((archivo) => ({ url: urlDeArchivo(archivo.filename) })));
    await req.post.save();

    const imagenes = req.post.images.slice(-req.files.length);

    res.status(201).json({
      message: imagenes.length === 1 ? "Imagen subida con éxito" : "Imágenes subidas con éxito",
      imagenes,
    });
  } catch (error) {
    await Promise.all(req.files.map((archivo) => borrarArchivo(archivo.path)));
    res.status(500).json({ message: "Error al subir las imágenes" });
  }
};

const asignarTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag no encontrado" });
    }

    // El filtro solo coincide si el tag todavía no estaba asignado
    const { matchedCount } = await Post.updateOne(
      { _id: req.post._id, tags: { $ne: tag._id } },
      { $addToSet: { tags: tag._id } }
    );
    if (matchedCount === 0) {
      return res.status(409).json({ message: "El tag ya está asignado a esta publicación" });
    }

    res.status(201).json({ message: "Tag asignado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al asignar el tag" });
  }
};

const quitarTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag no encontrado" });
    }

    const { matchedCount } = await Post.updateOne(
      { _id: req.post._id, tags: tag._id },
      { $pull: { tags: tag._id } }
    );
    if (matchedCount === 0) {
      return res.status(404).json({ message: "El tag no está asignado a esta publicación" });
    }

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
