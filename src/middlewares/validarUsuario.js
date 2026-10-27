const { usuarioSchema } = require("../schemas/usuarioSchemas");

const validarUsuario = (req, res, next) => {
  const { error, value } = usuarioSchema.validate(req.body);

  if (error) {
    return res
      .status(400)
      .json({ message: "Datos inválidos", error: error.details[0].message });
  }

  req.body = value;
  next();
};

module.exports = validarUsuario;