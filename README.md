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

# Configuración

Toda la configuración se hace con **variables de entorno**. Se pueden definir en un archivo `.env` en la raíz del proyecto (se carga automáticamente con `dotenv`):

```bash
cp .env.example .env
```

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
