const { test, before, after } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const { rutaNoEncontrada, manejarErrores } = require("../src/middlewares/manejarErrores");

// Mismo montaje que src/index.js: routers reales + 404 + manejador de errores al final.
// Los pedidos que no coinciden con ninguna ruta nunca tocan la base de datos.
let server, base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/users", require("../src/routes/userRoutes"));
  app.use("/posts", require("../src/routes/postRoutes"));
  app.use("/comments", require("../src/routes/commentRoutes"));
  app.use("/tags", require("../src/routes/tagRoutes"));
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const casos = [
  ["GET", "/nada"],
  ["GET", "/"],
  ["POST", "/nada"],
  ["GET", "/users/64b7f0f0f0f0f0f0f0f0f0f0/inexistente"],
  ["PATCH", "/users"],
  ["DELETE", "/users"],
  ["GET", "/posts/64b7f0f0f0f0f0f0f0f0f0f0/inexistente"],
  ["PUT", "/comments"],
  ["GET", "/tags/a/b/c"],
];

for (const [metodo, ruta] of casos) {
  test(`${metodo} ${ruta} responde 404 en JSON`, async () => {
    const res = await fetch(base + ruta, { method: metodo });
    assert.strictEqual(res.status, 404);
    assert.match(res.headers.get("content-type"), /application\/json/);
    const body = await res.json();
    assert.strictEqual(body.message, `No existe la ruta ${metodo} ${ruta}`);
  });
}

test("el 404 incluye la query string en el mensaje y no es HTML", async () => {
  const res = await fetch(`${base}/nada?x=1`);
  const texto = await res.text();
  assert.ok(!texto.includes("<html"));
  assert.strictEqual(JSON.parse(texto).message, "No existe la ruta GET /nada?x=1");
});

test("un error de JSON mal formado no cae en el 404 y responde 400 en JSON", async () => {
  const res = await fetch(`${base}/nada`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{malo" });
  assert.strictEqual(res.status, 400);
  assert.match(res.headers.get("content-type"), /application\/json/);
});
