const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function parseResponse(response) {
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(payload?.message ?? 'Request failed');
  }

  if (payload && payload.success === false) {
    throw new Error(payload.message ?? 'Request failed');
  }

  return payload;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  return parseResponse(response);
}

export const authApi = {
  login: async (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: async (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: async (token) =>
    apiRequest('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
};
