const { Router } = require("express");
const router = Router();
const userController = require("../controllers/userController");
const validarId = require("../middlewares/validarId");
const buscarUsuarioPorId = require("../middlewares/buscarUsuarioPorId");
const validarUsuario = require("../middlewares/validarUsuario");

router.get("/", userController.obtenerUsuarios);

router.get(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  userController.obtenerUsuario
);

router.post("/", validarUsuario, userController.crearUsuario);

router.put(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  validarUsuario,
  userController.actualizarUsuario
);

router.delete(
  "/:id",
  validarId,
  buscarUsuarioPorId,
  userController.eliminarUsuario
);

module.exports = router;