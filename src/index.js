const config = require("./config"); // carga las variables de entorno (.env)
const express = require("express");
const app = express();
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const { CARPETA_UPLOADS } = require("./utils/archivos");


//conexion a mongoose
const mongoose = require("mongoose");
// Carga de la especificación Swagger en YAML
const swaggerDocument = YAML.load("./src/docs/swagger.yaml");


app.use(express.json());
app.set("json spaces", 2); // con esta linea se incorpora el formato json para usar el postman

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

const PORT = config.port || 3000;

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/unahur_antisocial";

// Conexión a MongoDB e inicio del servidor
app.listen(PORT, async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Conexión exitosa a MongoDB");
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
    console.log(`Documentación de la API en http://localhost:${PORT}/api-docs`);
  } catch (error) {
    console.error("No se pudo conectar con la base de datos MongoDB:", error);
  }
});