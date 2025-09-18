// screens/ProfileScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';

import {getCurrentUser} from '../services/authService';
import { getUserTweets, deleteTweet } from '../services/tweetService';
import { useAnalytics } from '../../contexts/AnalyticsContext';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { trackPageView, trackButtonClick } = useAnalytics();

  useEffect(() => {
    trackPageView('Profile');
    loadUserData();
    loadTweets();
  }, []);

  const loadUserData = () => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  };

  const loadTweets = async () => {
    try {
      setRefreshing(true);
      const response = await getUserTweets(user?.id, 1, 20);
      setTweets(response.data.tweets);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os tweets');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDeleteTweet = async (tweetId) => {
    trackButtonClick('delete_tweet_button');
    
    Alert.alert(
      'Excluir Tweet',
      'Tem certeza que deseja excluir este tweet?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTweet(tweetId);
              setTweets(tweets.filter(tweet => tweet._id !== tweetId));
              Alert.alert('Sucesso', 'Tweet excluído com sucesso');
            } catch (error) {
              Alert.alert('Erro', error.message);
            }
          }
        }
      ]
    );
  };

  const renderTweet = ({ item }) => (
    <View style={styles.tweet}>
      <Text style={styles.tweetContent}>{item.content}</Text>
      <Text style={styles.tweetDate}>
        {new Date(item.createdAt).toLocaleDateString('pt-BR')}
      </Text>
      <TouchableOpacity
        onPress={() => handleDeleteTweet(item._id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>Excluir</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.username}>@{user?.username}</Text>
        <Text style={styles.name}>{user?.name}</Text>
      </View>

      <Text style={styles.sectionTitle}>Meus Tweets</Text>
      
      <FlatList
        data={tweets}
        renderItem={renderTweet}
        keyExtractor={item => item._id}
        refreshing={refreshing}
        onRefresh={loadTweets}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Você ainda não publicou nenhum tweet</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4
  },
  name: {
    fontSize: 16,
    color: '#657786'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12
  },
  tweet: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2
  },
  tweetContent: {
    fontSize: 16,
    marginBottom: 8
  },
  tweetDate: {
    fontSize: 12,
    color: '#657786',
    marginBottom: 8
  },
  deleteButton: {
    alignSelf: 'flex-end'
  },
  deleteText: {
    color: '#E0245E'
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#657786'
  }
});