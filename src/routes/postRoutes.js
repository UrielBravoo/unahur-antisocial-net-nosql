const { Router } = require("express");
const router = Router();
const postController = require("../controllers/postController");
const validarId = require("../middlewares/validarId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");
const validarPost = require("../middlewares/validarPost");
const validarSchema = require("../middlewares/validarSchema");
const recibirImagenes = require("../middlewares/recibirImagenes");
const { verificarExistencia, verificarTags } = require("../middlewares/verificarExistencia");
const { User, Tag } = require("../db/models");

const existeTagDeRuta = verificarExistencia(Tag, {
  campo: "tagId", desde: "params", mensaje: "Tag no encontrado", guardarEn: "tag",
});
const { crearPostSchema, imagenSchema } = require("../schemas/postSchemas");

router.get("/", postController.obtenerPosts);
router.get("/:id", validarId, buscarPostPorId, postController.obtenerPost);
router.post(
  "/",
  validarSchema(crearPostSchema),
  verificarExistencia(User, { campo: "userId", mensaje: "El usuario especificado no existe" }),
  verificarTags(Tag),
  postController.crearPost
);
router.put("/:id", validarId, buscarPostPorId, validarPost, postController.actualizarPost);
router.delete("/:id", validarId, buscarPostPorId, postController.eliminarPost);

router.post("/:id/images", validarId, buscarPostPorId, validarSchema(imagenSchema), postController.agregarImagen);
router.post("/:id/images/upload", validarId, buscarPostPorId, recibirImagenes, postController.subirImagenes);
router.delete("/:id/images/:imageId", validarId, buscarPostPorId, postController.eliminarImagen);

router.post("/:id/tags/:tagId", validarId, buscarPostPorId, existeTagDeRuta, postController.asignarTag);
router.delete("/:id/tags/:tagId", validarId, buscarPostPorId, existeTagDeRuta, postController.quitarTag);

module.exports = router;
