const { test } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const doc = YAML.load("./src/docs/swagger.yaml");

// Rutas reales registradas en los routers de Express, como "GET /posts/{id}/images/{imageId}"
const rutasReales = () => {
  const montajes = {
    "/users": require("../src/routes/userRoutes"),
    "/posts": require("../src/routes/postRoutes"),
    "/comments": require("../src/routes/commentRoutes"),
    "/tags": require("../src/routes/tagRoutes"),
  };
  const rutas = [];
  for (const [prefijo, router] of Object.entries(montajes)) {
    for (const capa of router.stack) {
      if (!capa.route) continue;
      const ruta = (prefijo + (capa.route.path === "/" ? "" : capa.route.path)).replace(/:(\w+)/g, "{$1}");
      for (const metodo of Object.keys(capa.route.methods)) rutas.push(`${metodo.toUpperCase()} ${ruta}`);
    }
  }
  return rutas.sort();
};

const rutasDocumentadas = () =>
  Object.entries(doc.paths)
    .flatMap(([ruta, ops]) => Object.keys(ops).filter((k) => k !== "parameters").map((m) => `${m.toUpperCase()} ${ruta}`))
    .sort();

test("swagger documenta exactamente las rutas que existen en la API", () => {
  assert.deepStrictEqual(rutasDocumentadas(), rutasReales());
});

test("todas las referencias $ref apuntan a componentes existentes", () => {
  const refs = [...new Set(JSON.stringify(doc).match(/#\/components\/\w+\/\w+/g))];
  const rotas = refs.filter((r) => {
    const [, , tipo, nombre] = r.split("/");
    return !doc.components[tipo]?.[nombre];
  });
  assert.deepStrictEqual(rotas, []);
});

test("los ids se documentan como ObjectId y no como enteros", () => {
  const texto = JSON.stringify(doc);
  assert.ok(!texto.includes('"type":"integer"'));
  for (const nombre of ["Id", "TagId", "TargetId"]) {
    assert.strictEqual(doc.components.parameters[nombre].schema.type, "string");
    assert.strictEqual(doc.components.parameters[nombre].schema.pattern, "^[0-9a-fA-F]{24}$");
  }
});

test("servers usa una URL relativa (funciona con cualquier PORT)", () => {
  assert.strictEqual(doc.servers[0].url, "/");
});

test("la documentación se sirve en /api-docs", async () => {
  const app = express();
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(doc));
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api-docs/`);
    assert.strictEqual(res.status, 200);
    assert.match(await res.text(), /swagger-ui/i);
  } finally {
    server.close();
  }
});
