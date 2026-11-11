const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const { User, Tag, Post } = require("../src/db/models");
const { manejarErrores, rutaNoEncontrada } = require("../src/middlewares/manejarErrores");

// Se usa el router real de posts; los modelos se reemplazan por stubs (sin MongoDB).
const ID = "64b7f0f0f0f0f0f0f0f0f0f0";
const TAG1 = "64b7f0f0f0f0f0f0f0f0f0a1";
const original = { uf: User.findById, tf: Tag.find, pc: Post.create, pf: Post.findById };
let server, base, creado, guardado, postFalso;

const cadena = (valor) => { const c = { populate: () => c, then: (ok, ko) => Promise.resolve(valor).then(ok, ko) }; return c; };

before(async () => {
  User.findById = async () => ({ _id: ID });
  Tag.find = async () => [];
  Post.create = async (datos) => { creado = datos; return { ...datos, populate: async () => {}, toJSON: () => datos }; };
  Post.findById = () => cadena(postFalso);

  const app = express();
  app.use(express.json());
  app.use("/posts", require("../src/routes/postRoutes"));
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  User.findById = original.uf; Tag.find = original.tf; Post.create = original.pc; Post.findById = original.pf;
  server.close();
});
beforeEach(() => {
  creado = null; guardado = false;
  postFalso = { descripcion: "vieja", images: [], save: async function () { guardado = true; }, toJSON() { return this; } };
});

const enviar = async (metodo, ruta, obj) => {
  const res = await fetch(base + ruta, { method: metodo, headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });
  return { res, body: await res.json() };
};

test("POST /posts: la descripción y las URLs llegan al controlador ya normalizadas (trim)", async () => {
  const { res } = await enviar("POST", "/posts", {
    descripcion: "   hola mundo  ", userId: ID, images: ["  https://x.com/a.png  "],
  });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(creado.descripcion, "hola mundo");
  assert.deepStrictEqual(creado.images, [{ url: "https://x.com/a.png" }]);
});

test("PUT /posts/:id: la descripción se guarda normalizada", async () => {
  const { res } = await enviar("PUT", `/posts/${ID}`, { descripcion: "  nueva  " });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(postFalso.descripcion, "nueva");
  assert.ok(guardado);
});

test("POST /images: la URL se normaliza antes de guardarse", async () => {
  const { res } = await enviar("POST", `/posts/${ID}/images`, { url: "  https://x.com/b.png " });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(postFalso.images[0].url, "https://x.com/b.png");
});

const invalidos = [
  ["POST", "/posts", { descripcion: "   ", userId: ID }, /descripción/],
  ["POST", "/posts", { userId: ID }, /descripción es obligatoria/],
  ["POST", "/posts", { descripcion: "x" }, /userId/],
  ["POST", "/posts", { descripcion: "x", userId: ID, extra: 1 }, /extra/],
  ["POST", "/posts", { descripcion: "x", userId: ID, images: ["no-es-url"] }, /URL/],
  ["POST", "/posts", { descripcion: "x", userId: ID, tags: [TAG1, TAG1] }, /repetidos/],
  ["PUT", `/posts/${ID}`, { descripcion: "   " }, /vacía/],
  ["PUT", `/posts/${ID}`, { descripcion: "x", userId: ID }, /userId/],
  ["POST", `/posts/${ID}/images`, { url: "nope" }, /URL/],
];
for (const [m, ruta, cuerpo, patron] of invalidos) {
  test(`${m} ${ruta.replace(ID, ":id")} ${JSON.stringify(cuerpo)} → 400 por Joi y sin tocar la base`, async () => {
    const { res, body } = await enviar(m, ruta, cuerpo);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(body.message, "Datos inválidos");
    assert.match(body.error, patron);
    assert.strictEqual(creado, null);
    assert.strictEqual(guardado, false);
  });
}
