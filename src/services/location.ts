import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { apiService } from './api';
import { LocationUpdate } from '../types';

const LOCATION_TASK_NAME = 'background-location-task';
const LOCATION_UPDATE_INTERVAL = 30000; // 30 seconds

let activeDeliveryId: number | null = null;

// Define the background task
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Location task error:', error);
    return;
  }

  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };

    if (locations && locations.length > 0 && activeDeliveryId) {
      const location = locations[0];
      const locationUpdate: LocationUpdate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date(location.timestamp).toISOString(),
        accuracy: location.coords.accuracy || undefined,
      };

      try {
        await apiService.sendLocation(activeDeliveryId, locationUpdate);
        console.log('Location sent successfully:', locationUpdate);
      } catch (error) {
        console.error('Failed to send location:', error);
      }
    }
  }
});

export const locationService = {
  async requestPermissions(): Promise<boolean> {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();

    if (foregroundStatus !== 'granted') {
      return false;
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();

    return backgroundStatus === 'granted';
  },

  async getCurrentLocation(): Promise<Location.LocationObject | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return location;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  },

  async startTracking(deliveryId: number): Promise<boolean> {
    try {
      activeDeliveryId = deliveryId;

      const hasPermissions = await this.requestPermissions();
      if (!hasPermissions) {
        console.error('Location permissions not granted');
        return false;
      }

      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.High,
        timeInterval: LOCATION_UPDATE_INTERVAL,
        distanceInterval: 10, // Update every 10 meters
        foregroundService: {
          notificationTitle: 'PrintKe Driver',
          notificationBody: 'Tracking your delivery location',
          notificationColor: '#4CAF50',
        },
      });

      console.log('Location tracking started for delivery:', deliveryId);
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  },

  async stopTracking(): Promise<void> {
    try {
      activeDeliveryId = null;
      const isTracking = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

      if (isTracking) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
        console.log('Location tracking stopped');
      }
    } catch (error) {
      console.error('Error stopping location tracking:', error);
    }
  },

  isTracking(): boolean {
    return activeDeliveryId !== null;
  },

  getActiveDeliveryId(): number | null {
    return activeDeliveryId;
  },
};
