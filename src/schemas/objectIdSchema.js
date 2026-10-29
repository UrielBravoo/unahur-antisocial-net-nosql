const Joi = require("joi");

// Id de MongoDB (ObjectId): 24 caracteres hexadecimales
const objectId = (campo) =>
  Joi.string()
    .trim()
    .hex()
    .length(24)
    .messages({
      "string.base": `El ${campo} debe ser un texto`,
      "string.empty": `El ${campo} no puede estar vacío`,
      "string.hex": `El ${campo} no es un id válido`,
      "string.length": `El ${campo} no es un id válido`,
      "any.required": `El ${campo} es obligatorio`,
    });

module.exports = { objectId };
