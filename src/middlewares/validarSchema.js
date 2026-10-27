// Middleware genérico: valida req.body contra el schema de Joi recibido.
// Si es válido, reemplaza req.body por el valor normalizado por Joi (trim, lowercase, etc.)
const validarSchema = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);

  if (error) {
    return res
      .status(400)
      .json({ message: "Datos inválidos", error: error.details[0].message });
  }

  req.body = value;
  next();
};

module.exports = validarSchema;
