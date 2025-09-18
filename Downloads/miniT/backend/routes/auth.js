// routes/auth.js (atualizado para SQLite)
const express = require('express');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/User');

const router = express.Router();

// Registrar usuário
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, name } = req.body;
    
    // Verificar se usuário já existe
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }]
      }
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        message: 'Usuário já existe com este email ou username' 
      });
    }
    
    // Criar novo usuário
    const newUser = await User.create({ username, email, password, name });
    
    // Gerar token JWT
    const token = jwt.sign(
      { id: newUser.id }, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.status(201).json({
      status: 'success',
      token,
      data: {
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          name: newUser.name
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar usuário', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Verificar se email e password existem
    if (!email || !password) {
      return res.status(400).json({ message: 'Por favor, forneça email e senha' });
    }
    
    // Verificar se usuário existe
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.correctPassword(password))) {
      return res.status(401).json({ message: 'Email ou senha incorretos' });
    }
    
    // Gerar token JWT
    const token = jwt.sign(
      { id: user.id }, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao fazer login', error: error.message });
  }
});

// Middleware de proteção de rotas
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ message: 'Você não está logado. Por favor, faça login para acessar.' });
    }
    
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar se usuário ainda existe
    const currentUser = await User.findByPk(decoded.id);
    if (!currentUser) {
      return res.status(401).json({ message: 'O usuário deste token não existe mais.' });
    }
    
    req.user = currentUser;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Sessão inválida. Por favor, faça login novamente.' });
  }
};

module.exports = { router, protect };