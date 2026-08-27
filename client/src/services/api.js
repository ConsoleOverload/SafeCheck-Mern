const BASE_URL = '/api';

const request = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    credentials: 'include', // Ensure cookies (JWT token) are sent
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const api = {
  auth: {
    register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me', { method: 'GET' }),
  },
  contacts: {
    list: () => request('/contacts', { method: 'GET' }),
    create: (data) => request('/contacts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/contacts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/contacts/${id}`, { method: 'DELETE' }),
  },
  journeys: {
    list: () => request('/journeys', { method: 'GET' }),
    get: (id) => request(`/journeys/${id}`, { method: 'GET' }),
    create: (data) => request('/journeys', { method: 'POST', body: JSON.stringify(data) }),
    checkIn: (id, status, message) => request(`/journeys/${id}/check-in`, { 
      method: 'PUT', 
      body: JSON.stringify({ status, message }) 
    }),
    safe: (id) => request(`/journeys/${id}/safe`, { method: 'PUT' }),
    cancel: (id) => request(`/journeys/${id}/cancel`, { method: 'PUT' }),
    sos: (id) => request(`/journeys/${id}/sos`, { method: 'POST' }),
  },
  alerts: {
    list: () => request('/alerts', { method: 'GET' }),
    acknowledge: (id) => request(`/alerts/${id}/acknowledge`, { method: 'PUT' }),
  },
  dashboard: {
    student: () => request('/dashboard/student', { method: 'GET' }),
    contact: () => request('/dashboard/contact', { method: 'GET' }),
  },
  dev: {
    simulateExpiry: (id) => request(`/dev/journeys/${id}/simulate-expiry`, { method: 'POST' }),
  }
};
