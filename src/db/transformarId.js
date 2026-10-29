// Mantiene el contrato del TP1: la API expone `userId`, `postId`, etc. en lugar de `_id`,
// y oculta `__v` y los campos internos que se indiquen en `ocultar`.
const opcionesJSON = (nombreId, ocultar = []) => ({
  virtuals: true,
  transform: (doc, { _id, __v, ...resto }) => {
    ocultar.forEach((campo) => delete resto[campo]);
    return { [nombreId]: _id, ...resto };
  },
});

module.exports = { opcionesJSON };
