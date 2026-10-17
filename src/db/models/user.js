'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
  
    static associate(models) {
      User.hasMany(models.Post, {
        foreignKey: 'userId',
        as: 'posts',
        onDelete: 'CASCADE',
        hooks:true
      });

      User.hasMany(models.Comment, {
        foreignKey: 'userId',
        as: 'comments',
        onDelete: 'CASCADE',
        hooks:true
      });

  
      User.belongsToMany(models.User, {
        through: models.Follow,
        foreignKey: 'followerId',
        otherKey: 'followedId',
        as: {
          singular: 'followed',
          plural: 'following'
        }
      });

      User.belongsToMany(models.User, {
        through: models.Follow,
        foreignKey: 'followedId',
        otherKey: 'followerId',
        as: {
          singular: 'follower',
          plural: 'followers'
        }
      });
      
    }
  }
  User.init({
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nickName: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};