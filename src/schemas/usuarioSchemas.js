const Joi = require("joi");

const usuarioSchema = Joi.object({
  nickName: Joi.string().trim().min(3).max(30).required().messages({
    "string.empty": "El nickName no puede estar vacío",
    "string.min": "El nickName debe tener al menos 3 caracteres",
    "string.max": "El nickName no puede superar los 30 caracteres",
    "any.required": "El nickName es obligatorio",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "El email debe ser una dirección válida",
    "string.empty": "El email no puede estar vacío",
    "any.required": "El email es obligatorio",
  }),
});

module.exports = {
  usuarioSchema,
};