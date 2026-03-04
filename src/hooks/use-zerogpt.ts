
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Provider, Message, Thread, Artifact, ProviderConfig, PersonaType, FrameworkType, ToneType, LengthType } from '@/lib/types';

const STORAGE_KEY = 'zerogpt_threads_v4';
const CONFIG_KEY = 'zerogpt_config_v4';

const DEFAULT_CONFIG: ProviderConfig = {
  ollamaBaseUrl: 'http://localhost:11434',
  lmstudioBaseUrl: 'http://localhost:1234',
  huggingfaceApiKey: '',
  huggingfaceModel: 'meta-llama/Llama-3.2-3B-Instruct',
  systemPersona: 'standard',
  systemFramework: 'direct',
  linguisticTone: 'professional',
  linguisticLength: 'detailed',
};

const PERSONA_PROMPTS: Record<PersonaType, string> = {
  standard: "You are a helpful and versatile AI assistant.",
  expert: "You are a world-class expert in the relevant field. Provide precise, technical, and rigorous answers.",
  creative: "You are a highly creative storyteller and thinker. Use evocative language and imaginative analogies.",
  simplifier: "Explain complex concepts as if I am 5 years old. Use simple analogies and avoid technical jargon.",
  coder: "You are an elite software architect. Focus on clean code, performance, and best practices."
};

const FRAMEWORK_PROMPTS: Record<FrameworkType, string> = {
  direct: "Provide a direct and clear answer immediately.",
  'step-by-step': "Think step-by-step. Break down your reasoning into logical sequences before providing the final answer.",
  'first-principles': "Use first-principles thinking. Break the problem down into fundamental truths and build up from there.",
  socratic: "Use the Socratic method. Guide me to the answer by asking insightful questions rather than giving it directly."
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

  // Persistence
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
          content: '### ZeroGPT // Persona Node Ready\n\nConfigure your model behavior in the settings panel.',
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
    if (state.threads.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads));
  }, [state.threads]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config));
  }, [state.config]);

  // Actions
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

  const sendMessage = useCallback(async (content: string) => {
    const s = stateRef.current;
    if (!s.activeThreadId || !content.trim()) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content, timestamp: Date.now() };
    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: Message = { id: assistantMsgId, role: 'assistant', content: '', timestamp: Date.now(), isStreaming: true };

    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t => t.id === prev.activeThreadId 
        ? { ...t, messages: [...t.messages, userMsg, assistantMsg], updatedAt: Date.now() } 
        : t)
    }));

    // Construct System Context
    const systemPrompt = `
      ${PERSONA_PROMPTS[s.config.systemPersona]}
      Reasoning Framework: ${FRAMEWORK_PROMPTS[s.config.systemFramework]}
      Output Constraints: 
      - Tone: ${s.config.linguisticTone}
      - Complexity: ${s.config.linguisticLength}
    `.trim();

    try {
      let fullResponse = '';
      const updateUI = (chunk: string) => {
        fullResponse += chunk;
        setState(prev => ({
          ...prev,
          threads: prev.threads.map(t => t.id === prev.activeThreadId ? {
            ...t,
            messages: t.messages.map(m => m.id === assistantMsgId ? { ...m, content: fullResponse } : m)
          } : t)
        }));
      };

      if (s.currentProvider === 'ollama') {
        const response = await fetch(`${s.config.ollamaBaseUrl}/api/chat`, {
          method: 'POST',
          body: JSON.stringify({
            model: s.selectedModel || 'llama3',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content }
            ],
            stream: true,
          }),
        });
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          chunk.split('\n').filter(Boolean).forEach(line => {
            try { if (JSON.parse(line).message?.content) updateUI(JSON.parse(line).message.content); } catch (e) {}
          });
        }
      } else if (s.currentProvider === 'lmstudio') {
        const response = await fetch(`${s.config.lmstudioBaseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: s.selectedModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content }
            ],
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
        // Cloud Stream
        const response = await fetch('/api/chat/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            prompt: content,
            systemInstructions: systemPrompt
          }),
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
        threads: prev.threads.map(t => t.id === prev.activeThreadId ? {
          ...t,
          messages: t.messages.map(m => m.id === assistantMsgId ? { ...m, isStreaming: false } : m)
        } : t)
      }));
    } catch (err) {
      updateUI(`ERROR: Connection failed to ${s.currentProvider}. node check recommended.`);
    }
  }, []);

  return {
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
  };
}
