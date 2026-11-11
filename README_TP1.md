> **Nota:** este es el README del TP1 (versión con Sequelize y SQLite), que se conserva como referencia. Para el TP2 (MongoDB) ver el [README](./README.md).

# Red Anti-Social

Se solicita el modelado y desarrollo del backend de una red social llamada **“UnaHur Anti-Social Net”**, inspirada en plataformas populares donde los usuarios publican contenido y reciben comentarios sobre él.

![Imagen](./assets/ANTI-SOCIALNET.jpeg)

# Contexto del Proyecto

En una primera reunión con los sponsors se definió el alcance de un **MVP (Producto Mínimo Viable)**. Lo que sigue es lo que ellos pidieron: **cómo resolverlo es decisión del equipo**.

- Un usuario registrado puede hacer publicaciones. Toda publicación tiene **obligatoriamente una descripción** y, opcionalmente, **una o más imágenes**. Las imágenes se pueden agregar o quitar después de publicado el post.
- Las publicaciones pueden recibir **comentarios** de otros usuarios.
- Las publicaciones pueden tener **etiquetas (tags)**, y una misma etiqueta puede aparecer en muchas publicaciones.
- Los **comentarios con más de X meses de antigüedad no deben mostrarse** al consultar un post. X tiene que ser configurable sin tocar el código. Si un comentario está visible o no **no se guarda en la base**: se calcula con un **atributo virtual** de Sequelize.

# Entidades

Los sponsors usan estos nombres para hablar del dominio. Respetenlos en el modelo:

- **User**: usuario registrado. Se identifica por su `nickName`, que no se puede repetir.
- **Post**: publicación que hace un usuario en una fecha determinada.
- **Post_Images**: imágenes asociadas a un post. Para el MVP alcanza con guardar la **URL** de la imagen.
- **Comment**: comentario de un usuario sobre un post, hecho en una fecha determinada.
- **Tag**: etiqueta que se le puede asignar a un post.

Los atributos, las relaciones, las claves y las restricciones las definen ustedes a partir de los requerimientos. Tienen que poder justificar cada decisión.

# Stack obligatorio

- **Node.js** con **Express**.
- Base de datos **relacional**, accedida **exclusivamente con Sequelize** (modelos y asociaciones). No se aceptan consultas SQL escritas a mano ni persistencia en memoria o archivos.
- Validación de los datos de entrada con **Joi**, aplicada a través de **middlewares** de Express.

# Qué se espera

- Un **DER** que refleje el modelo de datos.
- Una **API REST** que permita operar sobre todas las entidades y sobre las relaciones entre ellas.
- **Validaciones** que garanticen la integridad de los datos: que no entren datos inválidos (schemas de Joi en middlewares) y que las relaciones sean consistentes (por ejemplo, no comentar un post que no existe). Ante un error, la API tiene que responder con un código HTTP adecuado y un mensaje claro.
- Poder **cambiar de motor de base de datos** solo con configuración e instalación de dependencias, sin modificar el código.
- Que el **puerto** y demás parámetros (incluido el de los X meses) se configuren mediante **variables de entorno**.
- Un README con las instrucciones para levantar el proyecto desde cero.

# Documentación y pruebas: a investigar

Estos dos puntos **no se van a ver en clase**. Parte del trabajo es investigar por su cuenta qué son, para qué sirven y cómo se integran al proyecto.

- **Swagger / OpenAPI**: la API tiene que estar documentada con una especificación en formato **YAML** que cubra **todos** los endpoints, con sus parámetros, cuerpos de request, respuestas y códigos de error. La documentación tiene que poder consultarse desde el propio servidor.
- **Colecciones de prueba**: entregar una colección (Postman, Insomnia, Bruno, Thunder Client o la herramienta que elijan) que permita probar todos los endpoints, incluyendo casos de error.

# Bonus

Los bonus **tampoco se ven en clase**. Requieren investigar por su cuenta más allá de lo pedido para el MVP.

1. Permitir subir las imágenes de un post al servidor y guardarlas en una carpeta del servidor web, en lugar de recibir solo la URL.
2. ¿Cómo modelarían que un usuario pueda **seguir** a otros y a su vez ser seguido por muchos (followers)? Implementarlo.

---

# Cómo levantarlo

Necesitás **Node.js 18 o más** (lo probamos con Node 20). No hace falta instalar ninguna base de datos: por defecto usa SQLite, que es un archivo y se crea solo.

```bash
# 1. Clonar el repo
git clone https://gitea.unahur.edu.ar/Estrategia-de-persistencia-C2-2026/ejercicio-48-grupo-18.git
cd ejercicio-48-grupo-18

# 2. Instalar las dependencias
npm install

# 3. (Opcional) Crear tu .env a partir del ejemplo (en Windows: copy .env.example .env)
cp .env.example .env

# 4. Levantar el servidor
npm run dev
```

Si todo salió bien vas a ver:

```
Servidor ejecutandose en http://localhost:3000
Documentación de la API en http://localhost:3000/api-docs
```

Y listo. Las tablas se crean solas al arrancar (con `sequelize.sync()`), no hay que correr migraciones.

- `npm run dev` levanta con **nodemon**, que reinicia el server cada vez que guardás un cambio.
- `npm start` lo levanta normal, sin reinicios.

### Para probar que anda

- Abrí **http://localhost:3000/api-docs**: ahí está toda la API documentada con Swagger. Cada endpoint tiene un botón **Try it out** para probarlo desde el navegador.
- O corré las pruebas automáticas con `npm test` (más abajo, en [Pruebas](#pruebas)).

### Si algo falla

- **El puerto 3000 está ocupado**: cambiá `PORT` en el `.env`.
- **Errores 500 raros después de bajar cambios**: probablemente cambió algún modelo y tu base local tiene las tablas viejas (`sync()` crea las que faltan pero no modifica las que ya existen). Borrá `src/data/red-anti-social.db` y volvé a levantar; se crea de nuevo vacía.
- **`Cannot find module 'multer'`**: falta correr `npm install`.

# Qué hay en la API

Todo se puede ver con más detalle (bodies, respuestas y errores) en `/api-docs`.

| Recurso | Endpoints |
|---|---|
| **Users** | `GET /users` · `GET /users/:id` · `POST /users` · `PUT /users/:id` · `DELETE /users/:id` |
| **Posts** | `GET /posts` · `GET /posts/:id` · `POST /posts` · `PUT /posts/:id` · `DELETE /posts/:id` |
| **Imágenes de un post** | `POST /posts/:id/images` (por URL) · `POST /posts/:id/images/upload` (subiendo archivos) · `DELETE /posts/:id/images/:imageId` |
| **Tags de un post** | `POST /posts/:id/tags/:tagId` · `DELETE /posts/:id/tags/:tagId` |
| **Comments** | `GET /comments` · `GET /comments/:id` · `POST /comments` · `PUT /comments/:id` · `DELETE /comments/:id` |
| **Tags** | `GET /tags` · `GET /tags/:id` · `GET /tags/:id/posts` · `POST /tags` · `PUT /tags/:id` · `DELETE /tags/:id` |
| **Seguidores** | `POST /users/:id/following/:targetId` · `DELETE /users/:id/following/:targetId` · `GET /users/:id/following` · `GET /users/:id/followers` |

Un ejemplo rápido para arrancar, creando un usuario, un tag y un post con imágenes y ese tag:

```bash
curl -X POST localhost:3000/users -H "Content-Type: application/json" -d '{"nickName":"usr_test_1","email":"usr_test_1@example.com"}'
curl -X POST localhost:3000/tags  -H "Content-Type: application/json" -d '{"descripcion":"javascript"}'
curl -X POST localhost:3000/posts -H "Content-Type: application/json" -d '{"descripcion":"Mi primer post","userId":1,"images":["https://picsum.photos/200"],"tags":[1]}'
curl localhost:3000/posts/1
```

## Algunas decisiones que tomamos

- **Los comentarios viejos no se borran, se ocultan.** Cada comentario tiene un atributo virtual `visible` (no se guarda en la base) que se calcula comparando su fecha con `COMMENT_MAX_MONTHS`. `GET /posts/:id` solo devuelve los visibles; `GET /comments` devuelve todos, con su `visible` para que se vea cuál es cuál.
- **Al crear un comentario se puede mandar una `fecha`** (no puede ser futura). Si no se manda, se usa la actual. Nos sirve para probar lo de los comentarios viejos sin esperar 6 meses.
- **Los tags se guardan en minúsculas y sin espacios**, así "JavaScript" y "javascript" son el mismo tag y no se duplican.
- **Un post se puede crear de una con sus imágenes y tags.** Se guarda todo en una transacción: si algún tag no existe, no se crea nada.
- **PostTag tiene clave primaria compuesta (`postId`, `tagId`)**, así la base misma impide asignar dos veces el mismo tag a un post.
- **Las imágenes se pueden cargar por URL** (`POST /posts/:id/images`, lo que pide el MVP) **o subiendo el archivo** (`POST /posts/:id/images/upload`, bonus). Las dos se guardan en `Post_images`.
- **Validamos en dos niveles**: Joi en middlewares para el formato de los datos (400), y en los controllers que existan las cosas que se referencian, por ejemplo no se puede comentar un post que no existe (404). Duplicados como un tag repetido devuelven 409.

## Bonus implementados

### 1. Subir imágenes al servidor

```bash
curl -X POST localhost:3000/posts/1/images/upload -F "imagenes=@foto.png"
```

- Se manda como `multipart/form-data` en el campo `imagenes`. Usamos multer.
- Se guardan en la carpeta `uploads/` con un nombre que genera el servidor y se pueden ver en `/uploads/<archivo>`.
- En `Post_images.url` se guarda esa ruta (`/uploads/<archivo>`), no hizo falta cambiar el modelo.
- Solo se aceptan jpeg, png, gif y webp (415 si no). También se mira el contenido del archivo y no solo la extensión. Si pesa de más da 413 y si no se manda ninguna imagen da 400.
- Si se borra una imagen, un post o un usuario, también se borran sus archivos de `uploads/`.
- `uploads/` no se sube al repo (está en el `.gitignore`).

### 2. Seguidores

Un usuario puede seguir a muchos y ser seguido por muchos, así que es una relación muchos a muchos de `User` con `User`. Se resuelve con una tabla intermedia `Follow`, parecido a `PostTag`.

- `Follow` tiene `followerId` (quien sigue) y `followedId` (a quien sigue) como clave primaria compuesta, así no se puede seguir dos veces a la misma persona.
- En `User` hay dos asociaciones: `following` (a quiénes sigue) y `followers` (quiénes lo siguen).
- Como no hay login, quién sigue va en la ruta: `POST /users/:id/following/:targetId` es "el usuario `:id` sigue al usuario `:targetId`".

| Endpoint | Qué hace | Errores |
|---|---|---|
| `POST /users/:id/following/:targetId` | Seguir a un usuario | 400 si se sigue a sí mismo, 404 si algún usuario no existe, 409 si ya lo seguía |
| `DELETE /users/:id/following/:targetId` | Dejar de seguirlo | 404 si algún usuario no existe o no lo seguía |
| `GET /users/:id/following` | A quiénes sigue | 404 si el usuario no existe |
| `GET /users/:id/followers` | Quiénes lo siguen | 404 si el usuario no existe |

Que nadie se pueda seguir a sí mismo se valida en el controller.

## Estructura del proyecto

```
src/
├── index.js          # arranca Express, monta las rutas y Swagger
├── config/           # lee las variables de entorno (.env)
├── routes/           # una ruta por recurso (users, posts, comments, tags)
├── middlewares/      # validaciones (Joi, ids) y búsqueda del recurso por id
├── schemas/          # schemas de Joi
├── controllers/      # la lógica de cada endpoint
├── utils/            # funciones auxiliares (archivos subidos)
├── db/
│   ├── config/       # config de Sequelize (sale de config/)
│   ├── models/       # modelos y asociaciones
│   └── migrations/
├── docs/
│   ├── swagger.yaml                  # documentación OpenAPI
│   └── unahur-api-collection.json    # colección de Postman con las pruebas
└── data/             # acá vive el archivo de SQLite
```

# Configuración

Toda la configuración se hace con **variables de entorno**. Se pueden definir en un archivo `.env` en la raíz del proyecto (se carga automáticamente con `dotenv`):

```bash
cp .env.example .env
```

**El `.env` es opcional.** Todas las variables tienen un valor por defecto (ver [`src/config/index.js`](./src/config/index.js)), así que sin `.env` el proyecto arranca igual: puerto 3000, SQLite y 6 meses para los comentarios. El `.env` solo hace falta si querés **cambiar** alguno de esos valores.

**¿Y `DB_USER` / `DB_PASSWORD` vacíos?** Con SQLite está bien que queden vacíos: SQLite no es un servidor sino un archivo (`DB_STORAGE`), así que no hay a qué loguearse. Lo mismo con `DB_NAME`, `DB_HOST` y `DB_PORT`, que se ignoran. Solo hay que completarlos si cambiás a un motor con servidor como MySQL o PostgreSQL (ver [Cambiar de motor de base de datos](#cambiar-de-motor-de-base-de-datos)).

| Variable | Descripción | Default |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `COMMENT_MAX_MONTHS` | Meses de antigüedad a partir de los cuales un comentario no se muestra al consultar un post | `6` |
| `DB_DIALECT` | Motor de base de datos (`sqlite`, `mysql`, `mariadb`, `postgres`, `mssql`) | `sqlite` |
| `DB_STORAGE` | Archivo de la base (solo SQLite) | `./src/data/red-anti-social.db` |
| `DB_NAME` | Nombre de la base | `red_anti_social` |
| `DB_USER` / `DB_PASSWORD` | Credenciales | — |
| `DB_HOST` / `DB_PORT` | Servidor de la base | `localhost` / puerto por defecto del motor |
| `DB_LOGGING` | `true` para loguear las consultas SQL | `false` |
| `UPLOADS_DIR` | Carpeta donde se guardan las imágenes subidas | `uploads` |
| `UPLOAD_MAX_MB` | Tamaño máximo de cada imagen, en MB | `5` |
| `UPLOAD_MAX_FILES` | Máximo de imágenes por subida | `5` |

## Cambiar de motor de base de datos

No hace falta tocar el código. Por ejemplo, para pasar a PostgreSQL:

1. Instalar el driver: `npm install pg pg-hstore`
2. En el `.env`:
   ```
   DB_DIALECT=postgres
   DB_NAME=red_anti_social
   DB_USER=postgres
   DB_PASSWORD=secreto
   DB_HOST=localhost
   DB_PORT=5432
   ```
3. Crear la base (si no existe) y levantar el servidor: `npm run dev`

| Motor | Driver a instalar |
|---|---|
| SQLite | `sqlite3` (ya incluido) |
| MySQL | `mysql2` |
| MariaDB | `mariadb` |
| PostgreSQL | `pg pg-hstore` |
| SQL Server | `tedious` |

# Pruebas

Las pruebas están en una colección de Postman: [`src/docs/unahur-api-collection.json`](./src/docs/unahur-api-collection.json). Cubre todos los endpoints, incluidos los casos de error, y cada request tiene tests que verifican el código HTTP y la respuesta.

## Correrlas por consola con Newman

[Newman](https://www.npmjs.com/package/newman) es el runner de Postman para la línea de comandos. Ya está incluido como dependencia de desarrollo, así que alcanza con `npm install`.

1. Levantar el servidor en una terminal:
   ```bash
   npm run dev
   ```
2. En otra terminal, correr las pruebas:
   ```bash
   npm test
   ```

Al terminar, Newman muestra un resumen con los requests ejecutados y las aserciones que pasaron o fallaron. Si alguna falla, el comando termina con un código de error.

Por defecto las pruebas apuntan a `http://localhost:3000` (variable `baseUrl` de la colección). Si el servidor corre en otro puerto:

```bash
npm test -- --env-var baseUrl=http://localhost:4000
```

> Las pruebas crean usuarios, posts, tags y comentarios en la base. Para no mezclarlos con datos propios, se puede levantar el servidor con una base aparte:
> ```bash
> DB_STORAGE=./src/data/test.db PORT=4000 npm run dev
> npm test -- --env-var baseUrl=http://localhost:4000
> ```
> (En PowerShell: `$env:DB_STORAGE="./src/data/test.db"; $env:PORT=4000; npm run dev`)

## Correrlas desde Postman

1. En Postman, **Import** → seleccionar `src/docs/unahur-api-collection.json`.
2. Con el servidor levantado, clic derecho sobre la colección → **Run collection** → **Run**.

Los requests se ejecutan en orden: la carpeta `00 - Setup` crea los datos de prueba y guarda sus ids en variables que usan las carpetas siguientes.

Las carpetas `08 - Followers` y `09 - Subida de imágenes` crean sus datos y los borran al final. Las de subida usan los archivos de [`src/docs/test-assets/`](./src/docs/test-assets), así que `npm test` hay que correrlo desde la raíz del proyecto.
