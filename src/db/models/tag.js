const mongoose = require('mongoose');
const { opcionesJSON } = require('../transformarId');

const tagSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, unique: true, trim: true, lowercase: true }
}, {
  timestamps: true,
  id: false,
  toJSON: opcionesJSON('tagId')
});

module.exports = mongoose.model('Tag', tagSchema);
