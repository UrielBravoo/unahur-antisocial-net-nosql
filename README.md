# UnaHur Anti-Social Net — API (TP2, MongoDB)

Backend de la red social **UnaHur Anti-Social Net**: usuarios que publican posts con imágenes y tags, comentarios con ocultamiento por antigüedad y seguidores. Es la segunda etapa del TP1: misma API (mismo contrato), pero con la persistencia migrada de Sequelize a **MongoDB con Mongoose**.

- **Stack:** Node.js + Express, MongoDB + Mongoose, validación con Joi en middlewares, multer para subir imágenes.
- **Documentación:** Swagger en `/api-docs` ([`src/docs/swagger.yaml`](./src/docs/swagger.yaml)).
- **Pruebas:** colección Postman/Newman ([`src/docs/unahur-api-collection.json`](./src/docs/unahur-api-collection.json)) y tests unitarios en [`test/`](./test).
- **Modelo:** diagrama del modelo documental en [`src/docs/DER.drawio`](./src/docs/DER.drawio) (se abre con [draw.io](https://app.diagrams.net/)).
- **Enunciado:** [ENUNCIADO.md](./ENUNCIADO.md). El README del TP1 (versión Sequelize) quedó como referencia histórica en [README_TP1.md](./README_TP1.md).

![Imagen](./assets/ANTI-SOCIALNET.jpeg)

# Cómo levantarlo desde cero

## Requisitos

- **Node.js 18 o más** (lo probamos con Node 20) y npm. Para verificar: `node -v`.
- **Git**, para clonar el repo.
- **Una instancia de MongoDB.** Hay tres opciones, explicadas en el [paso 3](#3-levantar-mongodb): Docker (recomendada), MongoDB instalado localmente o MongoDB Atlas en la nube.

## 1. Clonar e instalar

```bash
git clone https://gitea.unahur.edu.ar/Estrategia-de-persistencia-C2-2026/trabajo-practico-2-grupo-8.git
cd trabajo-practico-2-grupo-8
npm install
```

## 2. Configurar las variables de entorno (opcional)

```bash
cp .env.example .env        # en Windows (cmd): copy .env.example .env
```

El `.env` es **opcional**: todas las variables tienen un valor por defecto (ver [`src/config/index.js`](./src/config/index.js)). Con Docker o con MongoDB local no hace falta cambiar nada. Solo hay que tocarlo para usar Atlas u otro puerto.

| Variable | Qué es | Por defecto |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb://127.0.0.1:27017/unahur_antisocial` |
| `COMMENT_MAX_MONTHS` | Meses a partir de los cuales un comentario deja de mostrarse al consultar un post | `6` |
| `UPLOADS_DIR` | Carpeta donde se guardan las imágenes subidas | `uploads` |
| `UPLOAD_MAX_MB` | Tamaño máximo de cada imagen, en MB | `5` |
| `UPLOAD_MAX_FILES` | Cantidad máxima de imágenes por subida | `5` |

La base de datos (`unahur_antisocial`) y sus colecciones **se crean solas** la primera vez que se guarda algo. No hay que crearlas a mano ni correr migraciones.

## 3. Levantar MongoDB

Elegí **una** de estas opciones.

### Opción A: Docker (recomendada)

Necesitás [Docker Desktop](https://www.docker.com/products/docker-desktop/) (o Docker Engine con Compose). El [`compose.yaml`](./compose.yaml) del proyecto levanta MongoDB 8 y **mongo-express**, una interfaz web para ver los datos.

```bash
docker compose up -d        # levanta MongoDB y mongo-express en segundo plano
docker compose ps           # verifica que los dos contenedores estén "running"
```

- MongoDB queda en `127.0.0.1:27017`, que es justo la cadena por defecto: **no hay que tocar el `.env`**.
- mongo-express queda en http://localhost:8081.
- Los datos se guardan en un volumen de Docker, así que sobreviven a reinicios.

Para apagarlo:

```bash
docker compose down         # apaga los contenedores, conserva los datos
docker compose down -v      # apaga y BORRA los datos (base limpia)
```

### Opción B: MongoDB instalado localmente

1. Instalar **MongoDB Community Server** desde https://www.mongodb.com/try/download/community.
   - **Windows:** en el instalador dejar marcado *Install MongoD as a Service*, así queda corriendo solo. Opcionalmente instalar **MongoDB Compass** para ver los datos.
   - **macOS (Homebrew):** `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`
   - **Linux:** seguir la guía oficial de tu distribución y luego `sudo systemctl start mongod`.
2. Verificar que esté escuchando en el puerto 27017. Con `mongosh` instalado: `mongosh --eval "db.runCommand({ ping: 1 })"` debería responder `{ ok: 1 }`.

La cadena por defecto (`mongodb://127.0.0.1:27017/unahur_antisocial`) ya apunta ahí: **no hay que tocar el `.env`**.

### Opción C: MongoDB Atlas (en la nube)

1. Crear una cuenta en https://www.mongodb.com/atlas y un cluster gratuito (**M0**).
2. En **Database Access**, crear un usuario de base de datos con su contraseña.
3. En **Network Access**, agregar tu IP (o `0.0.0.0/0` para permitir cualquiera, solo para pruebas).
4. En el cluster, **Connect → Drivers** y copiar la cadena de conexión.
5. Pegarla en el `.env`, reemplazando usuario y contraseña, y **agregando el nombre de la base** antes del `?`:

   ```
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/unahur_antisocial?retryWrites=true&w=majority
   ```

   Si la contraseña tiene caracteres especiales (`@`, `:`, `/`, `#`, etc.) hay que escribirlos codificados para URL (por ejemplo `@` → `%40`).

## 4. Levantar la API

```bash
npm run dev     # con recarga automática (nodemon), para desarrollar
# o
npm start       # sin recarga
```

Si todo salió bien se ve en la consola:

```
Conexión exitosa a MongoDB
Servidor ejecutandose en http://localhost:3000
Documentación de la API en http://localhost:3000/api-docs
```

## 5. Cargar datos de ejemplo (opcional)

```bash
npm run seed
```

Carga 4 usuarios (con relaciones de seguimiento), 4 tags, 4 posts (con imágenes por URL y tags) y 8 comentarios, para poder mostrar la API sin armar todo a mano. Dos de los comentarios tienen más de `COMMENT_MAX_MONTHS` meses, así que **no aparecen** al consultar su post (`GET /posts/:id`), pero sí en `GET /comments` con `visible: false`. Al terminar imprime los ids generados para probar.

> ⚠️ El seed **borra** los usuarios, posts, comentarios y tags de la base a la que apunta `MONGODB_URI` antes de cargar los datos. No lo corras contra una base con datos que quieras conservar.

## 6. Probar que anda

- Abrir http://localhost:3000/api-docs: toda la API documentada con Swagger. Cada endpoint tiene **Try it out** para probarlo desde el navegador (funciona con cualquier `PORT`).
- O un ejemplo rápido por consola:

  ```bash
  curl -X POST localhost:3000/users -H "Content-Type: application/json" -d '{"nickName":"usr_test_1","email":"usr_test_1@example.com"}'
  curl localhost:3000/users
  ```

- O correr las pruebas automáticas (ver [Pruebas](#pruebas)).

## Si algo falla

| Síntoma | Causa probable | Solución |
|---|---|---|
| `No se pudo conectar con la base de datos MongoDB` / `ECONNREFUSED 127.0.0.1:27017` | MongoDB no está corriendo | Levantarlo (`docker compose up -d`, o iniciar el servicio `MongoDB` en Windows) y volver a arrancar la API |
| Con Atlas: `bad auth` o `Authentication failed` | Usuario o contraseña incorrectos | Revisar el usuario en *Database Access* y codificar caracteres especiales de la contraseña |
| Con Atlas: timeout al conectar | Tu IP no está habilitada | Agregarla en *Network Access* |
| `EADDRINUSE: address already in use :::3000` | El puerto está ocupado | Cambiar `PORT` en el `.env` |
| `Cannot find module ...` | Faltan las dependencias | Correr `npm install` |
| `docker: command not found` / no conecta al daemon | Docker no está instalado o no está abierto | Instalar o abrir Docker Desktop, o usar la opción B o C |

# Modelo documental

En MongoDB no hay tablas intermedias ni claves foráneas: cada relación se resuelve **embebiendo** o **referenciando** por `_id`. El diagrama está en [`src/docs/DER.drawio`](./src/docs/DER.drawio).

| Colección | Campos | Relaciones |
|---|---|---|
| `users` | `nickName` (único, sin distinguir mayúsculas), `email` (único, en minúsculas), `following` | `following`: array de referencias a `users` |
| `posts` | `descripcion`, `fecha`, `userId`, `images`, `tags` | `userId` referencia a `users` · `images` **embebidas** · `tags`: array de referencias a `tags` |
| `comments` | `descripcion`, `fecha`, `userId`, `postId` | `userId` referencia a `users` · `postId` referencia a `posts` |
| `tags` | `descripcion` (única, en minúsculas) | — |

Hacia afuera la API sigue exponiendo `userId`, `postId`, `commentId`, `tagId` e `imageId` como en el TP1 (en lugar de `_id`). Lo que cambia es el **formato**: ahora son `ObjectId`, textos de 24 caracteres hexadecimales (por ejemplo `507f1f77bcf86cd799439011`), no enteros. Un id con formato inválido responde **400** y uno válido que no existe responde **404**.

## Justificación: embebido vs. referenciado

Para cada relación se evaluaron tres criterios: **cómo se consulta** (si los datos se leen siempre juntos o también por separado), **cómo crece** (si la cantidad de elementos está limitada o puede aumentar sin limite) y **qué ocurre al modificar o eliminar** (si el elemento tiene existencia propia o depende de otro doc). se embebe lo que pertenece exclusivamente a un documento, es acotado y se lee siempre con el. se referencia lo que tiene identidad propia, crece sin limite o se comparte entre varios documentos.

### Post → Post_Images: embebido

| Criterio | Análisis |
|---|---|
| Consulta | Las imágenes solo tienen sentido en el contexto de su post y siempre se recuperan junto con él. No existe ningún endpoint que consulte imágenes de forma independiente. |
| Crecimiento | La cantidad de imágenes por post es reducida y acotada, por lo que no compromete el límite de 16 MB por documento de MongoDB. |
| Modificación y borrado | Una imagen no puede existir sin su post: al eliminar el post se eliminan con él, sin operaciones adicionales. |

Al embeberlas, el post y sus imágenes se obtienen en una única lectura y se modifican de forma atómica. Cada subdocumento conserva su propio `_id`, expuesto como `imageId`, lo que permite quitar una imagen puntual (`DELETE /posts/:id/images/:imageId`).

### Post → Comment: referenciado

| Criterio | Análisis |
|---|---|
| Consulta | Los comentarios se consultan tanto dentro del post como de forma independiente (`GET /comments`, `GET /comments/:id`), y además deben filtrarse por fecha para ocultar los antiguos. |
| Crecimiento | Un post puede acumular una cantidad no acotada de comentarios. Embebidos, el documento crecería indefinidamente y podría superar el límite de 16 MB. |
| Modificación y borrado | Cada comentario tiene autor y fecha propios y se edita o elimina individualmente. |

Por estos motivos los comentarios se almacenan en una colección propia y referencian al post (`postId`) y al autor (`userId`). Un índice compuesto `{ postId: 1, fecha: -1 }` permite recuperar los comentarios de un post ordenados por fecha sin recorrer toda la colección.

### Post ↔ Tag: referenciado (array de ids en el post)

| Criterio | Análisis |
|---|---|
| Consulta | Un tag se comparte entre muchos posts y también se consulta por sí mismo (`GET /tags`, `GET /tags/:id/posts`). |
| Crecimiento | La cantidad de tags por post es reducida, por lo que el array de referencias se mantiene acotado. |
| Modificación y borrado | Un tag tiene identidad propia: si se renombra, el cambio debe verse en todos los posts que lo usan. Copiarlo dentro de cada post obligaría a actualizar todas las copias. |

La relación muchos a muchos se resuelve guardando en el post un array con los `_id` de sus tags, lo que reemplaza la tabla intermedia `PostTag` del TP1. La asignación se realiza con `$addToSet`, que impide repetir un tag, y la desasignación con `$pull`. Un índice sobre el campo `tags` permite obtener eficientemente los posts de un tag. Se descartó guardar la referencia en el sentido inverso (posts dentro del tag) porque ese array sí crecería sin límite.

### Post y Comment → User: referenciado

| Criterio | Análisis |
|---|---|
| Consulta | El usuario es una entidad independiente con sus propios endpoints. En posts y comentarios solo se necesita su `nickName`, que se obtiene con `populate`. |
| Crecimiento | Un usuario puede tener una cantidad no acotada de posts y comentarios, por lo que no se embeben dentro del usuario. |
| Modificación y borrado | El `nickName` puede editarse. Si se copiara en cada post y comentario, cada cambio requeriría actualizar todas las copias. |

Los posts y comentarios del usuario no se almacenan en el documento del usuario: se obtienen mediante **virtuals** de Mongoose (`posts`, `comments`) que consultan las colecciones correspondientes por `userId`. La relación de seguimiento entre usuarios se describe en la sección [Bonus](#2-seguidores).

## Comentarios ocultos por antigüedad

La visibilidad de un comentario **no se persiste**: se calcula mediante un **virtual** de Mongoose (`visible`) que compara su `fecha` con la fecha actual menos `COMMENT_MAX_MONTHS` meses. `GET /posts/:id` y la respuesta de `PUT /posts/:id` incluyen únicamente los comentarios visibles. `GET /comments` devuelve todos, con su atributo `visible`, para fines de consulta y administración. Al crear un comentario puede indicarse una `fecha` (no futura), lo que permite verificar el ocultamiento sin esperar el plazo configurado.

## Integridad referencial y borrado en cascada

MongoDB no controla la integridad referencial ni elimina en cascada, por lo que esas responsabilidades quedan a cargo de la aplicación:

- **Eliminación de un usuario:** se eliminan sus posts (junto con los archivos de las imágenes subidas), los comentarios que realizó y los que recibieron sus posts, y se lo quita del array `following` de los usuarios que lo seguían. El usuario se elimina en último lugar, de modo que, si la operación se interrumpe, puede reintentarse.
- **Eliminación de un post:** se eliminan sus comentarios y los archivos de sus imágenes subidas. Las imágenes embebidas se eliminan con el propio documento.
- **Eliminación de un tag:** se quita su referencia (`$pull`) de todos los posts que lo contenían.
- **Eliminación de un comentario, o desasignación de una imagen o un tag:** afecta únicamente a ese elemento.

Antes de guardar se valida la existencia de los documentos referenciados: no es posible crear un post para un usuario inexistente, comentar un post inexistente ni asignar un tag inexistente; en esos casos la API responde **404**.

## Validaciones y errores

- **Formato de los datos:** schemas de Joi aplicados con middlewares. Normalizan (trim, email en minúsculas) y responden **400** con el detalle en `error`. Un pedido sin body o con body vacío también es **400**.
- **Ids de la ruta:** se valida que sean `ObjectId` antes de consultar la base (**400**).
- **Existencia:** middlewares que buscan el recurso y responden **404** si no existe.
- **Duplicados:** `nickName`, `email` y la descripción de los tags son únicos (índices únicos en Mongoose y verificación previa): **409**.
- **Errores generales:** un middleware global devuelve siempre JSON con el código adecuado (400 para JSON mal formado, 413 para body muy grande, 500 sin exponer detalles internos, que se registran en la consola del servidor). Una ruta inexistente responde **404** en JSON.

# Bonus

## 1. Subir imágenes al servidor

```bash
curl -X POST localhost:3000/posts/<postId>/images/upload -F "imagenes=@foto.png"
```

- Se manda como `multipart/form-data` en el campo `imagenes` (hasta `UPLOAD_MAX_FILES` por vez). Se usa multer.
- Se guardan en `uploads/` con un nombre generado por el servidor y se sirven en `/uploads/<archivo>`. En el post se guarda esa ruta relativa como `url`, así que no hizo falta cambiar el modelo.
- Solo se aceptan jpeg, png, gif y webp, revisando también el contenido del archivo y no solo la extensión (**415** si no). Si pesa más de `UPLOAD_MAX_MB` da **413** y si no se manda ninguna imagen, **400**.
- Al quitar una imagen, borrar un post o borrar un usuario, también se borran sus archivos.

## 2. Seguidores

Cada usuario guarda un array `following` con los ids de los usuarios que sigue. Los **seguidores** no se guardan: se obtienen buscando a quienes tienen a ese usuario en su `following` (hay un índice sobre ese campo). Así hay un solo dato que mantener y no dos arrays que podrían desincronizarse.

- Como no hay login, quién sigue va en la ruta: `POST /users/:id/following/:targetId` significa "el usuario `:id` sigue a `:targetId`".
- Seguir se hace con una sola operación atómica (`$addToSet` con un filtro que solo coincide si todavía no lo seguía), así que dos pedidos simultáneos no generan duplicados: el segundo responde **409**. No se puede seguir a uno mismo (**400**).

**Comparación con el modelo relacional (TP1):**

| | Relacional (TP1, Sequelize) | Documental (TP2, MongoDB) |
|---|---|---|
| Estructura | Tabla intermedia `Follow(followerId, followedId)` con clave primaria compuesta | Array `following` dentro de cada usuario |
| Evitar duplicados | La clave primaria compuesta lo impide en la base | `$addToSet` con filtro atómico en la aplicación |
| A quiénes sigue | `JOIN` de `Follow` con `Users` | Leer `following` y buscar esos ids (`$in`) |
| Quiénes lo siguen | `JOIN` filtrando por `followedId` | Buscar usuarios cuyo `following` contenga el id (con índice) |
| Integridad al borrar | Claves foráneas con `ON DELETE CASCADE` | La aplicación hace `$pull` del id en todos los usuarios |
| Límite | Sin límite práctico de filas | Un documento no puede superar 16 MB (cientos de miles de ids); para millones de seguidos convendría una colección `follows` aparte, como la tabla intermedia |

En el relacional la base garantiza la integridad; en el documental la consulta de "a quiénes sigue" es más simple (está en el mismo documento), pero la consistencia queda a cargo de la aplicación.

# Estructura del proyecto

```
.
├── compose.yaml                # MongoDB + mongo-express con Docker
├── .env.example                # Variables de entorno de ejemplo
├── package.json
├── assets/                     # Imágenes del enunciado
├── uploads/                    # Imágenes subidas (no se versiona)
├── test/                       # Tests unitarios (node:test), sin base de datos
└── src/
    ├── index.js                # Arma la app Express, conecta a MongoDB y levanta el servidor
    ├── config/
    │   └── index.js            # Lee las variables de entorno con sus valores por defecto
    ├── db/
    │   ├── models/             # Schemas y modelos de Mongoose (User, Post, Comment, Tag)
    │   ├── transformarId.js    # Expone _id como userId, postId, etc. en las respuestas
    │   └── seed.js             # Datos de ejemplo (npm run seed)
    ├── routes/                 # Un router por recurso: rutas + cadena de middlewares
    ├── controllers/            # Lógica de cada endpoint (una responsabilidad por función)
    ├── middlewares/            # Validación de ids y body (Joi), existencia, duplicados,
    │                           # subida de imágenes, 404 y manejo global de errores
    ├── schemas/                # Schemas de Joi para validar los cuerpos de los pedidos
    ├── utils/                  # Helpers (ObjectId, manejo de archivos subidos)
    └── docs/
        ├── swagger.yaml        # Especificación OpenAPI (servida en /api-docs)
        ├── unahur-api-collection.json  # Colección Postman/Newman (npm test)
        ├── DER.drawio          # Diagrama del modelo documental
        └── test-assets/        # Archivos que usa la colección para probar el upload
```

# Endpoints

Todos los `:id`, `:tagId`, `:imageId` y `:targetId` son `ObjectId`. Un id con formato inválido responde **400**, un id inexistente **404**. El detalle de cuerpos y respuestas está en Swagger (`/api-docs`).

## Users

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| GET | `/users` | Lista los usuarios con sus posts y comentarios | — | 200 |
| GET | `/users/:id` | Obtiene un usuario | — | 200, 400, 404 |
| POST | `/users` | Crea un usuario | `{ nickName, email }` | 201, 400, 409 |
| PUT | `/users/:id` | Actualiza nickName y/o email | `{ nickName?, email? }` | 200, 400, 404, 409 |
| DELETE | `/users/:id` | Borra el usuario, sus posts, comentarios, archivos y seguimientos | — | 200, 400, 404 |

## Followers

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| GET | `/users/:id/following` | Usuarios a los que sigue `:id` | — | 200, 400, 404 |
| GET | `/users/:id/followers` | Usuarios que siguen a `:id` | — | 200, 400, 404 |
| POST | `/users/:id/following/:targetId` | `:id` empieza a seguir a `:targetId` | — | 201, 400, 404, 409 |
| DELETE | `/users/:id/following/:targetId` | `:id` deja de seguir a `:targetId` | — | 200, 400, 404 |

## Posts

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| GET | `/posts` | Lista los posts con su autor | — | 200 |
| GET | `/posts/:id` | Obtiene un post con autor, tags y **solo los comentarios visibles** | — | 200, 400, 404 |
| POST | `/posts` | Crea un post, opcionalmente con imágenes (URLs) y tags | `{ descripcion, userId, images?, tags? }` | 201, 400, 404 |
| PUT | `/posts/:id` | Edita la descripción | `{ descripcion }` | 200, 400, 404 |
| DELETE | `/posts/:id` | Borra el post, sus comentarios y sus archivos | — | 200, 400, 404 |

## Post Images

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| POST | `/posts/:id/images` | Agrega una imagen por URL | `{ url }` | 201, 400, 404 |
| POST | `/posts/:id/images/upload` | Sube una o más imágenes (bonus) | `multipart/form-data`, campo `imagenes` | 201, 400, 404, 413, 415 |
| DELETE | `/posts/:id/images/:imageId` | Quita una imagen (y su archivo, si se subió) | — | 200, 400, 404 |

## Post Tags

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| POST | `/posts/:id/tags/:tagId` | Asigna un tag al post | — | 201, 400, 404, 409 |
| DELETE | `/posts/:id/tags/:tagId` | Quita un tag del post | — | 200, 400, 404 |

## Comments

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| GET | `/comments` | Lista todos los comentarios, con su atributo `visible` | — | 200 |
| GET | `/comments/:id` | Obtiene un comentario | — | 200, 400, 404 |
| POST | `/comments` | Comenta un post | `{ descripcion, userId, postId, fecha? }` | 201, 400, 404 |
| PUT | `/comments/:id` | Edita la descripción | `{ descripcion }` | 200, 400, 404 |
| DELETE | `/comments/:id` | Borra un comentario | — | 200, 400, 404 |

## Tags

| Método | Ruta | Descripción | Body | Respuestas |
|---|---|---|---|---|
| GET | `/tags` | Lista los tags | — | 200 |
| GET | `/tags/:id` | Obtiene un tag | — | 200, 400, 404 |
| GET | `/tags/:id/posts` | Posts que tienen ese tag | — | 200, 400, 404 |
| POST | `/tags` | Crea un tag (se guarda en minúsculas) | `{ descripcion }` | 201, 400, 409 |
| PUT | `/tags/:id` | Renombra un tag | `{ descripcion }` | 200, 400, 404, 409 |
| DELETE | `/tags/:id` | Borra un tag (y lo quita de los posts) | — | 200, 400, 404 |

## Otros

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api-docs` | Documentación Swagger |
| GET | `/uploads/:archivo` | Imágenes subidas |
| * | cualquier otra | 404 en JSON: `{ "message": "No existe la ruta ..." }` |

# Pruebas

## Colección Postman / Newman

[`src/docs/unahur-api-collection.json`](./src/docs/unahur-api-collection.json) cubre todos los endpoints, incluidos los casos de error, y cada request verifica el código HTTP y la respuesta. Se corre con [Newman](https://www.npmjs.com/package/newman), que ya viene como dependencia de desarrollo.

1. Con MongoDB levantado, arrancar la API en una terminal: `npm run dev`
2. En otra terminal, **desde la raíz del proyecto** (las pruebas de subida usan los archivos de [`src/docs/test-assets/`](./src/docs/test-assets)):

   ```bash
   npm test
   ```

Al terminar, Newman muestra un resumen de requests y aserciones. Si alguna falla, el comando termina con código de error.

Por defecto apunta a `http://localhost:3000` (variable `baseUrl`). Si la API corre en otro puerto:

```bash
npm test -- --env-var baseUrl=http://localhost:4000
```

> Las pruebas crean datos en la base. Para no mezclarlos con los tuyos, se puede levantar la API contra otra base cambiando solo el nombre al final de `MONGODB_URI`:
> ```bash
> MONGODB_URI=mongodb://127.0.0.1:27017/unahur_test PORT=4000 npm run dev
> npm test -- --env-var baseUrl=http://localhost:4000
> ```
> En PowerShell: `$env:MONGODB_URI="mongodb://127.0.0.1:27017/unahur_test"; $env:PORT=4000; npm run dev`

También se puede importar en Postman (**Import** → el archivo, y después **Run collection**), Insomnia o Bruno.

## Tests unitarios

```bash
npm run test:unit
```

Usan el test runner de Node (`node:test`) y **no necesitan MongoDB**: prueban los middlewares, los schemas de Joi, el manejo de errores, el filtrado de comentarios y que Swagger documente exactamente las rutas que existen.
