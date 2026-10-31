const { Router } = require("express");
const router = Router();
const tagController = require("../controllers/tagController");
const validarId = require("../middlewares/validarId");
const buscarTagPorId = require("../middlewares/buscarTagPorId");
const validarSchema = require("../middlewares/validarSchema");
const { tagSchema } = require("../schemas/tagSchemas");
const { verificarTagDuplicado } = require("../middlewares/verificarDuplicados");

router.get("/", tagController.obtenerTags);

router.get("/:id", validarId, buscarTagPorId, tagController.obtenerTag);

router.get(
  "/:id/posts",
  validarId,
  buscarTagPorId,
  tagController.obtenerPostsDeTag
);

router.post("/", validarSchema(tagSchema), verificarTagDuplicado, tagController.crearTag);

router.put(
  "/:id",
  validarId,
  buscarTagPorId,
  validarSchema(tagSchema),
  verificarTagDuplicado,
  tagController.actualizarTag
);

router.delete("/:id", validarId, buscarTagPorId, tagController.eliminarTag);

module.exports = router;
