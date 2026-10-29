const mongoose = require('mongoose');
const { opcionesJSON } = require('../transformarId');

// Las imágenes van embebidas: solo existen dentro de su post, se leen siempre con él
// y un post tiene pocas. Cada una conserva su _id (imageId) para poder quitarla.
const imagenSchema = new mongoose.Schema({
  url: { type: String, required: true, trim: true }
}, {
  id: false,
  toJSON: opcionesJSON('imageId')
});

const postSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  images: [imagenSchema],
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
}, {
  timestamps: true,
  id: false,
  toJSON: opcionesJSON('postId')
});

postSchema.index({ userId: 1 });
postSchema.index({ tags: 1 });

// Autor y comentarios del post: se traen con populate
postSchema.virtual('user', { ref: 'User', localField: 'userId', foreignField: '_id', justOne: true });
postSchema.virtual('comments', { ref: 'Comment', localField: '_id', foreignField: 'postId' });

module.exports = mongoose.model('Post', postSchema);
