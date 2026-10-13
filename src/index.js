const config = require("./config");
const express = require("express");
const app = express();
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const { CARPETA_UPLOADS } = require("./utils/archivos");

const swaggerDocument = YAML.load("./src/docs/swagger.yaml");


app.use(express.json());
app.set("json spaces", 2); 
//  Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(
  "/uploads",
  express.static(CARPETA_UPLOADS, {
    index: false,
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  })
);

// Rutas
const routerUsuarios = require("./routes/userRoutes");

const routerPosts = require("./routes/postRoutes");

const routerComentarios = require("./routes/commentRoutes");

const routerTags = require("./routes/tagRoutes");

// endpoints
app.use("/users", routerUsuarios);

app.use("/posts", routerPosts);

app.use("/comments", routerComentarios);

app.use("/tags", routerTags);

const db = require("./db/models");
const PORT = config.port;

app.listen(PORT, async () => {
  try {
    await db.sequelize.sync();
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
    console.log(`Documentación de la API en http://localhost:${PORT}/api-docs`);
  } catch (error) {
    console.error("No se pudo conectar con la base de datos:", error);
  }
});