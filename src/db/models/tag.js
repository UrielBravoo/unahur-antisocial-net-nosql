
const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Tag', tagSchema);