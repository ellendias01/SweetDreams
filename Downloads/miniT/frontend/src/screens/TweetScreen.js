// screens/TweetScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

import {createTweet} from '../services/tweetService';   
import { useAnalytics } from '../../contexts/AnalyticsContext';

export default function TweetScreen({ navigation }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const { trackButtonClick, trackPageView } = useAnalytics();

  React.useEffect(() => {
    trackPageView('CreateTweet');
  }, []);

  const handleTweet = async () => {
    trackButtonClick('create_tweet_button');
    
    if (!content.trim()) {
      Alert.alert('Erro', 'O tweet não pode estar vazio');
      return;
    }

    if (content.length > 280) {
      Alert.alert('Erro', 'O tweet não pode ter mais de 280 caracteres');
      return;
    }

    setLoading(true);
    try {
      await createTweet(content);
      setContent('');
      Alert.alert('Sucesso', 'Tweet publicado com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Novo Tweet</Text>
      
      <TextInput
        style={styles.input}
        placeholder="O que está acontecendo?"
        value={content}
        onChangeText={setContent}
        multiline
        maxLength={280}
        numberOfLines={4}
      />
      
      <Text style={styles.charCount}>
        {content.length}/280 caracteres
      </Text>
      
      <TouchableOpacity 
        style={[styles.button, (!content.trim() || loading) && styles.buttonDisabled]} 
        onPress={handleTweet}
        disabled={!content.trim() || loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Publicando...' : 'Publicar Tweet'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1DA1F2'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    backgroundColor: 'white',
    textAlignVertical: 'top',
    minHeight: 120
  },
  charCount: {
    textAlign: 'right',
    marginBottom: 20,
    color: '#657786'
  },
  button: {
    height: 50,
    backgroundColor: '#1DA1F2',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  buttonDisabled: {
    backgroundColor: '#AAB8C2'
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  }
});