import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchCurrentUser() {
  const { data } = await api.get('/me');
  return data.user;
}

export async function fetchFeed() {
  const { data } = await api.get('/feed');
  return data;
}

export async function submitSwipe(profileId, action) {
  const { data } = await api.post('/swipe', { profileId, action });
  return data;
}

export async function fetchMatches() {
  const { data } = await api.get('/matches');
  return data;
}

export default api;
