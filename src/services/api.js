import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle global 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Unified API Service Mappings
export const authService = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (data) => api.post('/api/auth/register', data),
};

export const athleteService = {
  getProfile: () => api.get('/api/athletes/me'),
  getPublicProfile: (id) => api.get(`/api/athletes/${id}`),
  updateProfile: (data) => api.post('/api/athletes/profile', data),
  saveMetrics: (metrics) => api.post('/api/athletes/metrics', metrics),
  exportProfile: (id) => api.get(`/api/athletes/${id}/export`, { responseType: 'blob' }),
};

export const uploadService = {
  uploadVideo: (file, description, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) {
      formData.append('description', description);
    }
    return api.post('/api/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
  },
  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/api/upload/photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  createPost: (file, description, mediaType = 'VIDEO', location = '') => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) formData.append('description', description);
    formData.append('mediaType', mediaType);
    if (location) formData.append('location', location);
    return api.post('/api/upload/post', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export const scoutService = {
  getMyProfile: () => api.get('/api/scouts/me'),
  updateProfile: (data) => api.post('/api/scouts/profile', data),
  getScoutById: (id) => api.get(`/api/scouts/${id}`),
  searchAthletes: (params) => api.get('/api/search/athletes', { params }),
  getMapPins: () => api.get('/api/search/athletes/map'),
  shortlist: (athleteId) => api.post(`/api/scout/shortlist/${athleteId}`),
  removeShortlist: (athleteId) => api.delete(`/api/scout/shortlist/${athleteId}`),
  getShortlist: () => api.get('/api/scout/shortlist'),
  getScoutsWhoShortlisted: () => api.get('/api/scout/shortlist/athlete'),
  exportShortlistPdf: () => api.get('/api/scout/shortlist/export', { responseType: 'blob' }),
};

export const connectionService = {
  sendRequest: (athleteUserId, notes) => api.post(`/api/connections/request/${athleteUserId}`, { notes }),
  respond: (connectionId, action) => api.put(`/api/connections/${connectionId}/respond`, null, { params: { action } }),
  cancelRequest: (connectionId) => api.delete(`/api/connections/${connectionId}`),
  getMyConnections: (status) => api.get('/api/connections', { params: status ? { status } : {} }),
  getConnectionWithUser: (userId) => api.get(`/api/connections/user/${userId}`),
};

export const messageService = {
  getConversations: () => api.get('/api/messages/conversations'),
  getMessages: (conversationId, page = 0, size = 30) => api.get(`/api/messages/conversations/${conversationId}`, { params: { page, size } }),
  sendMessage: (conversationId, content) => api.post(`/api/messages/conversations/${conversationId}`, { content }),
  markAsRead: (conversationId) => api.put(`/api/messages/conversations/${conversationId}/read`),
};

export const userService = {
  getPublicProfile: (username) => api.get(`/api/users/profile/${username}`),
  followUser: (userId) => api.post(`/api/users/${userId}/follow`),
  unfollowUser: (userId) => api.delete(`/api/users/${userId}/follow`),
  getFollowers: (userId) => api.get(`/api/users/${userId}/followers`),
  getFollowing: (userId) => api.get(`/api/users/${userId}/following`),
};

export const reelService = {
  getReels: () => api.get('/api/reels'),
  getAthletePosts: (athleteId) => api.get(`/api/reels/athlete/${athleteId}`),
  likeReel: (id) => api.post(`/api/reels/${id}/like`),
  deleteReel: (id) => api.delete(`/api/reels/${id}`),
  getComments: (postId, page = 0, size = 20) => api.get(`/api/reels/${postId}/comments`, { params: { page, size } }),
  addComment: (postId, content) => api.post(`/api/reels/${postId}/comments`, { content }),
  deleteComment: (commentId) => api.delete(`/api/comments/${commentId}`),
};

export const notificationService = {
  getNotifications: () => api.get('/api/notifications'),
  markAsRead: (id) => api.post(`/api/notifications/${id}/read`),
};

export const trialService = {
  createTrial: (data) => api.post('/api/trials', data),
  getMyScoutTrials: (status) => api.get('/api/trials/scout', { params: { status } }),
  cancelTrial: (id, data) => api.patch(`/api/trials/${id}/cancel`, data),
  completeTrial: (id) => api.patch(`/api/trials/${id}/complete`),
  approveReschedule: (id) => api.patch(`/api/trials/${id}/reschedule/approve`),
  rejectReschedule: (id) => api.patch(`/api/trials/${id}/reschedule/reject`),
};

export default api;
