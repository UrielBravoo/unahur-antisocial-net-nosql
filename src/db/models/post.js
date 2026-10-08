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
        foreignKey:"nickName",
        as:"user"
      });

      Post.hasMany(models.Post_images,{
        foreignKey:"post_imagesId",
        as:"images"
      })
      
    }
  }
  Post.init({
    postId:{
      type:DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement:true
    },
    descripcion: {
      type:DataTypes.STRING,
      allowNull:false
    },
    
  }, {
    sequelize,
    modelName: 'Post',
  });
  return Post;
};