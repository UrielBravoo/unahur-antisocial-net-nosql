const { Router } = require("express");
const router = Router();
const commentController = require("../controllers/commentController");
const validarId = require("../middlewares/validarId");
const buscarComentarioPorId = require("../middlewares/buscarComentarioPorId");
const validarSchema = require("../middlewares/validarSchema");
const { verificarExistencia } = require("../middlewares/verificarExistencia");
const { User, Post } = require("../db/models");
const {
  crearComentarioSchema,
  actualizarComentarioSchema,
} = require("../schemas/commentSchemas");

router.get("/", commentController.obtenerComentarios);

router.get(
  "/:id",
  validarId,
  buscarComentarioPorId,
  commentController.obtenerComentario
);

router.post(
  "/",
  validarSchema(crearComentarioSchema),
  verificarExistencia(User, { campo: "userId", mensaje: "El usuario especificado no existe" }),
  verificarExistencia(Post, { campo: "postId", mensaje: "La publicación especificada no existe" }),
  commentController.crearComentario
);

router.put(
  "/:id",
  validarId,
  buscarComentarioPorId,
  validarSchema(actualizarComentarioSchema),
  commentController.actualizarComentario
);

router.delete(
  "/:id",
  validarId,
  buscarComentarioPorId,
  commentController.eliminarComentario
);

module.exports = router;
