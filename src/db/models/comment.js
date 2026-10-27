
const mongoose = require('mongoose');
const { commentMaxMonths } = require('../../config');

const commentSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

//determina si el comentario es visible según commentMaxMonths
commentSchema.virtual('visible').get(function() {
  if (!this.fecha) return true;
  const limite = new Date();
  limite.setMonth(limite.getMonth() - commentMaxMonths);
  return new Date(this.fecha) >= limite;
});

module.exports = mongoose.model('Comment', commentSchema);