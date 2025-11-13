import { auth } from '../config/firebase';

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://seu-backend-producao.com/api'; // Altere para sua URL de produção

class ApiService {
  // Obter token de autenticação
  async getAuthToken() {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('Usuário não autenticado');
      }
      return await user.getIdToken();
    } catch (error) {
      console.error('Erro ao obter token:', error);
      throw error;
    }
  }

  // Fazer requisição autenticada
  async makeRequest(endpoint, options = {}) {
    try {
      const token = await this.getAuthToken();
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro na requisição');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  // Sistema - Obter métricas
  async getSystemMetrics() {
    return this.makeRequest('/system/metrics');
  }

  // Sistema - Otimizar
  async optimizeSystem() {
    return this.makeRequest('/system/optimize', {
      method: 'POST',
    });
  }

  // Sistema - Histórico
  async getOptimizationHistory() {
    return this.makeRequest('/system/history');
  }

  // Apps - Listar apps pesados
  async getHeavyApps() {
    return this.makeRequest('/apps/heavy');
  }

  // Apps - Limpar cache
  async clearAppCache(appId) {
    return this.makeRequest(`/apps/${appId}/clear-cache`, {
      method: 'POST',
    });
  }

  // Apps - Obter informações do app
  async getAppInfo(appId) {
    return this.makeRequest(`/apps/${appId}`);
  }

  // Auth - Verificar autenticação
  async verifyAuth() {
    return this.makeRequest('/auth/verify');
  }
}

export default new ApiService();

