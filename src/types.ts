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
