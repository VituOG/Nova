import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';
import api from '../services/api';

export default function HomeScreen() {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [systemStats, setSystemStats] = useState({
    cpu: 78,
    ram: 4.2,
    storage: 64.5,
  });

  // Carregar métricas do sistema ao montar o componente
  useEffect(() => {
    loadSystemMetrics();
  }, []);

  const loadSystemMetrics = async () => {
    try {
      setIsLoading(true);
      const response = await api.getSystemMetrics();
      
      if (response.success) {
        const metrics = response.data;
        setSystemStats({
          cpu: metrics.cpu,
          ram: parseFloat(metrics.ram.used),
          storage: parseFloat(metrics.storage.used),
        });
      }
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as métricas do sistema');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptimize = async () => {
    try {
      setIsOptimizing(true);
      
      const response = await api.optimizeSystem();
      
      if (response.success) {
        const results = response.data;
        
        // Atualizar métricas após otimização
        setSystemStats(prev => ({
          cpu: Math.max(30, prev.cpu - results.cpuGain),
          ram: parseFloat(Math.max(1.0, prev.ram - parseFloat(results.ramGain)).toFixed(1)),
          storage: parseFloat(Math.max(50, prev.storage - parseFloat(results.storageGain)).toFixed(1)),
        }));
        
        Alert.alert(
          'Otimização Concluída!',
          `+${results.cpuGain}% de RAM livre\n+${results.ramGain}GB de memória liberada\n+${results.storageGain}GB de armazenamento liberado\n\n${results.appsClosed} apps fechados\n${results.cacheCleared}MB de cache limpo`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Erro ao otimizar:', error);
      Alert.alert('Erro', error.message || 'Não foi possível otimizar o sistema');
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>PulseX</Text>
          <Text style={styles.subtitle}>Status do Sistema</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando métricas...</Text>
          </View>
        ) : (
          <View style={styles.metricsContainer}>
            <View style={styles.metricCard}>
              <Ionicons name="hardware-chip" size={28} color={colors.primary} />
              <Text style={styles.metricValue}>{systemStats.cpu}%</Text>
              <Text style={styles.metricLabel}>CPU</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${systemStats.cpu}%`, backgroundColor: colors.primary }
                  ]} 
                />
              </View>
            </View>

            <View style={styles.metricCard}>
              <Ionicons name="speedometer" size={28} color={colors.secondary} />
              <Text style={styles.metricValue}>{systemStats.ram} GB</Text>
              <Text style={styles.metricLabel}>RAM</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${(systemStats.ram / 6) * 100}%`, backgroundColor: colors.secondary }
                  ]} 
                />
              </View>
            </View>

            <View style={styles.metricCard}>
              <Ionicons name="server" size={28} color={colors.tertiary} />
              <Text style={styles.metricValue}>{systemStats.storage} GB</Text>
              <Text style={styles.metricLabel}>Armazenamento</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${(systemStats.storage / 128) * 100}%`, backgroundColor: colors.tertiary }
                  ]} 
                />
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.optimizeButton}
          onPress={handleOptimize}
          disabled={isOptimizing}
          activeOpacity={0.8}
        >
          {isOptimizing ? (
            <>
              <ActivityIndicator color={colors.textWhite} size="small" />
              <Text style={styles.optimizeButtonText}>Otimizando...</Text>
            </>
          ) : (
            <>
              <Ionicons name="flash" size={24} color={colors.textWhite} />
              <Text style={styles.optimizeButtonText}>Otimizar Agora</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          
          <TouchableOpacity style={styles.quickActionCard}>
            <Ionicons name="trash" size={24} color={colors.primary} />
            <View style={styles.quickActionContent}>
              <Text style={styles.quickActionTitle}>Limpar Cache</Text>
              <Text style={styles.quickActionDesc}>Remover arquivos temporários</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickActionCard}>
            <Ionicons name="close-circle" size={24} color={colors.secondary} />
            <View style={styles.quickActionContent}>
              <Text style={styles.quickActionTitle}>Fechar Apps Pesados</Text>
              <Text style={styles.quickActionDesc}>Liberar memória RAM</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 100,
    zIndex: 1,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    ...globalStyles.titleLarge,
    fontSize: 42,
    marginBottom: 8,
  },
  subtitle: {
    ...globalStyles.subtitle,
    fontSize: 18,
  },
  metricsContainer: {
    marginBottom: 24,
    gap: 16,
  },
  metricCard: {
    ...globalStyles.card,
    padding: 20,
  },
  metricValue: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  optimizeButton: {
    ...globalStyles.button,
    ...globalStyles.buttonPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
    paddingVertical: 18,
  },
  optimizeButtonText: {
    ...globalStyles.buttonText,
    fontSize: 18,
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  quickActionCard: {
    ...globalStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  quickActionContent: {
    flex: 1,
    marginLeft: 16,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  quickActionDesc: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
  },
});

