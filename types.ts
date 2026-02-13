
export type ProductStatus = 'pending' | 'received';
export type AppLanguage = 'fr' | 'en' | 'th' | 'lo';

export interface Product {
  id: string;
  description: string;
  priceYuan: number;
  priceKip: number;
  trackingChina: string;
  trackingZto: string;
  clientName: string;
  photoBase64: string | null;
  createdAt: number;
  orderDate: number; // Date de commande
  arrivalDate: number | null; // Date d'arrivée (si reçu)
  status: ProductStatus;
}

export interface ExchangeRate {
  cnyToLak: number;
}

export interface AppSettings {
  appName: string;
  appLogo: string | null;
  language: AppLanguage;
  password?: string; // Mot de passe optionnel pour l'accès
}
