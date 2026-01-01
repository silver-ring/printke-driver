export interface Driver {
  id: number;
  name: string;
  phone: string;
  token: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
}

export interface Delivery {
  id: number;
  orderId: string;
  customer: Customer;
  address: DeliveryAddress;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  pickupTime?: string;
  deliveryTime?: string;
  notes?: string;
  items: DeliveryItem[];
}

export interface DeliveryItem {
  id: number;
  name: string;
  quantity: number;
  description?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  driver: Driver;
}

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  timestamp: string;
  accuracy?: number;
}
