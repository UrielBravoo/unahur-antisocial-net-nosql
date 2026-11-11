const Joi = require("joi");
const { objectId } = require("./objectIdSchema");

const descripcion = Joi.string().trim().required().messages({
  "string.empty": "La descripción no puede estar vacía",
  "any.required": "La descripción es obligatoria",
});

const crearComentarioSchema = Joi.object({
  descripcion,
  userId: objectId("userId").required(),
  postId: objectId("postId").required(),
  // Opcional: si no se envía se usa la fecha actual. No puede ser futura.
  fecha: Joi.date().iso().max("now").messages({
    "date.base": "La fecha no es válida",
    "date.format": "La fecha debe tener formato ISO (ej: 2026-01-31)",
    "date.max": "La fecha no puede ser futura",
  }),
}).required(); // Previene 500 si no se envía body

const actualizarComentarioSchema = Joi.object({
  descripcion,
}).required();

module.exports = { crearComentarioSchema, actualizarComentarioSchema };