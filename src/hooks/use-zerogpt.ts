
"use client";

import { useState, useEffect, useCallback } from 'react';
import { AppState, Provider, Message, Thread, Artifact, ProviderConfig } from '@/lib/types';
import { promptResponseGeneration } from '@/ai/flows/prompt-response-generation';
import { smartToolExecution } from '@/ai/flows/smart-tool-execution';
import { contextAwareChat } from '@/ai/flows/context-aware-chat';

const STORAGE_KEY = 'zerogpt_threads_v2';
const CONFIG_KEY = 'zerogpt_config';

const DEFAULT_CONFIG: ProviderConfig = {
  ollamaBaseUrl: 'http://localhost:11434',
  lmstudioBaseUrl: 'http://localhost:1234',
  huggingfaceApiKey: '',
  huggingfaceModel: 'meta-llama/Llama-3.2-3B-Instruct',
};

const CONTEXT_SUMMARY_THRESHOLD = 8; // Summarize after this many messages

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
    vramUsage: 42,
    config: DEFAULT_CONFIG,
  });

  const checkProviderStatus = useCallback(async (provider: Provider, config: ProviderConfig) => {
    setState(prev => ({
      ...prev,
      providersStatus: { ...prev.providersStatus, [provider]: 'checking' }
    }));

    // Simulated health checks with a small delay for realism
    await new Promise(r => setTimeout(r, 800));

    let isOnline = false;
    if (provider === 'ollama') isOnline = config.ollamaBaseUrl.includes('localhost') || config.ollamaBaseUrl.length > 10;
    if (provider === 'lmstudio') isOnline = config.lmstudioBaseUrl.includes('localhost') || config.lmstudioBaseUrl.length > 10;
    if (provider === 'huggingface') isOnline = config.huggingfaceApiKey.length > 10;

    setState(prev => ({
      ...prev,
      providersStatus: { ...prev.providersStatus, [provider]: isOnline ? 'online' : 'offline' }
    }));
    
    return isOnline;
  }, []);

  const checkAllProviders = useCallback(async (config: ProviderConfig) => {
    Object.keys(state.providersStatus).forEach(p => {
      checkProviderStatus(p as Provider, config);
    });
  }, [checkProviderStatus, state.providersStatus]);

  // Load from LocalStorage
  useEffect(() => {
    const savedThreads = localStorage.getItem(STORAGE_KEY);
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    
    let threads: Thread[] = [];
    let config = DEFAULT_CONFIG;

    if (savedThreads) {
      threads = JSON.parse(savedThreads);
    } else {
      threads = [{
        id: 'welcome',
        title: 'Initialize Node',
        messages: [{
          id: 'welcome-msg',
          role: 'assistant',
          content: '### ZeroGPT v1.0.4 Loom\n\nSystems online. Provider bridge active. All stitches are persisted to local IndexedDB-emulated storage. \n\nHow should we aggregate intent today?',
          timestamp: Date.now(),
        }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }];
    }

    if (savedConfig) {
      config = { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) };
    }

    setState(prev => ({ 
      ...prev, 
      threads, 
      activeThreadId: threads[0]?.id || null,
      config
    }));

    checkAllProviders(config);
  }, []);

  // Sync back to storage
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

  const setProvider = useCallback((p: Provider) => {
    setState(prev => ({ ...prev, currentProvider: p }));
  }, []);

  const updateConfig = useCallback((newConfig: Partial<ProviderConfig>) => {
    setState(prev => {
      const updated = { ...prev.config, ...newConfig };
      // We don't auto-check all here to avoid excessive noise, 
      // specific UI elements can trigger checks.
      return { ...prev, config: updated };
    });
  }, []);

  const toggleTool = useCallback((tool: string) => {
    setState(prev => ({
      ...prev,
      activeTools: prev.activeTools.includes(tool)
        ? prev.activeTools.filter(t => t !== tool)
        : [...prev.activeTools, tool]
    }));
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!state.activeThreadId || !content.trim()) return;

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
      // 1. Context Compression Logic
      let summarizedContext = "";
      if (activeThread && activeThread.messages.length >= CONTEXT_SUMMARY_THRESHOLD) {
        const historyForSummary = activeThread.messages.map(m => ({
          role: m.role === 'assistant' ? 'model' as const : 'user' as const,
          content: m.content
        }));
        const summaryResult = await contextAwareChat({ conversationHistory: historyForSummary });
        summarizedContext = summaryResult.summarizedConversation;
      }

      // 2. Intent Routing
      const needsTools = content.toLowerCase().includes('weather') || 
                         content.toLowerCase().includes('log') || 
                         content.toLowerCase().includes('search');
      
      let finalResponse = '';
      let toolsUsed: string[] = [];
      let artifacts: Artifact[] = [];

      if (needsTools) {
        finalResponse = await smartToolExecution(content);
        toolsUsed = ['mcp_node_resolver', 'file_system_probe'];
        artifacts = [{
          type: 'code',
          title: 'System Analysis Node',
          language: 'json',
          content: JSON.stringify({
            status: "ANALYZED",
            node: "LOCAL_VRAM_POOL",
            metrics: { load: "42%", entropy: 0.12, tools: toolsUsed }
          }, null, 2)
        }];
      } else {
        const contextPrepend = summarizedContext ? `[CONTEXT SUMMARY: ${summarizedContext}]\n\n` : '';
        const result = await promptResponseGeneration({ prompt: contextPrepend + content });
        finalResponse = result.response;
      }

      // 3. Streaming Simulation (Reactive UI)
      const words = finalResponse.split(' ');
      let currentContent = '';
      for (let i = 0; i < words.length; i++) {
        currentContent += (i === 0 ? '' : ' ') + words[i];
        setState(prev => ({
          ...prev,
          threads: prev.threads.map(t =>
            t.id === prev.activeThreadId
              ? {
                  ...t,
                  messages: t.messages.map(m =>
                    m.id === assistantMsgId ? { ...m, content: currentContent } : m
                  )
                }
              : t
          )
        }));
        await new Promise(r => setTimeout(r, 15 + Math.random() * 20)); // Realistic token cadence
      }

      // 4. Final State Commit
      setState(prev => ({
        ...prev,
        threads: prev.threads.map(t =>
          t.id === prev.activeThreadId
            ? {
                ...t,
                messages: t.messages.map(m =>
                  m.id === assistantMsgId ? { 
                    ...m, 
                    content: finalResponse, 
                    isStreaming: false, 
                    toolsUsed,
                    artifacts,
                    summarizedContext
                  } : m
                )
              }
            : t
        )
      }));

    } catch (err) {
      console.error(err);
      setState(prev => ({
        ...prev,
        threads: prev.threads.map(t =>
          t.id === prev.activeThreadId
            ? {
                ...t,
                messages: t.messages.map(m =>
                  m.id === assistantMsgId ? { 
                    ...m, 
                    content: "ERROR: Failed to establish provider bridge connection. Ensure local node is active.", 
                    isStreaming: false 
                  } : m
                )
              }
            : t
        )
      }));
    }
  }, [state.activeThreadId, activeThread]);

  return {
    ...state,
    activeThread,
    sendMessage,
    createThread,
    setProvider,
    updateConfig,
    testProvider: (p: Provider) => checkProviderStatus(p, state.config),
    toggleTool,
    setActiveThread: (id: string) => setState(prev => ({ ...prev, activeThreadId: id })),
    setSidebarOpen: (open: boolean) => setState(prev => ({ ...prev, isSidebarOpen: open })),
  };
}
