'use strict';
const {
  Model
} = require('sequelize');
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
    }
  }, {
    sequelize,
    modelName: 'Comment',
  });
  return Comment;
};