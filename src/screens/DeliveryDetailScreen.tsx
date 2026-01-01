import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { apiService } from '../services/api';
import { Delivery } from '../types';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

type DeliveryDetailScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'DeliveryDetail'
>;
type DeliveryDetailScreenRouteProp = RouteProp<RootStackParamList, 'DeliveryDetail'>;

interface Props {
  navigation: DeliveryDetailScreenNavigationProp;
  route: DeliveryDetailScreenRouteProp;
}

export default function DeliveryDetailScreen({ navigation, route }: Props) {
  const { delivery: initialDelivery } = route.params;
  const [delivery, setDelivery] = useState<Delivery>(initialDelivery);
  const [loading, setLoading] = useState(false);

  const handleStartDelivery = async () => {
    setLoading(true);
    try {
      const updatedDelivery = await apiService.startDelivery(delivery.id);
      setDelivery(updatedDelivery);
      navigation.navigate('ActiveDelivery', { delivery: updatedDelivery });
    } catch (error) {
      console.error('Error starting delivery:', error);
      Alert.alert('Error', 'Failed to start delivery');
    } finally {
      setLoading(false);
    }
  };

  const handleCallCustomer = () => {
    const phoneNumber = delivery.customer.phone;
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleNavigate = () => {
    const { latitude, longitude } = delivery.address;
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Location coordinates not available');
    }
  };

  const mapRegion = {
    latitude: delivery.address.latitude || 0,
    longitude: delivery.address.longitude || 0,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const hasCoordinates = delivery.address.latitude && delivery.address.longitude;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{delivery.orderId}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{delivery.status.toUpperCase()}</Text>
        </View>
      </View>

      {/* Customer Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Customer Information</Text>
        <Text style={styles.customerName}>{delivery.customer.name}</Text>
        <TouchableOpacity onPress={handleCallCustomer} style={styles.phoneButton}>
          <Text style={styles.phoneText}>{delivery.customer.phone}</Text>
        </TouchableOpacity>
        {delivery.customer.email && <Text style={styles.email}>{delivery.customer.email}</Text>}
      </View>

      {/* Delivery Address */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Address</Text>
        <Text style={styles.address}>{delivery.address.street}</Text>
        <Text style={styles.address}>
          {delivery.address.city}, {delivery.address.state} {delivery.address.zipCode}
        </Text>
      </View>

      {/* Map */}
      {hasCoordinates && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={mapRegion}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: delivery.address.latitude!,
                longitude: delivery.address.longitude!,
              }}
              title={delivery.customer.name}
              description={delivery.address.street}
            />
          </MapView>
          <TouchableOpacity style={styles.navigateButton} onPress={handleNavigate}>
            <Text style={styles.navigateButtonText}>Open in Maps</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items ({delivery.items.length})</Text>
        {delivery.items.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemQuantity}>x{item.quantity}</Text>
            </View>
            {item.description && <Text style={styles.itemDescription}>{item.description}</Text>}
          </View>
        ))}
      </View>

      {/* Notes */}
      {delivery.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notes}>{delivery.notes}</Text>
        </View>
      )}

      {/* Actions */}
      {delivery.status === 'pending' && (
        <TouchableOpacity
          style={[styles.startButton, loading && styles.buttonDisabled]}
          onPress={handleStartDelivery}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.startButtonText}>Start Delivery</Text>
          )}
        </TouchableOpacity>
      )}

      {delivery.status === 'in_progress' && (
        <TouchableOpacity
          style={styles.activeButton}
          onPress={() => navigation.navigate('ActiveDelivery', { delivery })}
        >
          <Text style={styles.activeButtonText}>View Active Delivery</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  customerName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  phoneButton: {
    marginVertical: 5,
  },
  phoneText: {
    fontSize: 16,
    color: '#2196F3',
    textDecorationLine: 'underline',
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  address: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 10,
  },
  navigateButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  navigateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  itemCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  itemQuantity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  notes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    margin: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  activeButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    margin: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#a5d6a7',
  },
});
