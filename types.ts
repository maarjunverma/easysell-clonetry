
export enum BundleId {
  BUY_1 = 'buy1',
  BUY_2 = 'buy2'
}

export interface Bundle {
  id: BundleId;
  label: string;
  discount: number;
  price: number;
  quantity: number;
  originalPrice?: number;
  isPopular?: boolean;
}

export interface OrderFormData {
  firstName: string;
  lastName: string;
  phone: string;
  fullAddress: string;
  streetLandmark: string;
  pinCode: string;
  city: string;
  state: string;
  subscribed: boolean;
}
