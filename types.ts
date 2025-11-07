import React from 'react';

export interface SubCategory {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  icon: React.FC<{ className?: string }>;
  subcategories?: SubCategory[];
}

// FIX: Created AdBase to separate properties from index signature for correct Omit behavior.
export interface AdBase {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  subcategory?: string;
  city: string;
  condition: 'new' | 'used';
  images: string[];
  userId: number;
  featured: boolean;
  createdAt: Date;
  views: number;
}

export interface Ad extends AdBase {
  [key: string]: any; 
}

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string; // For simulation purposes
  city: string;
  phone: string;
  avatar: string;
  registeredAt: Date;
}

export interface Message {
  id: number;
  senderId: number;
  text?: string;
  imageUrl?: string;
  timestamp: Date;
}

export interface Conversation {
  id: number;
  participants: number[];
  messages: Message[];
  adId: number;
}

export interface AdPackage {
  id: number;
  name: string;
  duration: number; // in days
  price: number;
  reach: string;
}

export interface AdPackages {
  normal: AdPackage[];
  featured: AdPackage[];
}

export interface Slide {
  id: number;
  image: string;
  title: string;
  subtitle: string;
}

export type Page = 
  | 'home' 
  | 'searchResults' 
  | 'adDetails' 
  | 'createAd' 
  | 'profile'
  | 'createAccount'
  | 'login'
  | 'payment';

export interface AppContextType {
  currentPage: Page;
  ads: Ad[];
  users: User[];
  categories: Category[];
  conversations: Conversation[];
  currentUser: User | null;
  selectedAd: Ad | null;
  filteredAds: Ad[];
  favorites: number[];
  navigateTo: (page: Page, data?: any) => void;
  // FIX: Using AdBase here so that Omit works as expected.
  addAd: (ad: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>) => void;
  updateAd: (updatedAd: Ad) => void;
  deleteAd: (adId: number) => void;
  toggleFavorite: (adId: number) => void;
  registerUser: (user: Omit<User, 'id' | 'registeredAt'>) => void;
  login: (email: string, password: string) => void;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
  sendMessage: (conversationId: number, text?: string, imageUrl?: string) => void;
  startOrGoToConversation: (adId: number, recipientId: number) => void;
  activeProfileTab: string;
  setActiveProfileTab: (tabId: string) => void;
  selectedConversationId: number | null;
  setSelectedConversationId: (id: number | null) => void;
  isGeneratingConversation: boolean;
  adForPayment: { adData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>, pkg: AdPackage } | null;
  initiatePayment: (adData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>, pkg: AdPackage) => void;
}