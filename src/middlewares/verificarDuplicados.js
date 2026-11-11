const { User, Tag } = require("../db/models");

const SIN_MAYUSCULAS = { locale: "es", strength: 2 };
const excluirPropio = (req) => (req.params.id ? { _id: { $ne: req.params.id } } : {});

const verificarUsuarioDuplicado = async (req, res, next) => {
  try {
    const { nickName, email } = req.body;
    const otro = excluirPropio(req);

    if (email && (await User.exists({ email, ...otro }))) {
      return res.status(409).json({ message: "El email ya esta registrado" });
    }
    if (nickName && (await User.exists({ nickName, ...otro }).collation(SIN_MAYUSCULAS))) {
      return res.status(409).json({ message: "El nickName ya esta en uso" });
    }
    next();
  } catch (error) {
    next(error);
  }
};

const verificarTagDuplicado = async (req, res, next) => {
  try {
    const { descripcion } = req.body;
    if (await Tag.exists({ descripcion, ...excluirPropio(req) })) {
      const mensaje = req.params.id ? "Ya existe otro tag con esa descripción" : "El tag ya existe";
      return res.status(409).json({ message: mensaje });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { verificarUsuarioDuplicado, verificarTagDuplicado };