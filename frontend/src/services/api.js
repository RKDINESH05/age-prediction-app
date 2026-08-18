import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export async function predictAge(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_URL}/predict`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}

export async function checkHealth() {
  const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
  return response.data;
}
