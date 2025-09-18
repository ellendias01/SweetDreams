// models/TweetRetweet.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TweetRetweet = sequelize.define('TweetRetweet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  tweet_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'tweets',
      key: 'id'
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'tweet_retweets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'tweet_id']
    }
  ]
});

module.exports = TweetRetweet;