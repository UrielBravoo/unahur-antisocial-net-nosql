const mongoose = require('mongoose');
const { opcionesJSON } = require('../transformarId');

// Solo se guarda a quién sigue cada usuario (`following`). Los seguidores de un usuario se
// obtienen buscando a quienes lo tienen en su `following`, así no hay dos arrays que mantener
// sincronizados (MongoDB standalone no tiene transacciones multi-documento).
const userSchema = new mongoose.Schema({
  nickName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, {
  timestamps: true,
  id: false,
  toJSON: opcionesJSON('userId', ['following'])
});

userSchema.index({ following: 1 });

userSchema.index(
  { nickName: 1 },
  { unique: true, collation: { locale: 'es', strength: 2 } }
);

// Posts y comentarios del usuario: se traen con populate, no se guardan en el usuario
userSchema.virtual('posts', { ref: 'Post', localField: '_id', foreignField: 'userId' });
userSchema.virtual('comments', { ref: 'Comment', localField: '_id', foreignField: 'userId' });

module.exports = mongoose.model('User', userSchema);
