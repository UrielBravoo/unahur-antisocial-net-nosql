const { test, before, after } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const validarSchema = require("../src/middlewares/validarSchema");
const { rutaNoEncontrada, manejarErrores } = require("../src/middlewares/manejarErrores");
const { usuarioSchema, actualizarUsuarioSchema } = require("../src/schemas/usuarioSchemas");
const { tagSchema } = require("../src/schemas/tagSchemas");
const { crearPostSchema, postSchema } = require("../src/schemas/postSchemas");
const { crearComentarioSchema, actualizarComentarioSchema } = require("../src/schemas/commentSchemas");

// Rutas reales de validación; el "controlador" marca si se llegó a él.
const rutas = {
  "POST /users": usuarioSchema,
  "PUT /users": actualizarUsuarioSchema,
  "POST /tags": tagSchema,
  "POST /posts": crearPostSchema,
  "PUT /posts": postSchema,
  "POST /comments": crearComentarioSchema,
  "PUT /comments": actualizarComentarioSchema,
};

let server, base, llegoAlControlador;

before(async () => {
  const app = express();
  app.use(express.json());
  for (const [clave, schema] of Object.entries(rutas)) {
    const [metodo, ruta] = clave.split(" ");
    app[metodo.toLowerCase()](ruta, validarSchema(schema), (req, res) => {
      llegoAlControlador = true;
      res.status(200).json(req.body);
    });
  }
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const pedir = async (clave, opts = {}) => {
  llegoAlControlador = false;
  const [method, ruta] = clave.split(" ");
  const res = await fetch(base + ruta, { method, ...opts });
  return { res, body: await res.json() };
};
const json = (obj) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });

for (const clave of Object.keys(rutas)) {
  test(`${clave}: sin body responde 400 y no llega al controlador`, async () => {
    const { res, body } = await pedir(clave);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(body.message, "Datos inválidos");
    assert.strictEqual(llegoAlControlador, false);
  });

  test(`${clave}: body {} responde 400`, async () => {
    const { res } = await pedir(clave, json({}));
    assert.strictEqual(res.status, 400);
    assert.strictEqual(llegoAlControlador, false);
  });

  test(`${clave}: body con Content-Type de texto (req.body undefined) responde 400`, async () => {
    const { res } = await pedir(clave, { headers: { "Content-Type": "text/plain" }, body: "hola" });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(llegoAlControlador, false);
  });
}

test("body array responde 400", async () => {
  const { res } = await pedir("POST /tags", json([1, 2]));
  assert.strictEqual(res.status, 400);
});

test("JSON mal formado sigue respondiendo 400 en JSON", async () => {
  const { res, body } = await pedir("POST /tags", { headers: { "Content-Type": "application/json" }, body: "{malo" });
  assert.strictEqual(res.status, 400);
  assert.ok(body.message);
});

test("body válido sigue llegando al controlador y se normaliza", async () => {
  const { res, body } = await pedir("POST /tags", json({ descripcion: "  nodejs  " }));
  assert.strictEqual(res.status, 200);
  assert.strictEqual(llegoAlControlador, true);
  assert.ok(body.descripcion);
});
