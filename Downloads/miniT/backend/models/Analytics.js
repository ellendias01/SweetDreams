// models/Analytics.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Analytics = sequelize.define('Analytics', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  event_type: {
    type: DataTypes.STRING,
    allowNull: false
  },
  element: {
    type: DataTypes.STRING
  },
  value: {
    type: DataTypes.TEXT
  },
  user_id: {
    type: DataTypes.STRING
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'analytics',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = Analytics;