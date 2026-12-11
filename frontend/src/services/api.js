const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok || payload.success === false) {
    const message =
      payload.details?.join(' ') ||
      payload.error ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return payload.data !== undefined ? payload.data : payload;
}

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/analytics/dashboard'),
  getAtRiskStudents: () => request('/analytics/at-risk'),
  getMlMetrics: () => request('/ml/metrics'),
  getStudents: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.department) qs.set('department', params.department);
    if (params.category) qs.set('category', params.category);
    const query = qs.toString();
    return request(`/students${query ? `?${query}` : ''}`);
  },
  getStudent: (id) => request(`/students/${id}`),
  createStudent: (payload) =>
    request('/students', { method: 'POST', body: JSON.stringify(payload) }),
  updateStudent: (id, payload) =>
    request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),
  predictPerformance: (payload) =>
    request('/predict', { method: 'POST', body: JSON.stringify(payload) }),
  exportReportUrl: `${API_BASE}/reports/export`,
  exportPdfUrl: `${API_BASE}/reports/export-pdf`,
};
