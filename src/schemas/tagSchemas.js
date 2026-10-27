const Joi = require("joi");

// Los tags se guardan en minúsculas para que "JS" y "js" sean la misma etiqueta
const tagSchema = Joi.object({
  descripcion: Joi.string().trim().lowercase().max(50).required().messages({
    "string.base": "La descripción debe ser un texto",
    "string.empty": "La descripción no puede estar vacía",
    "string.max": "La descripción no puede superar los 50 caracteres",
    "any.required": "La descripción es obligatoria",
  }),
});

module.exports = { tagSchema };
