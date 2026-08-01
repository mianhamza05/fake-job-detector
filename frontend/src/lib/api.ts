import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (refreshToken) {
          const res = await axios.post(`${API_URL}/auth/refresh`, {}, {
            headers: { Authorization: `Bearer ${refreshToken}` }
          });
          const newToken = res.data.data.access_token;
          localStorage.setItem("access_token", newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  refresh: () => api.post("/auth/refresh"),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
  resetPassword: (token: string, new_password: string) =>
    api.post("/auth/reset-password", { token, new_password })
};

export const predictionsApi = {
  analyze: (data: Record<string, unknown>) => api.post("/predictions/analyze", data),
  analyzeFile: (formData: FormData) =>
    api.post("/predictions/analyze/file", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  history: (params?: { page?: number; per_page?: number; label?: string; risk?: string }) =>
    api.get("/predictions/history", { params }),
  getById: (id: string) => api.get(`/predictions/${id}`)
};

export const dashboardApi = {
  stats: () => api.get("/dashboard/stats"),
  recent: () => api.get("/dashboard/recent"),
  weeklyTrend: () => api.get("/dashboard/weekly-trend"),
  monthlyTrend: () => api.get("/dashboard/monthly-trend"),
  industryDistribution: () => api.get("/dashboard/industry-distribution"),
  riskDistribution: () => api.get("/dashboard/risk-distribution"),
  userDashboard: () => api.get("/dashboard/user")
};

export const usersApi = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data: Record<string, unknown>) => api.put("/users/profile", data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post("/users/change-password", data)
};

export const adminApi = {
  listUsers: (params?: { page?: number; per_page?: number; search?: string }) =>
    api.get("/admin/users", { params }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  toggleUserActive: (id: string) => api.put(`/admin/users/${id}/toggle-active`),
  listPredictions: (params?: Record<string, unknown>) =>
    api.get("/admin/predictions", { params }),
  listModels: () => api.get("/admin/models"),
  activateModel: (id: string) => api.put(`/admin/models/${id}/activate`),
  retrain: (dataset_path?: string) => api.post("/admin/retrain", { dataset_path }),
  auditLogs: (params?: { page?: number; per_page?: number }) =>
    api.get("/admin/audit-logs", { params }),
  analytics: () => api.get("/admin/analytics")
};
