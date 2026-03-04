
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Provider, Message, Thread, Artifact, ProviderConfig } from '@/lib/types';
import { promptResponseGeneration } from '@/ai/flows/prompt-response-generation';

const STORAGE_KEY = 'zerogpt_threads_v3';
const CONFIG_KEY = 'zerogpt_config_v3';

const DEFAULT_CONFIG: ProviderConfig = {
  ollamaBaseUrl: 'http://localhost:11434',
  lmstudioBaseUrl: 'http://localhost:1234',
  huggingfaceApiKey: '',
  huggingfaceModel: 'meta-llama/Llama-3.2-3B-Instruct',
};

export function useZeroGPT() {
  const [state, setState] = useState<AppState>({
    currentProvider: 'ollama',
    providersStatus: {
      ollama: 'checking',
      lmstudio: 'checking',
      huggingface: 'online',
    },
    activeTools: ['web_search', 'file_reader'],
    threads: [],
    activeThreadId: null,
    isSidebarOpen: true,
    vramUsage: 24,
    config: DEFAULT_CONFIG,
    availableModels: [],
    selectedModel: '',
  });

  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  const fetchModels = useCallback(async (provider: Provider, config: ProviderConfig) => {
    // Use AbortController for timeouts to prevent hanging fetches
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
      let models: string[] = [];
      if (provider === 'ollama') {
        if (!config.ollamaBaseUrl) return [];
        // Catch fetch error immediately to prevent bubble-up TypeErrors
        const res = await fetch(`${config.ollamaBaseUrl}/api/tags`, { 
          signal: controller.signal 
        }).catch(() => null);
        
        if (!res || !res.ok) {
          clearTimeout(timeoutId);
          return [];
        }
        const data = await res.json();
        models = data.models?.map((m: any) => m.name) || [];
      } else if (provider === 'lmstudio') {
        if (!config.lmstudioBaseUrl) return [];
        const res = await fetch(`${config.lmstudioBaseUrl}/v1/models`, { 
          signal: controller.signal 
        }).catch(() => null);
        
        if (!res || !res.ok) {
          clearTimeout(timeoutId);
          return [];
        }
        const data = await res.json();
        models = data.data?.map((m: any) => m.id) || [];
      } else if (provider === 'huggingface') {
        models = [config.huggingfaceModel];
      }

      clearTimeout(timeoutId);
      
      setState(prev => ({
        ...prev,
        availableModels: Array.from(new Set([...prev.availableModels, ...models])),
        selectedModel: prev.selectedModel || models[0] || '',
      }));
      return models;
    } catch (e) {
      clearTimeout(timeoutId);
      return [];
    }
  }, []);

  const checkProviderStatus = useCallback(async (provider: Provider, config: ProviderConfig) => {
    setState(prev => ({
      ...prev,
      providersStatus: { ...prev.providersStatus, [provider]: 'checking' }
    }));

    try {
      const models = await fetchModels(provider, config);
      const isOnline = models.length > 0 || (provider === 'huggingface' && config.huggingfaceApiKey.length > 0);
      
      setState(prev => ({
        ...prev,
        providersStatus: { ...prev.providersStatus, [provider]: isOnline ? 'online' : 'offline' }
      }));
      return isOnline;
    } catch (err) {
      setState(prev => ({
        ...prev,
        providersStatus: { ...prev.providersStatus, [provider]: 'offline' }
      }));
      return false;
    }
  }, [fetchModels]);

  const checkAllProviders = useCallback(async (config: ProviderConfig) => {
    const providers: Provider[] = ['ollama', 'lmstudio', 'huggingface'];
    for (const p of providers) {
      checkProviderStatus(p, config);
    }
  }, [checkProviderStatus]);

  useEffect(() => {
    const savedThreads = localStorage.getItem(STORAGE_KEY);
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    
    let threads: Thread[] = [];
    let config = DEFAULT_CONFIG;

    if (savedThreads) {
      try {
        threads = JSON.parse(savedThreads);
      } catch (e) {
        threads = [];
      }
    }

    if (threads.length === 0) {
      threads = [{
        id: 'welcome',
        title: 'Loom Initialized',
        messages: [{
          id: 'welcome-msg',
          role: 'assistant',
          content: '### ZeroGPT v1.0.5 // PROD\n\nReal-time provider bridge active. Local nodes detected. Please verify your endpoints in the Orbital Dock.',
          timestamp: Date.now(),
        }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }];
    }

    if (savedConfig) {
      try {
        config = { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) };
      } catch (e) {
        config = DEFAULT_CONFIG;
      }
    }

    setState(prev => ({ 
      ...prev, 
      threads, 
      activeThreadId: threads[0]?.id || null,
      config
    }));

    checkAllProviders(config);
  }, [checkAllProviders]);

  useEffect(() => {
    if (state.threads.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads));
    }
  }, [state.threads]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config));
  }, [state.config]);

  const activeThread = state.threads.find(t => t.id === state.activeThreadId);

  const createThread = useCallback(() => {
    const newThread: Thread = {
      id: crypto.randomUUID(),
      title: 'New Stitch',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState(prev => ({
      ...prev,
      threads: [newThread, ...prev.threads],
      activeThreadId: newThread.id,
    }));
  }, []);

  const setActiveThread = useCallback((id: string) => {
    setState(prev => ({ ...prev, activeThreadId: id }));
  }, []);

  const setProvider = useCallback((provider: Provider) => {
    setState(prev => ({ ...prev, currentProvider: provider }));
  }, []);

  const updateConfig = useCallback((updates: Partial<ProviderConfig>) => {
    setState(prev => ({
      ...prev,
      config: { ...prev.config, ...updates }
    }));
  }, []);

  const toggleTool = useCallback((tool: string) => {
    setState(prev => ({
      ...prev,
      activeTools: prev.activeTools.includes(tool)
        ? prev.activeTools.filter(t => t !== tool)
        : [...prev.activeTools, tool]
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

  const sendMessage = useCallback(async (content: string) => {
    const currentState = stateRef.current;
    if (!currentState.activeThreadId || !content.trim()) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t =>
        t.id === prev.activeThreadId
          ? { ...t, messages: [...t.messages, userMsg], updatedAt: Date.now() }
          : t
      )
    }));

    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    };

    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t =>
        t.id === prev.activeThreadId
          ? { ...t, messages: [...t.messages, assistantMsg] }
          : t
      )
    }));

    try {
      const { currentProvider, config, selectedModel } = currentState;
      let fullResponse = '';

      const updateUI = (chunk: string) => {
        fullResponse += chunk;
        setState(prev => ({
          ...prev,
          threads: prev.threads.map(t =>
            t.id === prev.activeThreadId
              ? {
                  ...t,
                  messages: t.messages.map(m =>
                    m.id === assistantMsgId ? { ...m, content: fullResponse } : m
                  )
                }
              : t
          )
        }));
      };

      if (currentProvider === 'ollama') {
        const response = await fetch(`${config.ollamaBaseUrl}/api/chat`, {
          method: 'POST',
          body: JSON.stringify({
            model: selectedModel || 'llama3',
            messages: [{ role: 'user', content }],
            stream: true,
          }),
        });

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader");

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = new TextDecoder().decode(value);
          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            try {
              const json = JSON.parse(line);
              if (json.message?.content) updateUI(json.message.content);
            } catch (e) {}
          }
        }
      } else if (currentProvider === 'lmstudio') {
        const response = await fetch(`${config.lmstudioBaseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: selectedModel,
            messages: [{ role: 'user', content }],
            stream: true,
          }),
        });

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader");

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = new TextDecoder().decode(value);
          const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
          for (const line of lines) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') break;
            try {
              const json = JSON.parse(dataStr);
              if (json.choices?.[0]?.delta?.content) updateUI(json.choices[0].delta.content);
            } catch (e) {}
          }
        }
      } else {
        const result = await promptResponseGeneration({ prompt: content });
        updateUI(result.response);
      }

      setState(prev => ({
        ...prev,
        threads: prev.threads.map(t =>
          t.id === prev.activeThreadId
            ? {
                ...t,
                messages: t.messages.map(m =>
                  m.id === assistantMsgId ? { ...m, isStreaming: false, content: fullResponse } : m
                )
              }
            : t
        )
      }));

    } catch (err: any) {
      setState(prev => ({
        ...prev,
        threads: prev.threads.map(t =>
          t.id === prev.activeThreadId
            ? {
                ...t,
                messages: t.messages.map(m =>
                  m.id === assistantMsgId ? { 
                    ...m, 
                    content: `ERROR: Failed to connect to ${currentState.currentProvider}. Ensure the service is running and OLLAMA_ORIGINS is configured.`, 
                    isStreaming: false 
                  } : m
                )
              }
            : t
        )
      }));
    }
  }, []);

  return {
    ...state,
    activeThread,
    sendMessage,
    createThread,
    setActiveThread,
    setProvider,
    updateConfig,
    testProvider,
    toggleTool,
    setSidebarOpen,
    setSelectedModel,
  };
}
