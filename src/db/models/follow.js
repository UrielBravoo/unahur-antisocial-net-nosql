'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Follow extends Model {
    
    static associate(models) {
    
    }
  }
  
  Follow.init({
    // quien sigue
    followerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    // a quien sigue
    followedId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
  }, {
    sequelize,
    modelName: 'Follow',
  });
  return Follow;
};
