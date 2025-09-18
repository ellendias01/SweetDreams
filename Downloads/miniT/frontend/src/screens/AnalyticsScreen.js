import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAnalytics } from '../../contexts/AnalyticsContext';
import { getMetrics } from '../services/analyticsService';
const AnalyticsScreen = () => {
  const [metrics, setMetrics] = useState({});
  const { metrics: localMetrics } = useAnalytics();

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const today = new Date();
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      const data = await getMetrics(
        weekAgo.toISOString(),
        today.toISOString()
      );
      setMetrics(data);
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dashboard de Métricas</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Páginas Mais Acessadas</Text>
        {metrics.pageAccess && metrics.pageAccess.length > 0 ? (
          metrics.pageAccess.map((page, index) => (
            <View key={index} style={styles.metricItem}>
              <Text style={styles.metricText}>
                {page.element}: {page.count} acessos
              </Text>

            </View>
          ))
        ) : (
          <Text>Nenhum dado disponível</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tempo de Renderização</Text>
        {metrics.renderTime && metrics.renderTime.length > 0 ? (
          metrics.renderTime.map((page, index) => (
            <View key={index} style={styles.metricItem}>
              <Text style={styles.metricText}>
                {page.element}: {Number(page.avgTime).toFixed(2)}ms
              </Text>

            </View>
          ))
        ) : (
          <Text>Nenhum dado disponível</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Botões Mais Clicados</Text>
        {metrics.buttonClicks && metrics.buttonClicks.length > 0 ? (
          metrics.buttonClicks.map((button, index) => (
            <View key={index} style={styles.metricItem}>
              <Text style={styles.metricText}>{button._id}: {button.count} cliques</Text>
            </View>
          ))
        ) : (
          <Text>Nenhum dado disponível</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Métricas Locais (App)</Text>
        <Text>Páginas visualizadas: {JSON.stringify(localMetrics.pageViews, null, 2)}</Text>
        <Text>Tempos de renderização: {JSON.stringify(localMetrics.renderTimes, null, 2)}</Text>
        <Text>Botões clicados: {JSON.stringify(localMetrics.buttonClicks, null, 2)}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  metricItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  metricText: {
    fontSize: 16,
  },
});

export default AnalyticsScreen;