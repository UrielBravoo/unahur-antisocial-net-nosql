const { Router } = require("express");
const router = Router();
const postController = require("../controllers/postController");
const validarId = require("../middlewares/validarId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");
const validarPost = require("../middlewares/validarPost");
const validarSchema = require("../middlewares/validarSchema");
const recibirImagenes = require("../middlewares/recibirImagenes");
const { crearPostSchema, imagenSchema } = require("../schemas/postSchemas");

router.get("/", postController.obtenerPosts);
router.get("/:id", validarId, buscarPostPorId, postController.obtenerPost);
router.post("/", validarSchema(crearPostSchema), postController.crearPost);
router.put("/:id", validarId, buscarPostPorId, validarPost, postController.actualizarPost);
router.delete("/:id", validarId, buscarPostPorId, postController.eliminarPost);

// Imágenes del post
router.post("/:id/images", validarId, buscarPostPorId, validarSchema(imagenSchema), postController.agregarImagen);
// Subir imágenes como archivo (multipart/form-data, campo "imagenes")
router.post("/:id/images/upload", validarId, buscarPostPorId, recibirImagenes, postController.subirImagenes);
router.delete("/:id/images/:imageId", validarId, buscarPostPorId, postController.eliminarImagen);

// Tags del post
router.post("/:id/tags/:tagId", validarId, buscarPostPorId, postController.asignarTag);
router.delete("/:id/tags/:tagId", validarId, buscarPostPorId, postController.quitarTag);

module.exports = router;
