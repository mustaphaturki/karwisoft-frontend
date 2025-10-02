import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || 'http://localhost:8081',
  withCredentials: false, // 🔥 Important
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  console.log('=== REQUEST INTERCEPTOR ===');
  console.log('URL:', config.url);
  console.log('Method:', config.method);
  console.log('Headers:', config.headers);
  console.log('Token attached:', token ? 'YES' : 'NO');
  console.log('Token value:', token ? `${token.substring(0, 20)}...` : 'NONE');
        
    // List of public endpoints that should NOT have Authorization header
    const publicEndpoints = [
      '/v1/auth/forgot-password',
      '/v1/auth/reset-password',
      '/v1/auth/register',
      '/v1/auth/authenticate'
    ];
    // Remove Authorization header for public endpoints
    if (publicEndpoints.some(endpoint => config.url?.includes(endpoint))) {
      delete config.headers['Authorization'];
    } else if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  return config;
}, error => {
  console.error('Request interceptor error:', error);
  return Promise.reject(error);
});

api.interceptors.response.use(response => {
  console.log('=== RESPONSE SUCCESS ===');
  console.log('URL:', response.config.url);
  console.log('Status:', response.status);
  return response;
}, error => {
  console.error('=== RESPONSE ERROR ===');
  console.log('URL:', error.config?.url);
  console.log('Status:', error.response?.status);
  console.log('Headers:', error.response?.headers);
  console.log('Data:', error.response?.data);
  
  if (error.response?.status === 401) {
    console.log('Token invalide ou expiré, redirection vers login...');
    
    // 🔍 DEBUG: Afficher l'erreur avant la redirection
    const errorMessage = error.response?.data?.message || error.response?.data || 'Erreur d\'authentification';
    alert(`Erreur ${error.response?.status}: ${errorMessage}\n\nRedirection vers le login...`);
    
    localStorage.removeItem('accessToken');
    window.location.href = '/login'; 
  }
  
  // Pour les erreurs 403, ne pas rediriger automatiquement car cela peut être une erreur d'autorisation
  // qui n'est pas liée à l'authentification
  if (error.response?.status === 403) {
    console.log('Erreur 403 (Forbidden) - Vérifier les permissions ou la logique métier');
    console.log('URL:', error.config?.url);
    console.log('Méthode:', error.config?.method);
    console.log('Données:', error.response?.data);
  }
  return Promise.reject(error);
});


export default api;
