const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const { User } = require("../src/db/models");
const validarSchema = require("../src/middlewares/validarSchema");
const { verificarUsuarioDuplicado } = require("../src/middlewares/verificarDuplicados");
const { manejarErrores } = require("../src/middlewares/manejarErrores");
const { actualizarUsuarioSchema } = require("../src/schemas/usuarioSchemas");

// Simula la base: emails ya registrados por otro usuario. Sin MongoDB.
let emailsOcupados, consultas, errorAlGuardar;
const consulta = (valor) => ({ then: (ok, ko) => Promise.resolve(valor).then(ok, ko), collation: () => Promise.resolve(null) });
const exists = User.exists;
let server, base;

before(async () => {
  User.exists = (filtro) => {
    consultas.push(filtro);
    return consulta(filtro.email && emailsOcupados.includes(filtro.email) ? { _id: "otro" } : null);
  };
  const app = express();
  app.use(express.json());
  app.put("/users/:id", validarSchema(actualizarUsuarioSchema), verificarUsuarioDuplicado, (req, res, next) => {
    if (errorAlGuardar) return next(errorAlGuardar); // simula la carrera: el índice único salta al guardar
    res.status(200).json(req.body);
  });
  app.use(manejarErrores);
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { User.exists = exists; server.close(); });
beforeEach(() => { emailsOcupados = ["ocupado@mail.com"]; consultas = []; errorAlGuardar = null; });

const put = async (obj) => {
  const res = await fetch(`${base}/users/64b7f0f0f0f0f0f0f0f0f0f0`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj),
  });
  return { res, body: await res.json() };
};

test("PUT con el email de otro usuario responde 409 con mensaje claro", async () => {
  const { res, body } = await put({ email: "ocupado@mail.com" });
  assert.strictEqual(res.status, 409);
  assert.strictEqual(body.message, "El email ya esta registrado");
});

test("PUT con el email de otro en mayúsculas también se detecta (se normaliza)", async () => {
  const { res } = await put({ email: "  OCUPADO@Mail.com " });
  assert.strictEqual(res.status, 409);
});

test("la búsqueda de duplicados excluye al propio usuario", async () => {
  await put({ email: "libre@mail.com" });
  assert.deepStrictEqual(consultas[0].email, "libre@mail.com");
  assert.ok(consultas[0]._id.$ne);
});

test("PUT con un email libre responde 200", async () => {
  const { res, body } = await put({ email: "Libre@Mail.com" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.email, "libre@mail.com");
});

test("si el índice único salta al guardar (carrera) responde 409 en JSON, no 500", async () => {
  errorAlGuardar = Object.assign(new Error("dup"), { code: 11000, keyValue: { email: "x" } });
  const { res, body } = await put({ email: "libre@mail.com" });
  assert.strictEqual(res.status, 409);
  assert.strictEqual(body.message, "El email ya está en uso");
});
