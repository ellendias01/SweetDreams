// routes/analytics.js (atualizado para SQLite)
const express = require('express');
const { Op, Sequelize } = require('sequelize');
const Analytics = require('../models/Analytics');
const { protect } = require('./auth');

const router = express.Router();

// Rota para receber dados de analytics
router.post('/track', protect, async (req, res) => {
  try {
    const { eventType, element, value, timestamp, userId } = req.body;
    
    await Analytics.create({
      event_type: eventType,
      element,
      value: typeof value === 'object' ? JSON.stringify(value) : value,
      user_id: userId || req.user.id,
      created_at: timestamp || new Date()
    });
    
    res.status(201).json({ message: 'Evento salvo' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao salvar evento', error: error.message });
  }
});

// Rota simples para obter métricas agregadas
router.get('/metrics', protect, async (req, res) => {
  try {
    const pageAccess = await Analytics.findAll({
      attributes: [
        'element',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      where: { event_type: 'page_view' },
      group: ['element'],
      order: [[Sequelize.literal('count'), 'DESC']],
      raw: true
    });
    
    res.json({ pageAccess });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar métricas', error: error.message });
  }
});

// Endpoint para métricas com filtro de data
router.get('/metrics/advanced', protect, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let whereCondition = {};
    if (startDate && endDate) {
      whereCondition.created_at = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    
    const pageAccess = await Analytics.findAll({
      attributes: [
        'element',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      where: { ...whereCondition, event_type: 'page_view' },
      group: ['element'],
      order: [[Sequelize.literal('count'), 'DESC']],
      raw: true
    });
    
    const renderTime = await Analytics.findAll({
      attributes: [
        'element',
        [Sequelize.fn('AVG', Sequelize.col('value')), 'avgTime']
      ],
      where: { ...whereCondition, event_type: 'render_time' },
      group: ['element'],
      order: [[Sequelize.literal('avgTime'), 'DESC']],
      raw: true
    });
    
    const buttonClicks = await Analytics.findAll({
      attributes: [
        'element',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      where: { ...whereCondition, event_type: 'button_click' },
      group: ['element'],
      order: [[Sequelize.literal('count'), 'DESC']],
      raw: true
    });
    
    res.json({ 
      pageAccess, 
      renderTime: renderTime.map(item => ({ 
        ...item, 
        avgTime: parseFloat(item.avgTime) 
      })), 
      buttonClicks 
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar métricas', error: error.message });
  }
});

module.exports = router;