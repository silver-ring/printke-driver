import { Delivery } from '../types';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  DeliveryDetail: { delivery: Delivery };
  ActiveDelivery: { delivery: Delivery };
};
