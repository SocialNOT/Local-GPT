
"use client";

import { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ArtifactRenderer } from './ArtifactRenderer';
import { WabiSabiRenderer } from './WabiSabiRenderer';
import { 
  Mic2, RefreshCcw, Search, Zap, Languages, 
  Copy, Share2, Clock, Terminal, ShieldCheck, 
  User, ChevronDown, MoreHorizontal
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PERSONAS } from '@/lib/constants/personas';

export function MessageItem({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const persona = PERSONAS.find(p => p.id === message.configAtTime?.persona);
  const nodeName = persona ? `${persona.name.toUpperCase().replace(/\s+/g, '_')}_NODE.MD` : 'NEURAL_COMMAND_NODE.MD';

  if (isUser) {
    return (
      <div className="flex flex-col items-end mb-10 blur-to-clear">
        <div className="flex flex-row-reverse gap-4 max-w-[85%]">
          <Avatar className="w-8 h-8 rounded-sm border bg-primary/10 border-primary/30 shrink-0">
            <AvatarFallback className="text-[10px] font-bold"><User className="w-4 h-4" /></AvatarFallback>
          </Avatar>
          <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg text-foreground text-sm font-medium">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group w-full flex flex-col mb-12 blur-to-clear relative">
      {/* Neural Node Card */}
      <div className="w-full bg-card border border-border/50 rounded-sm shadow-xl overflow-hidden flex flex-col">
        
        {/* Card Header */}
        <div className="h-10 bg-accent flex items-center justify-between px-4 border-b border-accent/20">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-sm bg-white/20 flex items-center justify-center">
              <Terminal className="w-3 h-3 text-white" />
            </div>
            <span className="text-[10px] font-black tracking-[0.15em] text-white uppercase">
              {nodeName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse shadow-[0_0_8px_white]" />
          </div>
        </div>

        {/* Message Body */}
        <div className="p-6 md:p-8 bg-background">
          <div className="flex flex-col gap-4">
            {message.summarizedContext && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 border border-border/50 rounded-sm w-fit mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Compressed Context Applied
                </span>
              </div>
            )}
            
            <WabiSabiRenderer content={message.content} />
            
            {message.isStreaming && (
              <div className="flex gap-1 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
              </div>
            )}
          </div>

          {message.artifacts?.map((art, idx) => (
            <ArtifactRenderer key={idx} artifact={art} />
          ))}
        </div>

        {/* Tool Dock Footer */}
        <div className="grid grid-cols-8 border-t border-border/30 h-12 bg-muted/5">
          <ToolButton icon={<Mic2 className="w-3.5 h-3.5" />} label="VOICE" />
          <ToolButton icon={<RefreshCcw className="w-3.5 h-3.5" />} label="REGEN" />
          <ToolButton icon={<Search className="w-3.5 h-3.5" />} label="FACT" />
          <ToolButton icon={<Zap className="w-3.5 h-3.5" />} label="TRACE" />
          <ToolButton icon={<Languages className="w-3.5 h-3.5" />} label="LANG" />
          <ToolButton icon={<Copy className="w-3.5 h-3.5" />} label="COPY" />
          <ToolButton icon={<Share2 className="w-3.5 h-3.5" />} label="SHARE" />
          
          <div className="bg-accent flex flex-col items-center justify-center text-white border-l border-accent/20">
            <Clock className="w-3.5 h-3.5 mb-0.5" />
            <span className="text-[9px] font-black tabular-nums tracking-tighter">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
            </span>
          </div>
        </div>
      </div>

      {/* Decorative arrow separator */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-muted-foreground/30">
        <ChevronDown className="w-4 h-4" />
      </div>
    </div>
  );
}

function ToolButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center justify-center border-r border-border/30 hover:bg-accent/5 transition-colors group">
      <div className="text-muted-foreground group-hover:text-accent transition-colors mb-0.5">
        {icon}
      </div>
      <span className="text-[8px] font-bold tracking-widest text-muted-foreground/60 group-hover:text-accent transition-colors uppercase">
        {label}
      </span>
    </button>
  );
}
