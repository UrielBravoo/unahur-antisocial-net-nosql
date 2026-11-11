const Joi = require("joi");
const { objectId } = require("./objectIdSchema");

const descripcion = Joi.string().trim().required().messages({
  "string.empty": "La descripción no puede estar vacía",
  "any.required": "La descripción es obligatoria",
});

const userId = objectId("userId").required();

const url = Joi.string().trim().uri().messages({
  "string.base": "La URL de la imagen debe ser un texto",
  "string.empty": "La URL de la imagen no puede estar vacía",
  "string.uri": "La URL de la imagen no es válida",
  "any.required": "La URL de la imagen es obligatoria",
});

// Al editar un post solo se puede cambiar la descripción
const postSchema = Joi.object({
  descripcion,
})
  .required()
  .messages({
    "object.unknown": "El campo {#label} no se puede modificar",
  });

// Al crear un post se pueden mandar opcionalmente imágenes y tags
const crearPostSchema = Joi.object({
  descripcion,
  userId,
  images: Joi.array().items(url).messages({
    "array.base": "images debe ser una lista de URLs",
  }),
  tags: Joi.array()
    .items(objectId("tag"))
    .unique()
    .messages({
      "array.base": "tags debe ser una lista de ids de tags",
      "array.unique": "tags no puede tener ids repetidos",
    }),
}).required();

const imagenSchema = Joi.object({
  url: url.required(),
}).required();

module.exports = { postSchema, crearPostSchema, imagenSchema };