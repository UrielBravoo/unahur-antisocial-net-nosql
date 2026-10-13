'use strict';
const {
  Model
} = require('sequelize');
const { commentMaxMonths } = require('../../config');
module.exports = (sequelize, DataTypes) => {
  class Comment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Comment.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user' }
        );
      Comment.belongsTo(models.Post, {
        foreignKey: 'postId',
        as: 'post' });
    }
  }
  Comment.init({
    commentId:{
      type:DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement: true
    },
    descripcion: {
      type:DataTypes.STRING,
      allowNull:false
    },
    fecha:{
      type:DataTypes.DATE,
      defaultValue:DataTypes.NOW
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    postId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    // No se guarda en la base: se calcula según COMMENT_MAX_MONTHS
    visible: {
      type: DataTypes.VIRTUAL,
      get() {
        const fecha = this.getDataValue('fecha');
        if (!fecha) return true;
        const limite = new Date();
        limite.setMonth(limite.getMonth() - commentMaxMonths);
        return new Date(fecha) >= limite;
      }
    }
  }, {
    sequelize,
    modelName: 'Comment',
  });
  return Comment;
};