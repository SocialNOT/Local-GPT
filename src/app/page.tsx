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
import { useIsMobile } from '@/hooks/use-mobile';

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

  const isMobile = useIsMobile();
  const loomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loomRef.current) {
      loomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeThread?.messages]);

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-accent/30 selection:text-foreground">
      <Sidebar 
        threads={threads}
        activeId={activeThreadId}
        onSelect={setActiveThread}
        onCreate={createThread}
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Mobile Sidebar Overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className={`flex-1 flex flex-col transition-all duration-300 relative ${isSidebarOpen && !isMobile ? 'md:pl-64' : 'pl-0'}`}>
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-border/30 bg-background/50 backdrop-blur-md z-30">
          <div className="flex items-center gap-2 md:gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isSidebarOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeftOpen className="w-5 h-5" />}
            </Button>
            <div className="flex flex-col">
              <h1 className="text-[10px] md:text-sm font-bold tracking-[0.2em] text-foreground uppercase truncate">ZeroGPT // Loom</h1>
              <p className="text-[8px] md:text-[10px] text-muted-foreground uppercase tracking-widest truncate max-w-[120px] md:max-w-none">
                {activeThread?.title || 'New Stitch'}
              </p>
            </div>
          </div>

          <div className="scale-90 md:scale-100 origin-right">
            <OrbitalDock 
              status={providersStatus} 
              vram={vramUsage} 
              config={config}
              activeProvider={currentProvider}
              onConfigChange={updateConfig}
              onTestProvider={testProvider}
            />
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          <ScrollArea className="h-full custom-scrollbar">
            <div className="max-w-4xl mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-48">
              {activeThread?.messages.map((message) => (
                <MessageItem key={message.id} message={message} />
              ))}
              <div ref={loomRef} />
              
              {(!activeThread || activeThread.messages.length === 0) && (
                <div className="h-[60vh] flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl border-2 border-dashed border-accent flex items-center justify-center mb-6">
                    <span className="text-xl md:text-2xl font-bold text-accent">ZG</span>
                  </div>
                  <h2 className="text-lg md:text-xl font-bold tracking-widest uppercase mb-2">Initialize Intent</h2>
                  <p className="text-xs md:text-sm max-w-xs leading-relaxed uppercase tracking-tighter">
                    Ready to aggregate disparate data streams through the provider bridge.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="absolute bottom-0 left-0 right-0 h-32 md:h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-10" />
        </div>

        {/* Improved Fixed Positioning for Command Bar to avoid Sidebar Occlusion */}
        <div className={`fixed bottom-0 left-0 right-0 transition-all duration-300 z-40 pointer-events-none ${isSidebarOpen && !isMobile ? 'md:pl-64' : 'pl-0'}`}>
          <div className="px-4 pb-4 md:pb-8 flex justify-center">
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
          </div>
        </div>
      </main>
    </div>
  );
}