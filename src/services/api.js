
const API_BASE_URL = 'http://localhost:5000/api';

// Common API request function
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('veloop_token');

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Login API
export async function loginUser(email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem('veloop_token', data.token);
  localStorage.setItem('veloop_user', JSON.stringify(data.user));

  return data.user;
}

// Logout
export function logoutUser() {
  localStorage.removeItem('veloop_token');
  localStorage.removeItem('veloop_user');
}

// Get currently logged-in user
export function getLoggedInUser() {
  const user = localStorage.getItem('veloop_user');
  return user ? JSON.parse(user) : null;
}
