
export type Provider = 'ollama' | 'lmstudio' | 'huggingface';

export interface Framework {
  id: string;
  name: string;
  description: string;
  category: 'Structural' | 'Reasoning' | 'Strategic' | 'Business' | 'Academic' | 'Creative' | 'Technical' | 'Ethical' | 'Linguistic' | 'Meta';
  complexity: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  usecases: string[];
  keypoints: string[];
  content: string;
}

export interface LinguisticControl {
  id: string;
  name: string;
  category: 'Tone' | 'Structure' | 'Vocabulary' | 'Logic' | 'Safety' | 'Perspective' | 'Format' | 'Interaction' | 'Temporal' | 'Language';
  description: string;
  system_instruction: string;
  usecases: string[];
  keypoints: string[];
}

export interface Persona {
  id: string;
  name: string;
  category: 'Academic' | 'Corporate' | 'Creative' | 'Technical' | 'Historical' | 'Abstract' | 'Legal' | 'Education' | 'Medical' | 'Data';
  description: string;
  system_prompt: string;
  tags: string[];
  default_temp: number;
  usecases: string[];
  keypoints: string[];
}

export interface ProviderConfig {
  ollamaBaseUrl: string;
  lmstudioBaseUrl: string;
  huggingfaceApiKey: string;
  huggingfaceModel: string;
  // System Configuration (IDs)
  activePersonaId: string;
  activeFrameworkId: string;
  activeLinguisticIds: string[];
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
  configAtTime?: {
    persona: string;
    framework: string;
  };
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
