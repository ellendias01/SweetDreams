// models/associations.js
const User = require('./User');
const Tweet = require('./Tweet');
const TweetLike = require('./TweetLike');
const TweetRetweet = require('./TweetRetweet');

function initAssociations() {
  // Associações de User
  User.hasMany(Tweet, { foreignKey: 'user_id', as: 'tweets' });
  User.belongsToMany(Tweet, {
    through: TweetLike,
    foreignKey: 'user_id',
    as: 'likedTweets'
  });
  User.belongsToMany(Tweet, {
    through: TweetRetweet,
    foreignKey: 'user_id',
    as: 'retweetedTweets'
  });

  // Associações de Tweet
  Tweet.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Tweet.belongsToMany(User, {
    through: TweetLike,
    foreignKey: 'tweet_id',
    as: 'likes'
  });
  Tweet.belongsToMany(User, {
    through: TweetRetweet,
    foreignKey: 'tweet_id',
    as: 'retweets'
  });

  // Associações dos modelos de junção
  TweetLike.belongsTo(User, { foreignKey: 'user_id' });
  TweetLike.belongsTo(Tweet, { foreignKey: 'tweet_id' });
  
  TweetRetweet.belongsTo(User, { foreignKey: 'user_id' });
  TweetRetweet.belongsTo(Tweet, { foreignKey: 'tweet_id' });
}

module.exports = { initAssociations };