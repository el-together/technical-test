import axios, { AxiosResponse } from "axios";
import {
  AuthResponse,
  User,
  Event,
  CreateEventRequest,
  UpdateEventRequest,
} from "../types";
import { authStorage } from "../utils/authStorage";

const API_BASE_URL = "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(async (config) => {
  const token = await authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Токен невалідний, очищаємо збережені дані тільки для поточної вкладки
      await authStorage.clearAll();
      // Можна додати логіку для перенаправлення на сторінку входу
      console.log("Session expired, please login again");
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/login",
      { email }
    );
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response: AxiosResponse<User> = await api.get("/auth/me");
    return response.data;
  },
};

export const eventsApi = {
  getAllEvents: async (from?: string, to?: string): Promise<Event[]> => {
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);

    const response: AxiosResponse<Event[]> = await api.get(
      `/events?${params.toString()}`
    );
    return response.data;
  },

  getEvent: async (id: number): Promise<Event> => {
    const response: AxiosResponse<Event> = await api.get(`/events/${id}`);
    return response.data;
  },

  createEvent: async (event: CreateEventRequest): Promise<Event> => {
    const response: AxiosResponse<Event> = await api.post("/events", event);
    return response.data;
  },

  updateEvent: async (
    id: number,
    event: UpdateEventRequest
  ): Promise<Event> => {
    const response: AxiosResponse<Event> = await api.patch(
      `/events/${id}`,
      event
    );
    return response.data;
  },

  deleteEvent: async (id: number): Promise<void> => {
    console.log("API: Deleting event with ID:", id);
    const response = await api.delete(`/events/${id}`);
    console.log("API: Delete response:", response.status);
  },
};

export default api;
