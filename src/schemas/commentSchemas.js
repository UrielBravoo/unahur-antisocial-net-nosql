const Joi = require("joi");

const descripcion = Joi.string().trim().required().messages({
  "string.empty": "La descripción no puede estar vacía",
  "any.required": "La descripción es obligatoria",
});

const idObligatorio = (campo) =>
  Joi.number().integer().positive().required().messages({
    "number.base": `El ${campo} debe ser un número`,
    "number.integer": `El ${campo} debe ser entero`,
    "number.positive": `El ${campo} debe ser positivo`,
    "any.required": `El ${campo} es obligatorio`,
  });

const crearComentarioSchema = Joi.object({
  descripcion,
  userId: idObligatorio("userId"),
  postId: idObligatorio("postId"),
  // Opcional: si no se envía se usa la fecha actual. No puede ser futura.
  fecha: Joi.date().iso().max("now").messages({
    "date.base": "La fecha no es válida",
    "date.format": "La fecha debe tener formato ISO (ej: 2026-01-31)",
    "date.max": "La fecha no puede ser futura",
  }),
});

const actualizarComentarioSchema = Joi.object({
  descripcion,
});

module.exports = { crearComentarioSchema, actualizarComentarioSchema };
