export interface CodeSection {
  id: string;
  standardId: string;
  standardName: string;
  number: string; // e.g., "SBC 801 - Section 10.4"
  title: string;  // e.g., "Minimum Width of Exit Pathways"
  content: string; // The legal/technical text
  keywords: string[];
  category: string; // e.g., "Fire Safety", "Plumbing", "Electrical", "Structural"
  author?: string;
  authorEmail?: string;
}

export interface CodeStandard {
  id: string;
  name: string; // e.g., "SBC 801"
  fullName: string; // e.g., "Saudi Building Code - Fire Protection"
  description: string;
  category: 'Structural' | 'Fire Safety' | 'Plumbing' | 'Electrical' | 'Mechanical' | 'General';
  country?: string;
  sections: CodeSection[];
}

export interface LearnedMemory {
  id: string;
  topic: string; // e.g., "Exit widths for SBC high-rises"
  contextQuery: string; // The type of question or situation this applies to
  correction: string; // What the LLM should actually remember/override
  sourceQuestion?: string; // The user's original query that prompted this correction
  createdAt: string;
  enabled: boolean;
  useCount: number;
  author?: string;
  authorEmail?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  feedback?: 'thumbs_up' | 'thumbs_down';
  feedbackComment?: string;
  referencedSections?: CodeSection[];
  matchedMemories?: LearnedMemory[];
  image?: { data: string; mimeType: string };
  groundingSources?: { uri: string; title?: string }[];
  modelUsed?: string;
  isThinking?: boolean;
}

export interface QueryRequest {
  question: string;
  relevantCodes: CodeSection[];
  learnedMemories: LearnedMemory[];
  history: { role: 'user' | 'model'; text: string }[];
}

export interface QueryResponse {
  answer: string;
  reasoning?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt: string;
  plan: 'Free' | 'Pro' | 'Enterprise';
  billingStatus: 'active' | 'inactive' | 'canceled';
  billingPeriod: 'monthly' | 'yearly';
  renewalDate: string;
  dailyUsage: number;
  lastUsageReset: string;
  totalRequests: number;
  customerId?: string;
  subscriptionId?: string;
  avatarUrl?: string;
  theme?: 'light' | 'dark' | 'system';
  marketingNotifications?: boolean;
  alertNotifications?: boolean;
  role?: 'user' | 'admin';
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  referencedSections?: CodeSection[];
  matchedMemories?: LearnedMemory[];
  image?: { data: string; mimeType: string };
  groundingSources?: { uri: string; title?: string }[];
  modelUsed?: string;
  isThinking?: boolean;
}

export interface Payment {
  id: string;
  userId: string;
  userEmail: string;
  amount: number;
  status: 'succeeded' | 'failed';
  plan: 'Pro' | 'Enterprise';
  period: 'monthly' | 'yearly';
  timestamp: string;
}

export interface ApiLog {
  id: string;
  userId: string;
  email: string;
  endpoint: string;
  modelUsed: string;
  responseTimeMs: number;
  tokensUsed: number;
  timestamp: string;
  success?: boolean;
}

export interface AdminStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  totalRequests: number;
  dailySignups: { date: string; count: number }[];
  mostActiveUsers: { email: string; requests: number; plan: string }[];
  errorLogs: { message: string; timestamp: string; code?: string }[];
  avgLatency?: number;
  mrrRevenue?: number;
}
