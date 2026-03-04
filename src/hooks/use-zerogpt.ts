"use client";

import { useState, useEffect, useCallback } from 'react';
import { AppState, Provider, Message, Thread, Artifact } from '@/lib/types';
import { promptResponseGeneration } from '@/ai/flows/prompt-response-generation';
import { smartToolExecution } from '@/ai/flows/smart-tool-execution';

const STORAGE_KEY = 'zerogpt_threads';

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
  });

  // Load from IndexedDB/LocalStorage (Simulation)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setState(prev => ({ ...prev, threads: parsed, activeThreadId: parsed[0]?.id || null }));
    } else {
      const initialThread: Thread = {
        id: 'welcome',
        title: 'New Stitch',
        messages: [{
          id: 'welcome-msg',
          role: 'assistant',
          content: 'ZeroGPT initialized. Systems online. Waiting for input...',
          timestamp: Date.now(),
        }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setState(prev => ({ ...prev, threads: [initialThread], activeThreadId: 'welcome' }));
    }

    // Ping providers simulation
    const timer = setTimeout(() => {
      setState(prev => ({
        ...prev,
        providersStatus: {
          ollama: 'online',
          lmstudio: 'offline',
          huggingface: 'online',
        }
      }));
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Sync back to storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads));
  }, [state.threads]);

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

    // Update state with user message
    setState(prev => ({
      ...prev,
      threads: prev.threads.map(t =>
        t.id === prev.activeThreadId
          ? { ...t, messages: [...t.messages, userMsg], updatedAt: Date.now() }
          : t
      )
    }));

    // Simulated streaming response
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
      // Logic for tool detection (simulation of MCP Interceptor)
      const needsTools = content.toLowerCase().includes('weather') || content.toLowerCase().includes('log');
      
      let finalResponse = '';
      let toolsUsed: string[] = [];
      let artifacts: Artifact[] = [];

      if (needsTools) {
        const toolResult = await smartToolExecution(content);
        finalResponse = toolResult;
        toolsUsed = ['get_weather', 'read_file'];
        artifacts = [{
          type: 'code',
          title: 'System Logs',
          language: 'log',
          content: '[INFO] 12:00:01 - Orbital Dock Heartbeat: OK\n[WARN] 12:05:42 - VRAM Peak detected'
        }];
      } else {
        const result = await promptResponseGeneration({ prompt: content });
        finalResponse = result.response;
      }

      // Simulate token rendering
      const words = finalResponse.split(' ');
      let currentContent = '';
      for (let i = 0; i < words.length; i++) {
        currentContent += words[i] + ' ';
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
        await new Promise(r => setTimeout(r, 40));
      }

      // Final update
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
                    artifacts 
                  } : m
                )
              }
            : t
        )
      }));

    } catch (err) {
      console.error(err);
      // Error handling
    }
  }, [state.activeThreadId]);

  return {
    ...state,
    activeThread,
    sendMessage,
    createThread,
    setProvider,
    toggleTool,
    setActiveThread: (id: string) => setState(prev => ({ ...prev, activeThreadId: id })),
    setSidebarOpen: (open: boolean) => setState(prev => ({ ...prev, isSidebarOpen: open })),
  };
}
