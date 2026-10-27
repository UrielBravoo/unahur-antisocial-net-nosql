'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Post extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Post.belongsTo(models.User,{
        foreignKey:"userId",
        as:"user"
      });

      Post.hasMany(models.Post_images,{
        foreignKey:"postId",
        as:"images",
        onDelete:"CASCADE",
        hooks: true
      })

      Post.hasMany(models.Comment, {
        foreignKey: "postId",
        as: "comments",
        onDelete:"CASCADE",
        hooks: true
      });
      
      Post.belongsToMany(models.Tag, {
        through: models.PostTag,
        foreignKey: 'postId',
        otherKey: 'tagId',
        as: {
          singular: "tag",
          plural: "tags",
        }
      });


      
    }
  }
  Post.init({
    postId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    descripcion: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fecha: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
    
  }, {
    sequelize,
    modelName: 'Post',
  });
  return Post;
};