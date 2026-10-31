// verifica que exista el documento cuyo id viene en el body o en los params. si no existe responde 404, si existe lo deja en req[guardaren] para el ctrolador.
const verificarExistencia = (Modelo, { campo, desde = "body", mensaje, guardarEn }) =>
  async (req, res, next) => {
    try {
      const id = req[desde][campo];
      const doc = await Modelo.findById(id);
      if (!doc) {
        return res.status(404).json({ message: mensaje });
      }
      if (guardarEn) req[guardarEn] = doc;
      next();
    } catch (error) {
      next(error);
    }
  };

// Verifica que existan todos los tags de req.body.tags (si se mandaron)
const verificarTags = (Tag) => async (req, res, next) => {
  try {
    const tags = req.body.tags || [];
    const encontrados = await Tag.find({ _id: { $in: tags } });
    if (encontrados.length !== tags.length) {
      const ids = encontrados.map((t) => t._id.toString());
      const faltantes = tags.filter((id) => !ids.includes(id));
      return res
        .status(404)
        .json({ message: `Los siguientes tags no existen: ${faltantes.join(", ")}` });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { verificarExistencia, verificarTags };