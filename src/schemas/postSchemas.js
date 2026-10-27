const Joi = require("joi");

const descripcion = Joi.string().trim().required().messages({
  "string.empty": "La descripción no puede estar vacía",
  "any.required": "La descripción es obligatoria",
});

const userId = Joi.number().integer().positive().required().messages({
  "number.base": "El userId debe ser un número",
  "number.integer": "El userId debe ser entero",
  "number.positive": "El userId debe ser positivo",
  "any.required": "El userId es obligatorio",
});

const url = Joi.string().trim().uri().messages({
  "string.base": "La URL de la imagen debe ser un texto",
  "string.empty": "La URL de la imagen no puede estar vacía",
  "string.uri": "La URL de la imagen no es válida",
  "any.required": "La URL de la imagen es obligatoria",
});

// Al editar un post solo se puede cambiar la descripción: el autor (userId) no es editable
const postSchema = Joi.object({
  descripcion,
}).messages({
  "object.unknown": "El campo {#label} no se puede modificar",
});

// Al crear un post se pueden mandar, opcionalmente, las imágenes (URLs) y los tags (ids)
const crearPostSchema = Joi.object({
  descripcion,
  userId,
  images: Joi.array().items(url).messages({
    "array.base": "images debe ser una lista de URLs",
  }),
  tags: Joi.array()
    .items(Joi.number().integer().positive())
    .unique()
    .messages({
      "array.base": "tags debe ser una lista de ids de tags",
      "array.unique": "tags no puede tener ids repetidos",
      "number.base": "Cada tag debe ser un id numérico",
      "number.integer": "Cada tag debe ser un id entero",
      "number.positive": "Cada tag debe ser un id positivo",
    }),
});

const imagenSchema = Joi.object({
  url: url.required(),
});

module.exports = { postSchema, crearPostSchema, imagenSchema };
