import axios, { AxiosError, AxiosInstance } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear token and send user home
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  getCurrentUser: () => apiClient.get('/auth/me'),
};

// Detection APIs
export const detectionAPI = {
  detectImage: (formData: FormData, onUploadProgress?: (progress: number) => void) =>
    apiClient.post('/detection/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent: any) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onUploadProgress(percentCompleted);
        }
      },
    }),
  detectVideo: (formData: FormData, onUploadProgress?: (progress: number) => void) =>
    apiClient.post('/detection/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent: any) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onUploadProgress(percentCompleted);
        }
      },
    }),
  detectRealtime: (frameData: any) =>
    apiClient.post('/detection/realtime', frameData),
  getDetectionHistory: () => apiClient.get('/detection/history'),
  getDetectionById: (id: string) => apiClient.get(`/detection/${id}`),
};

// Training APIs
export const trainingAPI = {
  getTrainingStatus: () => apiClient.get('/training/status'),
  getTrainingHistory: () => apiClient.get('/training/history'),
  startTraining: (data: any) => apiClient.post('/training/start', data),
  stopTraining: () => apiClient.post('/training/stop'),
  getMetrics: () => apiClient.get('/training/metrics'),
};

// Statistics APIs
export const statisticsAPI = {
  getOverallStats: () => apiClient.get('/statistics/overall'),
  getAccuracyTrend: () => apiClient.get('/statistics/accuracy-trend'),
  getDetectionStats: () => apiClient.get('/statistics/detection-stats'),
  getModelPerformance: () => apiClient.get('/statistics/model-performance'),
};

export default apiClient;
