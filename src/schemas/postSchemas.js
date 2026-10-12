const Joi = require("joi");

const postSchema = Joi.object({
  descripcion: Joi.string().trim().required().messages({
    "string.empty": "La descripción no puede estar vacía",
    "any.required": "La descripción es obligatoria",
  }),
  userId: Joi.number().integer().positive().required().messages({
    "number.base": "El userId debe ser un número",
    "number.integer": "El userId debe ser entero",
    "number.positive": "El userId debe ser positivo",
    "any.required": "El userId es obligatorio",
  }),
});

module.exports = { postSchema };