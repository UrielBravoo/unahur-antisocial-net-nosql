'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Post_images extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Post_images.belongsTo(models.Post,{
        foreignKey:"postId",
        as:"post"
      })
      

    }
  }
  Post_images.init({
    post_imagesId:{
      type:DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement:true
    },
    image_url: {
      type:DataTypes.STRING,
      allowNull:false
    },
    postId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Post_images',
  });
  return Post_images;
};