import AsyncStorage from '@react-native-async-storage/async-storage';
import { Driver } from '../types';

const DRIVER_KEY = '@printke_driver_info';

export const authService = {
  async saveDriver(driver: Driver): Promise<void> {
    await AsyncStorage.setItem(DRIVER_KEY, JSON.stringify(driver));
  },

  async getDriver(): Promise<Driver | null> {
    const data = await AsyncStorage.getItem(DRIVER_KEY);
    return data ? JSON.parse(data) : null;
  },

  async clearDriver(): Promise<void> {
    await AsyncStorage.removeItem(DRIVER_KEY);
  },

  async isAuthenticated(): Promise<boolean> {
    const driver = await this.getDriver();
    return driver !== null;
  },
};
