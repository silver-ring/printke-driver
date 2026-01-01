import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LoginRequest,
  LoginResponse,
  Delivery,
  LocationUpdate
} from '../types';

const API_BASE_URL = 'http://192.168.0.71:8000';
const TOKEN_KEY = '@printke_driver_token';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests
    this.api.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Authentication
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/api/drivers/login', data);
    await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
    return response.data;
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  }

  // Deliveries
  async getDeliveries(): Promise<Delivery[]> {
    const response = await this.api.get<Delivery[]>('/api/drivers/deliveries');
    return response.data;
  }

  async startDelivery(deliveryId: number): Promise<Delivery> {
    const response = await this.api.post<Delivery>(
      `/api/drivers/deliveries/${deliveryId}/start`
    );
    return response.data;
  }

  async sendLocation(deliveryId: number, location: LocationUpdate): Promise<void> {
    await this.api.post(`/api/drivers/deliveries/${deliveryId}/location`, location);
  }

  async completeDelivery(deliveryId: number): Promise<Delivery> {
    const response = await this.api.post<Delivery>(
      `/api/drivers/deliveries/${deliveryId}/complete`
    );
    return response.data;
  }
}

export const apiService = new ApiService();
