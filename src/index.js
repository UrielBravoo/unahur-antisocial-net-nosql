const config = require("./config"); // carga las variables de entorno (.env)
const express = require("express");
const app = express();
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const { CARPETA_UPLOADS } = require("./utils/archivos");

// Conexión a mongoose
const mongoose = require("mongoose");
// Carga de la especificación Swagger en YAML
const swaggerDocument = YAML.load("./src/docs/swagger.yaml");

app.use(express.json());
app.set("json spaces", 2); // con esta linea se incorpora el formato json para usar el postman

// Swagger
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
const { rutaNoEncontrada, manejarErrores } = require("./middlewares/manejarErrores");

// Endpoints
app.use("/users", routerUsuarios);
app.use("/posts", routerPosts);
app.use("/comments", routerComentarios);
app.use("/tags", routerTags);
app.use(rutaNoEncontrada);
app.use(manejarErrores);

const PORT = config.port;

// Conexión a MongoDB e inicio del servidor (primero DB, después app.listen)
mongoose
  .connect(config.mongodbUri)
  .then(() => {
    console.log("Conexión exitosa a MongoDB");
    app.listen(PORT, () => {
      console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
      console.log(`Documentación de la API en http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((error) => {
    console.error("No se pudo conectar con la base de datos MongoDB:", error);
    process.exit(1); // Corta la ejecución del proceso si falla la conexión
  });