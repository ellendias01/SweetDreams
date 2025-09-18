// routes/tweets.js (atualizado para SQLite)
const express = require('express');
const { Op } = require('sequelize');
const Tweet = require('../models/Tweet');
const User = require('../models/User');
const TweetLike = require('../models/TweetLike');
const { protect } = require('./auth');

const router = express.Router();

// Aplicar middleware de proteção a todas as rotas
router.use(protect);

// Criar tweet
router.post('/', async (req, res) => {
  try {
    const { content } = req.body;
    
    const tweet = await Tweet.create({
      content,
      user_id: req.user.id
    });
    
    // Carregar dados do usuário
    const tweetWithUser = await Tweet.findByPk(tweet.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'name']
      }]
    });
    
    res.status(201).json({
      status: 'success',
      data: { tweet: tweetWithUser }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar tweet', error: error.message });
  }
});

// Obter todos os tweets (com paginação)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const { count, rows: tweets } = await Tweet.findAndCountAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'name']
      }],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    res.status(200).json({
      status: 'success',
      results: tweets.length,
      data: { tweets },
      pagination: {
        current: page,
        pages: Math.ceil(count / limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar tweets', error: error.message });
  }
});

// Obter tweets de um usuário específico
router.get('/user/:userId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const { count, rows: tweets } = await Tweet.findAndCountAll({
      where: { user_id: req.params.userId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'name']
      }],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    res.status(200).json({
      status: 'success',
      results: tweets.length,
      data: { tweets },
      pagination: {
        current: page,
        pages: Math.ceil(count / limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar tweets', error: error.message });
  }
});

// Curtir/Descurtir tweet
router.post('/:id/like', async (req, res) => {
  try {
    const tweetId = req.params.id;
    const userId = req.user.id;
    
    // Verificar se tweet existe
    const tweet = await Tweet.findByPk(tweetId);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet não encontrado' });
    }
    
    // Verificar se já curtiu
    const existingLike = await TweetLike.findOne({
      where: { user_id: userId, tweet_id: tweetId }
    });
    
    if (existingLike) {
      // Remover like
      await TweetLike.destroy({
        where: { user_id: userId, tweet_id: tweetId }
      });
    } else {
      // Adicionar like
      await TweetLike.create({
        user_id: userId,
        tweet_id: tweetId
      });
    }
    
    // Buscar tweet atualizado
    const updatedTweet = await Tweet.findByPk(tweetId, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'name']
        },
        {
          model: User,
          as: 'likes',
          attributes: ['id'],
          through: { attributes: [] }
        }
      ]
    });
    
    res.status(200).json({
      status: 'success',
      data: { 
        tweet: updatedTweet,
        liked: !existingLike
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao curtir tweet', error: error.message });
  }
});

// Excluir tweet
router.delete('/:id', async (req, res) => {
  try {
    const tweet = await Tweet.findByPk(req.params.id);
    
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet não encontrado' });
    }
    
    // Verificar se o usuário é o dono do tweet
    if (tweet.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Você não tem permissão para excluir este tweet' });
    }
    
    await Tweet.destroy({ where: { id: req.params.id } });
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao excluir tweet', error: error.message });
  }
});

module.exports = router;