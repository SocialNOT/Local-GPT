
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Provider, Message, Thread, Artifact, ProviderConfig } from '@/lib/types';
import { PERSONAS } from '@/lib/constants/personas';
import { FRAMEWORKS } from '@/lib/constants/frameworks';
import { LINGUISTICS } from '@/lib/constants/linguistics';

const STORAGE_KEY = 'zerogpt_threads_v6';
const CONFIG_KEY = 'zerogpt_config_v6';

const DEFAULT_CONFIG: ProviderConfig = {
  ollamaBaseUrl: 'http://localhost:11434',
  lmstudioBaseUrl: 'http://localhost:1234',
  huggingfaceApiKey: '',
  huggingfaceModel: 'meta-llama/Llama-3.2-3B-Instruct',
  activePersonaId: 'scholar',
  activeFrameworkId: 'race',
  activeLinguisticIds: ['tone-no-yapping'],
};

export const AVAILABLE_TOOLS = [
  { id: 'ground', name: 'GROUND', icon: 'Search' },
  { id: 'think', name: 'THINK', icon: 'Brain' },
  { id: 'vision', name: 'VISION', icon: 'Eye' },
  { id: 'research', name: 'RESEARCH', icon: 'Microscope' },
  { id: 'voice', name: 'VOICE', icon: 'Mic' },
  { id: 'math', name: 'MATH', icon: 'FileText' },
  { id: 'code', name: 'CODE', icon: 'Terminal' },
  { id: 'logic', name: 'LOGIC', icon: 'LineChart' },
  { id: 'strategy', name: 'STRATEGY', icon: 'Signpost' },
  { id: 'vault', name: 'VAULT', icon: 'Database' },
  { id: 'abstract', name: 'ABSTRACT', icon: 'Activity' },
  { id: 'novelty', name: 'NOVELTY', icon: 'Sparkles' },
];

interface ZeroGPTContextType extends AppState {
  activeThread: Thread | undefined;
  sendMessage: (content: string) => Promise<void>;
  createThread: () => void;
  setActiveThread: (id: string) => void;
  setProvider: (provider: Provider) => void;
  updateConfig: (updates: Partial<ProviderConfig>) => void;
  testProvider: (p: Provider) => Promise<boolean>;
  toggleTool: (tool: string) => void;
  setSidebarOpen: (open: boolean) => void;
  setSelectedModel: (model: string) => void;
  regenerateMessage: (messageId: string) => Promise<void>;
  translateMessage: (messageId: string, languageName: string) => Promise<void>;
}

const ZeroGPTContext = createContext<ZeroGPTContextType | null>(null);

export function ZeroGPTProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentProvider: 'ollama',
    providersStatus: {
      ollama: 'checking',
      lmstudio: 'checking',
      huggingface: 'online',
    },
    activeTools: ['ground', 'code'],
    threads: [],
    activeThreadId: null,
    isSidebarOpen: true,
    vramUsage: 32,
    config: DEFAULT_CONFIG,
    availableModels: [],
    selectedModel: '',
  });

  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  const fetchModels = useCallback(async (provider: Provider, config: ProviderConfig) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
      let models: string[] = [];
      if (provider === 'ollama') {
        const res = await fetch(`${config.ollamaBaseUrl}/api/tags`, { signal: controller.signal }).catch(() => null);
        if (res?.ok) {
          const data = await res.json();
          models = data.models?.map((m: any) => m.name) || [];
        }
      } else if (provider === 'lmstudio') {
        const res = await fetch(`${config.lmstudioBaseUrl}/v1/models`, { signal: controller.signal }).catch(() => null);
        if (res?.ok) {
          const data = await res.json();
          models = data.data?.map((m: any) => m.id) || [];
        }
      } else if (provider === 'huggingface') {
        models = [config.huggingfaceModel];
      }
      clearTimeout(timeoutId);
      return models;
    } catch (e) {
      return [];
    }
  }, []);

  const checkProviderStatus = useCallback(async (provider: Provider, config: ProviderConfig) => {
    setState(prev => ({
      ...prev,
      providersStatus: { ...prev.providersStatus, [provider]: 'checking' }
    }));

    const models = await fetchModels(provider, config);
    const isOnline = models.length > 0;
    
    setState(prev => {
      const newModels = Array.from(new Set([...prev.availableModels, ...models]));
      return {
        ...prev,
        availableModels: newModels,
        selectedModel: prev.selectedModel || newModels[0] || '',
        providersStatus: { ...prev.providersStatus, [provider]: isOnline ? 'online' : 'offline' }
      };
    });
    return isOnline;
  }, [fetchModels]);

  const checkAllProviders = useCallback(async (config: ProviderConfig) => {
    ['ollama', 'lmstudio', 'huggingface'].forEach(p => checkProviderStatus(p as Provider, config));
  }, [checkProviderStatus]);

  useEffect(() => {
    const savedThreads = localStorage.getItem(STORAGE_KEY);
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    let threads: Thread[] = [];
    let config = DEFAULT_CONFIG;

    if (savedThreads) {
      try { threads = JSON.parse(savedThreads); } catch (e) { threads = []; }
    }
    if (threads.length === 0) {
      threads = [{
        id: 'welcome',
        title: 'System Initialized',
        messages: [{
          id: 'welcome-msg',
          role: 'assistant',
          content: '### ZeroGPT // Skill Node Ready\n\nStacked config: **Scholastic Framework** with **R.A.C.E** structural locks.',
          timestamp: Date.now(),
        }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }];
    }
    if (savedConfig) {
      try { config = { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) }; } catch (e) { config = DEFAULT_CONFIG; }
    }

    setState(prev => ({ ...prev, threads, activeThreadId: threads[0]?.id || null, config }));
    checkAllProviders(config);
  }, [checkAllProviders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads));
  }, [state.threads]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config));
  }, [state.config]);

  const createThread = useCallback(() => {
    const newThread: Thread = {
      id: crypto.randomUUID(),
      title: 'New Stitch',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState(prev => ({ ...prev, threads: [newThread, ...prev.threads], activeThreadId: newThread.id }));
  }, []);

  const setActiveThread = useCallback((id: string) => {
    setState(prev => ({ ...prev, activeThreadId: id }));
  }, []);

  const setProvider = useCallback((provider: Provider) => {
    setState(prev => ({ ...prev, currentProvider: provider }));
  }, []);

  const updateConfig = useCallback((updates: Partial<ProviderConfig>) => {
    setState(prev => ({ ...prev, config: { ...prev.config, ...updates } }));
  }, []);

  const toggleTool = useCallback((tool: string) => {
    setState(prev => ({
      ...prev,
      activeTools: prev.activeTools.includes(tool) ? prev.activeTools.filter(t => t !== tool) : [...prev.activeTools, tool]
    }));
  }, []);

  const setSidebarOpen = useCallback((open: boolean) => {
    setState(prev => ({ ...prev, isSidebarOpen: open }));
  }, []);

  const setSelectedModel = useCallback((model: string) => {
    setState(prev => ({ ...prev, selectedModel: model }));
  }, []);

  const testProvider = useCallback(async (p: Provider) => {
    return checkProviderStatus(p, stateRef.current.config);
  }, [checkProviderStatus]);

  const executeRequest = useCallback(async (
    systemPrompt: string, 
    userContent: string, 
    assistantMsgId: string, 
    threadId: string,
    model: string,
    provider: Provider,
    config: ProviderConfig
  ) => {
    try {
      let fullResponse = '';
      const updateUI = (chunk: string) => {
        fullResponse += chunk;
        setState(prev => ({
          ...prev,
          threads: prev.threads.map(t => t.id === threadId ? {
            ...t,
            messages: t.messages.map(m => m.id === assistantMsgId ? { ...m, content: fullResponse } : m)
          } : t)
        }));
      };

      if (provider === 'ollama') {
        const response = await fetch(`${config.ollamaBaseUrl}/api/chat`, {
          method: 'POST',
          body: JSON.stringify({
            model: model || 'llama3',
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
            stream: true,
          }),
        });
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;
          decoder.decode(value).split('\n').filter(Boolean).forEach(line => {
            try { if (JSON.parse(line).message?.content) updateUI(JSON.parse(line).message.content); } catch (e) {}
          });
        }
      } else if (provider === 'lmstudio') {
        const response = await fetch(`${config.lmstudioBaseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: model,
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
            stream: true,
          }),
        });
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;
          decoder.decode(value).split('\n').filter(l => l.startsWith('data: ')).forEach(line => {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') return;
            try { if (JSON.parse(dataStr).choices?.[0]?.delta?.content) updateUI(JSON.parse(dataStr).choices[0].delta.content); } catch (e) {}
          });
        }
      } else {
        const response = await fetch('/api/chat/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: userContent, systemInstructions: systemPrompt }),
        });
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;
          updateUI(decoder.decode(value));
        }
      }

      setState(prev => ({
        ...prev,
        threads: prev.threads.map(t => t.id === threadId ? {
          ...t,
          messages: t.messages.map(m => m.id === assistantMsgId ? { ...m, isStreaming: false } : m)
        } : t)
      }));
    } catch (err) {
      updateUI(`ERROR: Connection lost to node. Check bridge status.`);
    }
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const s = stateRef.current;
    if (!s.activeThreadId || !content.trim()) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content, timestamp: Date.now() };
    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: Message = { 
      id: assistantMsgId, 
      role: 'assistant', 
      content: '', 
      timestamp: Date.now(), 
      isStreaming: true,
      configAtTime: {
        persona: s.config.activePersonaId,
        framework: s.config.activeFrameworkId
      }
    };

    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t => t.id === prev.activeThreadId 
        ? { ...t, messages: [...t.messages, userMsg, assistantMsg], updatedAt: Date.now() } 
        : t)
    }));

    const persona = PERSONAS.find(p => p.id === s.config.activePersonaId) || PERSONAS[0];
    const framework = FRAMEWORKS.find(f => f.id === s.config.activeFrameworkId) || FRAMEWORKS[0];
    const linguistics = LINGUISTICS.filter(l => s.config.activeLinguisticIds.includes(l.id));

    const systemPrompt = `
      PRIMARY ROLE: ${persona.system_prompt}
      REASONING FRAMEWORK: ${framework.content}
      LINGUISTIC CONSTRAINTS:
      ${linguistics.map(l => `- ${l.name}: ${l.system_instruction}`).join('\n')}
      ACTIVE MODULES: ${s.activeTools.join(', ')}
    `.trim();

    await executeRequest(systemPrompt, content, assistantMsgId, s.activeThreadId, s.selectedModel, s.currentProvider, s.config);
  }, [executeRequest]);

  const regenerateMessage = useCallback(async (messageId: string) => {
    const s = stateRef.current;
    const thread = s.threads.find(t => t.id === s.activeThreadId);
    if (!thread) return;

    const msgIndex = thread.messages.findIndex(m => m.id === messageId);
    if (msgIndex <= 0) return;

    const userMsg = thread.messages[msgIndex - 1];
    if (userMsg.role !== 'user') return;

    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t => t.id === s.activeThreadId ? {
        ...t,
        messages: t.messages.map(m => m.id === messageId ? { ...m, content: '', isStreaming: true } : m)
      } : t)
    }));

    const persona = PERSONAS.find(p => p.id === s.config.activePersonaId) || PERSONAS[0];
    const framework = FRAMEWORKS.find(f => f.id === s.config.activeFrameworkId) || FRAMEWORKS[0];
    const systemPrompt = `Role: ${persona.system_prompt}\nFramework: ${framework.content}`;

    await executeRequest(systemPrompt, userMsg.content, messageId, s.activeThreadId!, s.selectedModel, s.currentProvider, s.config);
  }, [executeRequest]);

  const translateMessage = useCallback(async (messageId: string, languageName: string) => {
    const s = stateRef.current;
    const thread = s.threads.find(t => t.id === s.activeThreadId);
    const msg = thread?.messages.find(m => m.id === messageId);
    if (!msg) return;

    const originalContent = msg.content;
    
    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t => t.id === s.activeThreadId ? {
        ...t,
        messages: t.messages.map(m => m.id === messageId ? { ...m, content: '', isStreaming: true } : m)
      } : t)
    }));

    const systemPrompt = `Translate the provided text into ${languageName}. Preserve all technical formatting, code blocks, and markdown structure. Respond ONLY with the translation.`;
    await executeRequest(systemPrompt, originalContent, messageId, s.activeThreadId!, s.selectedModel, s.currentProvider, s.config);
  }, [executeRequest]);

  const value = {
    ...state,
    activeThread: state.threads.find(t => t.id === state.activeThreadId),
    sendMessage,
    createThread,
    setActiveThread,
    setProvider,
    updateConfig,
    testProvider,
    toggleTool,
    setSidebarOpen,
    setSelectedModel,
    regenerateMessage,
    translateMessage,
  };

  return <ZeroGPTContext.Provider value={value}>{children}</ZeroGPTContext.Provider>;
}

export function useZeroGPT() {
  const context = useContext(ZeroGPTContext);
  if (!context) {
    throw new Error("useZeroGPT must be used within a ZeroGPTProvider");
  }
  return context;
}
