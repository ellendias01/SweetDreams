// services/tweetService.js
const API_BASE = 'http://localhost:5000/api';

async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  
  options.headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  
  const response = await fetch(url, options);
  
  if (response.status === 401) {
    // Token expirado ou inválido
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Sessão expirada. Por favor, faça login novamente.');
  }
  
  return response;
}

export async function getTweets(page = 1, limit = 10) {
  try {
    const response = await authFetch(`${API_BASE}/tweets?page=${page}&limit=${limit}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Erro ao buscar tweets');
    }
    
    return data;
  } catch (error) {
    console.error('Erro ao buscar tweets:', error);
    throw error;
  }
}

export async function getUserTweets(userId, page = 1, limit = 10) {
  try {
    const response = await authFetch(`${API_BASE}/tweets/user/${userId}?page=${page}&limit=${limit}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Erro ao buscar tweets do usuário');
    }
    
    return data;
  } catch (error) {
    console.error('Erro ao buscar tweets do usuário:', error);
    throw error;
  }
}

export async function createTweet(content) {
  try {
    const response = await authFetch(`${API_BASE}/tweets`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Erro ao criar tweet');
    }
    
    return data;
  } catch (error) {
    console.error('Erro ao criar tweet:', error);
    throw error;
  }
}

export async function likeTweet(tweetId) {
  try {
    const response = await authFetch(`${API_BASE}/tweets/${tweetId}/like`, {
      method: 'POST'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Erro ao curtir tweet');
    }
    
    return data;
  } catch (error) {
    console.error('Erro ao curtir tweet:', error);
    throw error;
  }
}

export async function deleteTweet(tweetId) {
  try {
    const response = await authFetch(`${API_BASE}/tweets/${tweetId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Erro ao excluir tweet');
    }
    
    return { status: 'success' };
  } catch (error) {
    console.error('Erro ao excluir tweet:', error);
    throw error;
  }
}