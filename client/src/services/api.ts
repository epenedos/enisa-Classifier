import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiClient = {
  // Settings
  getSettings: async () => {
    const response = await axiosInstance.get('/settings');
    return response.data;
  },

  saveCredentials: async (credentials: { clientId: string; clientSecret: string; baseURL: string }) => {
    try {
      console.log('Sending credentials request:', { ...credentials, clientSecret: '[HIDDEN]' });
      const response = await axiosInstance.post('/settings/credentials', credentials);
      console.log('Credentials response:', response.data);
      return response.data;
    } catch (error) {
      console.error('API client error:', error);
      throw error;
    }
  },

  testConnection: async () => {
    const response = await axiosInstance.post('/settings/test');
    return response.data;
  },

  clearCredentials: async () => {
    const response = await axiosInstance.delete('/settings/credentials');
    return response.data;
  },

  // Incidents
  getIncidents: async (params?: { limit?: number; offset?: number; filter?: string; sort?: string }) => {
    const response = await axiosInstance.get('/incidents', { params });
    return response.data;
  },

  getIncident: async (id: string) => {
    const response = await axiosInstance.get(`/incidents/${id}`);
    return response.data;
  },

  classifyIncident: async (id: string, classification: { primary: string; secondary: string; reasoning?: string }) => {
    const response = await axiosInstance.post(`/incidents/${id}/classify`, classification);
    return response.data;
  },

  // Detections
  getDetections: async (params?: { limit?: number; offset?: number; filter?: string; sort?: string }) => {
    const response = await axiosInstance.get('/incidents/detections', { params });
    return response.data;
  },

  // Alerts
  getAlerts: async (params?: { limit?: number; offset?: number; filter?: string }) => {
    const response = await axiosInstance.get('/incidents/alerts', { params });
    return response.data;
  },

  // Taxonomy
  getTaxonomy: async () => {
    const response = await axiosInstance.get('/taxonomy');
    return response.data;
  },

  getTaxonomyCategory: async (category: string) => {
    const response = await axiosInstance.get(`/taxonomy/${category}`);
    return response.data;
  },

  classifyText: async (text: string) => {
    const response = await axiosInstance.post('/taxonomy/classify', { text });
    return response.data;
  },
};