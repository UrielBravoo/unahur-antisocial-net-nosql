
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  images: [{ type: String }],
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);