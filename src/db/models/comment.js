const mongoose = require('mongoose');
const config = require('../../config');
const { opcionesJSON } = require('../transformarId');

// Los comentarios van en su propia colección (referencian al post y al usuario): un post
// puede acumular muchos y hay que filtrarlos por fecha.
const commentSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true }
}, {
  timestamps: true,
  id: false,
  toJSON: opcionesJSON('commentId')
});

commentSchema.index({ postId: 1, fecha: -1 });
commentSchema.index({ userId: 1 });

// Fecha a partir de la cual un comentario es visible (hoy menos COMMENT_MAX_MONTHS meses).
// Sirve para filtrar en la consulta: { fecha: { $gte: Comment.fechaLimite() } }
commentSchema.statics.fechaLimite = function () {
  const limite = new Date();
  limite.setMonth(limite.getMonth() - config.commentMaxMonths);
  return limite;
};

// Si el comentario es visible no se guarda: se calcula a partir de su fecha
commentSchema.virtual('visible').get(function () {
  return !this.fecha || this.fecha >= this.constructor.fechaLimite();
});

commentSchema.virtual('user', { ref: 'User', localField: 'userId', foreignField: '_id', justOne: true });

module.exports = mongoose.model('Comment', commentSchema);
