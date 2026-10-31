const { Router } = require("express");
const router = Router();
const userController = require("../controllers/userController");
const validarId = require("../middlewares/validarId");
const buscarUsuarioPorId = require("../middlewares/buscarUsuarioPorId");
const validarSchema = require("../middlewares/validarSchema");
const { usuarioSchema, actualizarUsuarioSchema } = require("../schemas/usuarioSchemas");
const { verificarUsuarioDuplicado } = require("../middlewares/verificarDuplicados");
const { verificarExistencia } = require("../middlewares/verificarExistencia");
const { User } = require("../db/models");

router.get("/", userController.obtenerUsuarios);

router.get(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  userController.obtenerUsuario
);

router.post(
  "/",
  validarSchema(usuarioSchema),
  verificarUsuarioDuplicado,
  userController.crearUsuario
);

router.put(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  validarSchema(actualizarUsuarioSchema),
  verificarUsuarioDuplicado,
  userController.actualizarUsuario
);

router.delete(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  userController.eliminarUsuario
);

// Seguidores
router.get("/:id/following", validarId, buscarUsuarioPorId, userController.obtenerSeguidos);

router.get("/:id/followers", validarId, buscarUsuarioPorId, userController.obtenerSeguidores);

router.post(
  "/:id/following/:targetId",
  validarId,
  buscarUsuarioPorId,
  verificarExistencia(User, {
    campo: "targetId", desde: "params", mensaje: "El usuario a seguir no existe", guardarEn: "seguido",
  }),
  userController.seguirUsuario
);
router.delete(
  "/:id/following/:targetId",
  validarId,
  buscarUsuarioPorId,
  userController.dejarDeSeguir
);

module.exports = router;