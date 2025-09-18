// services/analyticsService.js (atualizado)
const API_BASE = 'http://localhost:5000/api';

export async function trackEvent(eventType, element, value, userId = null) {
  try {
    const token = localStorage.getItem('token');
    const user = userId || (JSON.parse(localStorage.getItem('user') || '{}')).id;
    
    const payload = {
      eventType,
      element,
      value,
      userId: user
    };
    
    await fetch(`${API_BASE}/analytics/track`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Erro ao enviar analytics', err);
  }
}

export async function getMetrics(startDate, endDate) {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(
      `${API_BASE}/analytics/metrics/advanced?startDate=${startDate}&endDate=${endDate}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    if (!response.ok) {
      throw new Error('Erro ao buscar métricas');
    }
    
    return await response.json();
  } catch (err) {
    console.warn('Erro ao buscar métricas', err);
    return {};
  }
}

export async function fetchMetrics() {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE}/analytics/metrics`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Erro ao buscar métricas');
    }
    
    return await response.json();
  } catch (err) {
    console.warn('Erro ao buscar métricas', err);
    return {};
  }
}