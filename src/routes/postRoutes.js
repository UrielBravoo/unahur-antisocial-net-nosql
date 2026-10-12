const { Router } = require("express");
const router = Router();
const postController = require("../controllers/postController");
const validarId = require("../middlewares/validarId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");
const validarPost = require("../middlewares/validarPost");

router.get("/", postController.obtenerPosts);
router.get("/:id", validarId, buscarPostPorId, postController.obtenerPost);
router.post("/", validarPost, postController.crearPost);
router.put("/:id", validarId, buscarPostPorId, validarPost, postController.actualizarPost);
router.delete("/:id", validarId, buscarPostPorId, postController.eliminarPost);
router.post("/:id/images", validarId, buscarPostPorId, postController.agregarImagen);

module.exports = router;