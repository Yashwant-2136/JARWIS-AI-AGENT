export enum ViewState {
  LANDING = 'LANDING',
  SIGN_IN = 'SIGN_IN',
  SIGN_UP = 'SIGN_UP',
  DASHBOARD = 'DASHBOARD'
}

export interface Feedback {
  rating: 'up' | 'down';
  reason?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  feedback?: Feedback;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface UserProfile {
  name: string;
  email: string;
}

export interface Integration {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  color: string;
}

export type DashboardView = 'HOME' | 'CHAT' | 'INTEGRATIONS' | 'TOOLS';