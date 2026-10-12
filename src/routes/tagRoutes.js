const { Router } = require("express");
const router = Router();
const tagController = require("../controllers/tagController");
const validarId = require("../middlewares/validarId");
const buscarTagPorId = require("../middlewares/buscarTagPorId");
const validarSchema = require("../middlewares/validarSchema");
const { tagSchema } = require("../schemas/tagSchemas");

router.get("/", tagController.obtenerTags);

router.get("/:id", validarId, buscarTagPorId, tagController.obtenerTag);

router.get(
  "/:id/posts",
  validarId,
  buscarTagPorId,
  tagController.obtenerPostsDeTag
);

router.post("/", validarSchema(tagSchema), tagController.crearTag);

router.put(
  "/:id",
  validarId,
  buscarTagPorId,
  validarSchema(tagSchema),
  tagController.actualizarTag
);

router.delete("/:id", validarId, buscarTagPorId, tagController.eliminarTag);

module.exports = router;
