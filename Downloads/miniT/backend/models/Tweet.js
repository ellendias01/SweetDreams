// models/Tweet.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Tweet = sequelize.define('Tweet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [1, 280]
    }
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'tweets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// Associações
Tweet.associate = function(models) {
  Tweet.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  Tweet.belongsToMany(models.User, {
    through: 'tweet_likes',
    foreignKey: 'tweet_id',
    as: 'likes'
  });
  Tweet.belongsToMany(models.User, {
    through: 'tweet_retweets',
    foreignKey: 'tweet_id',
    as: 'retweets'
  });
};

module.exports = Tweet;