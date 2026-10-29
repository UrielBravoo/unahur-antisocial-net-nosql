// Un ObjectId de MongoDB es un string de 24 caracteres hexadecimales.
// Se exige ese formato (y no solo mongoose.isValidObjectId) porque este último también acepta
// strings de 12 caracteres cualquiera.
const { isValidObjectId } = require("mongoose");

const FORMATO_OBJECT_ID = /^[0-9a-fA-F]{24}$/;

const esObjectId = (valor) =>
  typeof valor === "string" && FORMATO_OBJECT_ID.test(valor) && isValidObjectId(valor);

module.exports = { esObjectId };
