import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const HomeScreen = ({ navigation }) => {
  const [tweets, setTweets] = useState([]);
  const { trackPageView, trackRenderTime, trackButtonClick } = useAnalytics();

  useEffect(() => {
    // Track page view and render time
    trackPageView('Home');
    const startTime = Date.now();
    
    // Simulate data loading
    loadTweets();
    
    const renderTime = Date.now() - startTime;
    trackRenderTime('Home', renderTime);
  }, []);

  const loadTweets = async () => {
    // Simulate API call
    const mockTweets = [
      { id: 1, user: 'João', content: 'Meu primeiro tweet!', likes: 5 },
      { id: 2, user: 'Maria', content: 'Amo React Native!', likes: 12 },
      { id: 3, user: 'Pedro', content: 'Testando meu mini Twitter', likes: 3 },
    ];
    setTweets(mockTweets);
  };

  const handleLike = (tweetId) => {
    trackButtonClick('like_button');
    // Logic to like a tweet
  };

  const renderTweet = ({ item }) => (
    <View style={styles.tweet}>
      <Text style={styles.user}>{item.user}</Text>
      <Text style={styles.content}>{item.content}</Text>
      <TouchableOpacity onPress={() => handleLike(item.id)}>
        <Text style={styles.like}>Curtir ({item.likes})</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mini Twitter</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Analytics')}>
          <Text style={styles.analyticsLink}>Métricas</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={tweets}
        renderItem={renderTweet}
        keyExtractor={item => item.id.toString()}
      />
      
      <TouchableOpacity 
        style={styles.newTweetButton}
        onPress={() => {
          trackButtonClick('new_tweet_button');
          navigation.navigate('Tweet');
        }}
      >
        <Text style={styles.newTweetText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1DA1F2',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  analyticsLink: {
    color: 'white',
    fontSize: 16,
  },
  tweet: {
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  user: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  content: {
    marginBottom: 8,
  },
  like: {
    color: '#1DA1F2',
  },
  newTweetButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1DA1F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newTweetText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default HomeScreen;