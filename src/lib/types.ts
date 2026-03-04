
export type Provider = 'ollama' | 'lmstudio' | 'huggingface';

export type PersonaType = 'standard' | 'expert' | 'creative' | 'simplifier' | 'coder';
export type FrameworkType = 'direct' | 'step-by-step' | 'first-principles' | 'socratic';
export type ToneType = 'professional' | 'casual' | 'clinical' | 'enthusiastic';
export type LengthType = 'concise' | 'detailed' | 'bulleted';

export interface ProviderConfig {
  ollamaBaseUrl: string;
  lmstudioBaseUrl: string;
  huggingfaceApiKey: string;
  huggingfaceModel: string;
  // System Configuration
  systemPersona: PersonaType;
  systemFramework: FrameworkType;
  linguisticTone: ToneType;
  linguisticLength: LengthType;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  artifacts?: Artifact[];
  toolsUsed?: string[];
  isStreaming?: boolean;
  summarizedContext?: string;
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
  vramUsage: number;
  config: ProviderConfig;
  availableModels: string[];
  selectedModel: string;
}
