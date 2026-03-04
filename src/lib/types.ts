
export type Provider = 'ollama' | 'lmstudio' | 'huggingface';

export interface ProviderConfig {
  ollamaBaseUrl: string;
  lmstudioBaseUrl: string;
  huggingfaceApiKey: string;
  huggingfaceModel: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  artifacts?: Artifact[];
  toolsUsed?: string[];
  isStreaming?: boolean;
  summarizedContext?: string; // Stores context summary used for this response
}

export interface Artifact {
  type: 'code' | 'table' | 'image' | 'chart';
  title?: string;
  language?: string;
  content: string;
}

export interface Thread {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  currentProvider: Provider;
  providersStatus: Record<Provider, 'online' | 'offline' | 'checking'>;
  activeTools: string[];
  threads: Thread[];
  activeThreadId: string | null;
  isSidebarOpen: boolean;
  vramUsage: number; // 0 to 100 percentage
  config: ProviderConfig;
}
