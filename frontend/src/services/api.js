import axios from 'axios';
import { keycloak } from '../keycloak';

const API_BASE_URL = 'http://localhost:8082/api';

// Create axios instance with interceptor for authentication
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include JWT token
apiClient.interceptors.request.use(
  (config) => {
    if (keycloak.authenticated && keycloak.token) {
      config.headers.Authorization = `Bearer ${keycloak.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token expiration
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await keycloak.updateToken(70);
        // Retry the original request
        const originalRequest = error.config;
        originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
        return apiClient.request(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        keycloak.login();
      }
    }
    return Promise.reject(error);
  }
);

// API methods
export const courseAPI = {
  // GET /courses → accessible à STUDENT et ADMIN
  getAllCourses: () => apiClient.get('/courses'),
  
  // GET /courses/{id} → accessible à STUDENT et ADMIN  
  getCourseById: (id) => apiClient.get(`/courses/${id}`),
  
  // POST /courses → réservé à ADMIN
  createCourse: (course) => apiClient.post('/courses', course),
  
  // PUT /courses/{id} → réservé à ADMIN
  updateCourse: (id, course) => apiClient.put(`/courses/${id}`, course),
  
  // DELETE /courses/{id} → réservé à ADMIN
  deleteCourse: (id) => apiClient.delete(`/courses/${id}`)
};

export const userAPI = {
  // GET /me → renvoie les claims du token
  getCurrentUser: () => apiClient.get('/me'),
  
  // Test endpoint
  test: () => apiClient.get('/test')
};

export default apiClient;