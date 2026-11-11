const { test, before, after, mock } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const mongoose = require("mongoose");
const { manejarErrores } = require("../src/middlewares/manejarErrores");

let server, base;

before(async () => {
  const app = express();
  app.use(express.json({ limit: "1kb" }));
  app.post("/eco", (req, res) => res.json(req.body));
  app.get("/boom", () => { throw new Error("secreto: password=1234 en /etc/db"); });
  app.get("/boom-async", async (req, res, next) => next(new Error("detalle interno")));
  app.get("/status/:codigo", (req, res, next) =>
    next(Object.assign(new Error("mensaje interno"), { status: Number(req.params.codigo) })));
  app.get("/duplicado", (req, res, next) =>
    next(Object.assign(new Error("dup"), { code: 11000, keyValue: { email: "a@a.com" } })));
  app.get("/cast", (req, res, next) =>
    next(new mongoose.Error.CastError("ObjectId", "xyz", "_id")));
  app.get("/validation", (req, res, next) => next(new mongoose.Error.ValidationError()));
  app.get("/headers-enviados", (req, res, next) => {
    res.write("parcial");
    next(new Error("tarde"));
  });
  app.use(manejarErrores);
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const esJson = (res) => assert.match(res.headers.get("content-type"), /application\/json/);

test("el middleware tiene 4 parámetros (Express lo reconoce como manejador de errores)", () => {
  assert.strictEqual(manejarErrores.length, 4);
});

test("JSON mal formado: 400 en JSON", async () => {
  const res = await fetch(`${base}/eco`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{malo" });
  assert.strictEqual(res.status, 400);
  esJson(res);
  assert.match((await res.json()).message, /JSON/);
});

test("body demasiado grande: 413 en JSON", async () => {
  const res = await fetch(`${base}/eco`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ x: "a".repeat(5000) }) });
  assert.strictEqual(res.status, 413);
  esJson(res);
});

test("error inesperado: 500 en JSON, sin filtrar el detalle y logueado en el servidor", async () => {
  const log = mock.method(console, "error", () => {});
  for (const ruta of ["/boom", "/boom-async"]) {
    const res = await fetch(base + ruta);
    assert.strictEqual(res.status, 500);
    esJson(res);
    const texto = JSON.stringify(await res.json());
    assert.strictEqual(texto, JSON.stringify({ message: "Error interno del servidor" }));
    assert.ok(!texto.includes("secreto") && !texto.includes("interno\"") && !texto.includes("at "));
  }
  assert.strictEqual(log.mock.callCount(), 2);
  assert.match(String(log.mock.calls[0].arguments[0].message), /secreto/);
  log.mock.restore();
});

test("error con status 5xx propio conserva el código y no expone el mensaje", async () => {
  const log = mock.method(console, "error", () => {});
  const res = await fetch(`${base}/status/503`);
  assert.strictEqual(res.status, 503);
  assert.deepStrictEqual(await res.json(), { message: "Error interno del servidor" });
  log.mock.restore();
});

test("error con status 4xx propio conserva el código en JSON", async () => {
  const res = await fetch(`${base}/status/418`);
  assert.strictEqual(res.status, 418);
  esJson(res);
  assert.deepStrictEqual(await res.json(), { message: "Pedido inválido" });
});

test("status inválido cae en 500", async () => {
  const log = mock.method(console, "error", () => {});
  const res = await fetch(`${base}/status/42`);
  assert.strictEqual(res.status, 500);
  log.mock.restore();
});

test("clave duplicada (11000): 409 con el campo", async () => {
  const res = await fetch(`${base}/duplicado`);
  assert.strictEqual(res.status, 409);
  assert.strictEqual((await res.json()).message, "El email ya está en uso");
});

test("CastError y ValidationError de Mongoose: 400 en JSON", async () => {
  for (const ruta of ["/cast", "/validation"]) {
    const res = await fetch(base + ruta);
    assert.strictEqual(res.status, 400);
    esJson(res);
    assert.ok((await res.json()).message);
  }
});

test("si ya se empezó a responder no intenta enviar otro JSON (no se cuelga ni rompe)", async () => {
  const res = await fetch(`${base}/headers-enviados`).catch(() => null);
  // La conexión se corta o llega la respuesta parcial: lo importante es que el servidor siga vivo
  const otra = await fetch(`${base}/status/418`);
  assert.strictEqual(otra.status, 418);
});
