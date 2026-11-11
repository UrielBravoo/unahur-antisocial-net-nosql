// Carga datos de ejemplo para mostrar la API sin armar todo a mano.
//   npm run seed
// ATENCIÓN: borra los usuarios, posts, comentarios y tags de la base configurada en MONGODB_URI
// antes de insertar los datos de ejemplo. No toca otras colecciones ni la carpeta uploads/.
const mongoose = require("mongoose");
const config = require("../config");
const { User, Post, Comment, Tag } = require("./models");

const haceMeses = (meses) => {
  const fecha = new Date();
  fecha.setMonth(fecha.getMonth() - meses);
  return fecha;
};

const haceDias = (dias) => new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

const poblar = async () => {
  await Promise.all([User.deleteMany({}), Post.deleteMany({}), Comment.deleteMany({}), Tag.deleteMany({})]);
  // Crea los índices únicos (nickName, email, tag) aunque la base esté vacía
  await Promise.all([User.syncIndexes(), Tag.syncIndexes(), Post.syncIndexes(), Comment.syncIndexes()]);

  // ── Usuarios ──
  const [ana, beto, carla, dani] = await User.create([
    { nickName: "ana_dev", email: "ana@example.com" },
    { nickName: "beto_code", email: "beto@example.com" },
    { nickName: "carla_ux", email: "carla@example.com" },
    { nickName: "dani_ops", email: "dani@example.com" },
  ]);

  // ── Seguidores ── (cada usuario guarda a quiénes sigue)
  ana.following = [beto._id, carla._id];
  beto.following = [ana._id];
  carla.following = [ana._id, beto._id, dani._id];
  await Promise.all([ana.save(), beto.save(), carla.save()]);

  // ── Tags ──
  const [javascript, mongodb, node, unahur] = await Tag.create([
    { descripcion: "javascript" },
    { descripcion: "mongodb" },
    { descripcion: "node" },
    { descripcion: "unahur" },
  ]);

  // ── Posts ── (las imágenes van embebidas; los tags, referenciados)
  const [post1, post2, post3, post4] = await Post.create([
    {
      descripcion: "Arrancamos el TP2: migrando la API de Sequelize a MongoDB",
      userId: ana._id,
      fecha: haceDias(20),
      images: [{ url: "https://picsum.photos/id/1/600/400" }],
      tags: [mongodb._id, node._id, unahur._id],
    },
    {
      descripcion: "¿Embeber o referenciar? Esa es la cuestión",
      userId: beto._id,
      fecha: haceDias(10),
      tags: [mongodb._id],
    },
    {
      descripcion: "Mi setup para programar en JavaScript",
      userId: carla._id,
      fecha: haceDias(3),
      images: [
        { url: "https://picsum.photos/id/2/600/400" },
        { url: "https://picsum.photos/id/3/600/400" },
      ],
      tags: [javascript._id, node._id],
    },
    {
      descripcion: "Post viejito, con comentarios de hace años",
      userId: dani._id,
      fecha: new Date("2020-03-15"),
      tags: [unahur._id],
    },
  ]);

  // ── Comentarios ── (algunos con más de COMMENT_MAX_MONTHS meses: no se ven en GET /posts/:id)
  await Comment.create([
    { descripcion: "¡Buenísimo, éxitos con la migración!", userId: beto._id, postId: post1._id, fecha: haceDias(19) },
    { descripcion: "Yo usé populate para el autor", userId: carla._id, postId: post1._id, fecha: haceDias(18) },
    { descripcion: "Embebí las imágenes y referencié los comentarios", userId: ana._id, postId: post2._id, fecha: haceDias(9) },
    { descripcion: "Depende de cómo se consulte", userId: dani._id, postId: post2._id, fecha: haceDias(8) },
    { descripcion: "¡Qué lindo escritorio!", userId: ana._id, postId: post3._id, fecha: haceDias(2) },
    { descripcion: "Comentario reciente en un post viejo", userId: carla._id, postId: post4._id, fecha: haceDias(1) },
    { descripcion: "Comentario de 2020 (oculto)", userId: ana._id, postId: post4._id, fecha: new Date("2020-03-16") },
    {
      descripcion: `Comentario de hace ${config.commentMaxMonths + 1} meses (oculto)`,
      userId: beto._id,
      postId: post4._id,
      fecha: haceMeses(config.commentMaxMonths + 1),
    },
  ]);

  return { usuarios: [ana, beto, carla, dani], posts: [post1, post2, post3, post4] };
};

const main = async () => {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log(`Conectado a ${mongoose.connection.host}/${mongoose.connection.name}`);

    const { usuarios, posts } = await poblar();

    console.log("\nDatos de ejemplo cargados:");
    console.log(`  ${usuarios.length} usuarios, ${posts.length} posts, 4 tags, 8 comentarios (2 ocultos por antigüedad)`);
    console.log("\nIds para probar:");
    usuarios.forEach((u) => console.log(`  userId ${u._id}  ${u.nickName}`));
    posts.forEach((p) => console.log(`  postId ${p._id}  ${p.descripcion}`));
    console.log(`\nEj.: GET http://localhost:${config.port}/posts/${posts[3]._id} (muestra solo 1 de sus 3 comentarios)`);
  } catch (error) {
    console.error("No se pudieron cargar los datos de ejemplo:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

if (require.main === module) {
  main();
}

module.exports = { poblar };
