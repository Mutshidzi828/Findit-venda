export type ItemCategory =
  | 'ID'
  | 'Phone'
  | 'School Card'
  | 'Keys'
  | 'Wallet'
  | 'Bag'
  | 'Dog'
  | 'Other';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'ID',
  'Phone',
  'School Card',
  'Keys',
  'Wallet',
  'Bag',
  'Dog',
  'Other',
];

export type ReportType = 'lost' | 'found';

export type ReportStatus = 'active' | 'returned';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
}

export interface FindItItem {
  id: string;
  type: ReportType;
  status: ReportStatus;
  itemName: string;
  category: ItemCategory;
  photoDataUrl?: string;
  location: string;
  date: string;
  description: string;
  whatsappNumber: string;
  reporterId: string;
  reporterName: string;
  createdAt: string;
  returnedAt?: string;
  returnNote?: string;
}

export type PageRoute =
  | 'home'
  | 'report-lost'
  | 'report-found'
  | 'lost-items'
  | 'found-items'
  | 'success-stories';
