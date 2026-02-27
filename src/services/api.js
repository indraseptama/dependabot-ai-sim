import axios from 'axios';

/**
 * API service using axios v0.27.x patterns.
 *
 * Breaking in axios v1.x:
 * - AxiosRequestConfig → InternalAxiosRequestConfig (in interceptors)
 * - headers is now an AxiosHeaders instance, not a plain object
 * - config.headers['X-Custom'] → config.headers.set('X-Custom', value)
 */

// Create instance with v0.x config patterns
const apiClient = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-App-Version': '1.0.0',
  },
});

// Request interceptor using v0.x AxiosRequestConfig type pattern
apiClient.interceptors.request.use(
  (config) => {
    // In v0.x, headers is a plain object — direct bracket access
    // In v1.x, this pattern still works but the type changed to InternalAxiosRequestConfig
    const token = getAuthToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // v0.x: manually set common headers
    config.headers['X-Request-Time'] = new Date().toISOString();
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // v0.x error structure: error.response.data
    if (error.response) {
      const message = error.response.data?.message || 'Request failed';
      return Promise.reject(new Error(message));
    }
    return Promise.reject(error);
  }
);

function getAuthToken() {
  return typeof window !== 'undefined'
    ? window.localStorage?.getItem('auth_token')
    : null;
}

/**
 * Fetch list of monitored packages.
 * Uses mock data since this is a demo project.
 */
export async function fetchPackages() {
  // In a real app this would call the API:
  // return apiClient.get('/packages');

  // Return mock data for the demo
  return Promise.resolve([
    {
      name: 'react-router-dom',
      currentVersion: '5.3.4',
      latestVersion: '6.22.0',
      severity: 'major',
      lastUpdated: new Date('2024-12-15'),
      nextCheck: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
    {
      name: 'axios',
      currentVersion: '0.27.2',
      latestVersion: '1.7.2',
      severity: 'major',
      lastUpdated: new Date('2024-11-20'),
      nextCheck: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      name: 'date-fns',
      currentVersion: '2.30.0',
      latestVersion: '3.6.0',
      severity: 'major',
      lastUpdated: new Date('2024-10-01'),
      nextCheck: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
  ]);
}

/**
 * Fetch upgrade history.
 */
export async function fetchUpgradeHistory() {
  return Promise.resolve([
    {
      package: 'lodash',
      from: '4.17.20',
      to: '4.17.21',
      status: 'merged',
      date: new Date('2025-01-10'),
    },
    {
      package: 'react-router-dom',
      from: '5.3.4',
      to: '6.22.0',
      status: 'pending',
      date: new Date('2025-02-01'),
    },
    {
      package: 'axios',
      from: '0.27.2',
      to: '1.7.2',
      status: 'pending',
      date: new Date('2025-02-05'),
    },
    {
      package: 'webpack',
      from: '4.46.0',
      to: '5.90.0',
      status: 'failed',
      date: new Date('2025-01-25'),
    },
  ]);
}

/**
 * Update AI agent settings.
 */
export async function updateSettings(config) {
  // Simulated — in production, this would POST to the API:
  // return apiClient.post('/settings', config);

  return new Promise((resolve) => {
    setTimeout(() => resolve({ success: true }), 500);
  });
}

// Export the client for testing
export { apiClient };
