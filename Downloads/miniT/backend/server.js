// server.js (atualizado para SQLite)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sequelize = require('./config/database');
const { initAssociations } = require('./models/associations');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Importar modelos
const User = require('./models/User');
const Tweet = require('./models/Tweet');
const Analytics = require('./models/Analytics');
const TweetLike = require('./models/TweetLike');
const TweetRetweet = require('./models/TweetRetweet');

// Configurar associações
initAssociations();

// Rotas
app.use('/api/auth', require('./routes/auth').router);
app.use('/api/tweets', require('./routes/tweets'));
app.use('/api/analytics', require('./routes/analytics'));

// Rota health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Sincronizar banco de dados e iniciar servidor
sequelize.sync({ force: false }) // Use { force: true } apenas em desenvolvimento para recriar tabelas
  .then(() => {
    console.log('Banco de dados sincronizado');
    app.listen(PORT, () => console.log(`Server rodando na porta ${PORT}`));
  })
  .catch(err => {
    console.error('Erro ao sincronizar banco de dados:', err);
    process.exit(1);
  });

module.exports = app;