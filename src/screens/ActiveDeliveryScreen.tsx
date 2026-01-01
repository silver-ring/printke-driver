import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { apiService } from '../services/api';
import { locationService } from '../services/location';
import { Delivery } from '../types';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

type ActiveDeliveryScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ActiveDelivery'
>;
type ActiveDeliveryScreenRouteProp = RouteProp<RootStackParamList, 'ActiveDelivery'>;

interface Props {
  navigation: ActiveDeliveryScreenNavigationProp;
  route: ActiveDeliveryScreenRouteProp;
}

export default function ActiveDeliveryScreen({ navigation, route }: Props) {
  const { delivery: initialDelivery } = route.params;
  const [delivery, setDelivery] = useState<Delivery>(initialDelivery);
  const [loading, setLoading] = useState(false);
  const [trackingActive, setTrackingActive] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    startTracking();

    return () => {
      // Don't stop tracking when component unmounts
      // Tracking should continue until delivery is completed
    };
  }, []);

  const startTracking = async () => {
    const success = await locationService.startTracking(delivery.id);
    if (success) {
      setTrackingActive(true);
      updateCurrentLocation();
    } else {
      Alert.alert('Error', 'Failed to start location tracking. Please check permissions.');
    }
  };

  const updateCurrentLocation = async () => {
    const location = await locationService.getCurrentLocation();
    if (location) {
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    }
  };

  const handleCompleteDelivery = () => {
    Alert.alert(
      'Complete Delivery',
      'Are you sure you want to mark this delivery as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setLoading(true);
            try {
              await apiService.completeDelivery(delivery.id);
              await locationService.stopTracking();
              setTrackingActive(false);

              Alert.alert('Success', 'Delivery completed successfully', [
                {
                  text: 'OK',
                  onPress: () => navigation.navigate('Home'),
                },
              ]);
            } catch (error) {
              console.error('Error completing delivery:', error);
              Alert.alert('Error', 'Failed to complete delivery');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleNavigate = () => {
    const { latitude, longitude } = delivery.address;
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
      Linking.openURL(url);
    }
  };

  const handleCallCustomer = () => {
    Linking.openURL(`tel:${delivery.customer.phone}`);
  };

  const mapRegion = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : {
        latitude: delivery.address.latitude || 0,
        longitude: delivery.address.longitude || 0,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView provider={PROVIDER_GOOGLE} style={styles.map} region={mapRegion} showsUserLocation>
        {/* Destination marker */}
        {delivery.address.latitude && delivery.address.longitude && (
          <Marker
            coordinate={{
              latitude: delivery.address.latitude,
              longitude: delivery.address.longitude,
            }}
            title="Delivery Location"
            description={delivery.address.street}
            pinColor="red"
          />
        )}

        {/* Current location marker */}
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="Your Location"
            pinColor="blue"
          />
        )}
      </MapView>

      {/* Info Panel */}
      <View style={styles.infoPanel}>
        {/* Tracking Status */}
        <View style={styles.trackingStatus}>
          <View
            style={[
              styles.trackingIndicator,
              { backgroundColor: trackingActive ? '#4CAF50' : '#FF5252' },
            ]}
          />
          <Text style={styles.trackingText}>
            {trackingActive ? 'GPS Tracking Active' : 'GPS Tracking Inactive'}
          </Text>
        </View>

        {/* Customer Info */}
        <View style={styles.customerInfo}>
          <Text style={styles.customerName}>{delivery.customer.name}</Text>
          <Text style={styles.address}>{delivery.address.street}</Text>
          <Text style={styles.address}>
            {delivery.address.city}, {delivery.address.state}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.callButton} onPress={handleCallCustomer}>
            <Text style={styles.buttonText}>Call Customer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navigateButton} onPress={handleNavigate}>
            <Text style={styles.buttonText}>Navigate</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.completeButton, loading && styles.buttonDisabled]}
          onPress={handleCompleteDelivery}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.completeButtonText}>Mark as Delivered</Text>
          )}
        </TouchableOpacity>

        {delivery.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notes}>{delivery.notes}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  infoPanel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  trackingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  trackingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  trackingText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  customerInfo: {
    marginBottom: 15,
  },
  customerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  callButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  navigateButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  completeButton: {
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  notesContainer: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 5,
  },
  notes: {
    fontSize: 14,
    color: '#666',
  },
});
