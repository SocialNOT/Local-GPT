
"use client";

import { useZeroGPT } from '@/hooks/use-zerogpt';
import { Sidebar } from '@/components/chat/Sidebar';
import { CommandBar } from '@/components/chat/CommandBar';
import { MessageItem } from '@/components/chat/MessageItem';
import { OrbitalDock } from '@/components/chat/OrbitalDock';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useRef, useEffect } from 'react';

export default function Home() {
  const {
    threads,
    activeThread,
    activeThreadId,
    currentProvider,
    providersStatus,
    activeTools,
    isSidebarOpen,
    vramUsage,
    config,
    availableModels,
    selectedModel,
    sendMessage,
    createThread,
    setActiveThread,
    setProvider,
    updateConfig,
    testProvider,
    toggleTool,
    setSidebarOpen,
    setSelectedModel,
  } = useZeroGPT();

  const loomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loomRef.current) {
      loomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeThread?.messages]);

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-accent/30 selection:text-white">
      <Sidebar 
        threads={threads}
        activeId={activeThreadId}
        onSelect={setActiveThread}
        onCreate={createThread}
        isOpen={isSidebarOpen}
      />

      <main className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'pl-64' : 'pl-0'}`}>
        <header className="h-16 flex items-center justify-between px-6 border-b border-border/30 bg-background/50 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isSidebarOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeftOpen className="w-5 h-5" />}
            </Button>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold tracking-[0.2em] text-foreground uppercase">ZeroGPT // Loom</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                {activeThread?.title || 'New Stitch'}
              </p>
            </div>
          </div>

          <OrbitalDock 
            status={providersStatus} 
            vram={vramUsage} 
            config={config}
            activeProvider={currentProvider}
            onConfigChange={updateConfig}
            onTestProvider={testProvider}
          />
        </header>

        <div className="flex-1 relative overflow-hidden">
          <ScrollArea className="h-full custom-scrollbar">
            <div className="max-w-4xl mx-auto px-6 pt-12 pb-48">
              {activeThread?.messages.map((message) => (
                <MessageItem key={message.id} message={message} />
              ))}
              <div ref={loomRef} />
              
              {(!activeThread || activeThread.messages.length === 0) && (
                <div className="h-[60vh] flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-accent flex items-center justify-center mb-6">
                    <span className="text-2xl font-bold text-accent">ZG</span>
                  </div>
                  <h2 className="text-xl font-bold tracking-widest uppercase mb-2">Initialize Intent</h2>
                  <p className="text-sm max-w-xs leading-relaxed uppercase tracking-tighter">
                    Ready to aggregate disparate data streams through the provider bridge.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-10" />
        </div>

        <CommandBar 
          onSend={sendMessage}
          currentProvider={currentProvider}
          onProviderChange={setProvider}
          activeTools={activeTools}
          onToggleTool={toggleTool}
          config={config}
          onConfigChange={updateConfig}
          availableModels={availableModels}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
        />
      </main>
    </div>
  );
}
