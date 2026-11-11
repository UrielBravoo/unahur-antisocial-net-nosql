// Middleware genérico: valida req.body contra el schema de Joi recibido.
// Si es válido, reemplaza req.body por el valor normalizado por Joi (trim, lowercase, etc.)
// Rechaza con 400 los pedidos sin body (express.json deja req.body en undefined
// cuando no hay body o el Content-Type no es JSON) antes de llegar a los controladores.
const validarSchema = (schema) => (req, res, next) => {
  const body = req.body;
  if (body === undefined || body === null || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
    return res.status(400).json({
      message: "Datos inválidos",
      error: "El pedido debe incluir un body JSON (Content-Type: application/json)",
    });
  }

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
