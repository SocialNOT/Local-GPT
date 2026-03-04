"use client";

import { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ArtifactRenderer } from './ArtifactRenderer';
import { WabiSabiRenderer } from './WabiSabiRenderer';
import { 
  Mic2, RefreshCcw, Search, Zap, Languages, 
  Copy, Share2, Clock, Terminal, ShieldCheck, 
  User, ChevronDown
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { PERSONAS } from '@/lib/constants/personas';

export function MessageItem({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const persona = PERSONAS.find(p => p.id === message.configAtTime?.persona);
  const nodeName = persona ? `${persona.name.toUpperCase().replace(/\s+/g, '_')}_NODE.MD` : 'NEURAL_COMMAND_NODE.MD';

  if (isUser) {
    return (
      <div className="flex flex-col items-end mb-8 md:mb-10 blur-to-clear">
        <div className="flex flex-row-reverse gap-3 md:gap-4 max-w-[90%] md:max-w-[85%]">
          <Avatar className="w-7 h-7 md:w-8 md:h-8 rounded-sm border bg-primary/10 border-primary/30 shrink-0">
            <AvatarFallback className="text-[9px] md:text-[10px] font-bold"><User className="w-3.5 h-3.5 md:w-4 md:h-4" /></AvatarFallback>
          </Avatar>
          <div className="bg-primary/5 border border-primary/20 p-3 md:p-4 rounded-lg text-foreground text-xs md:text-sm font-medium">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group w-full flex flex-col mb-10 md:mb-12 blur-to-clear relative">
      <div className="w-full bg-card border border-border/50 rounded-sm shadow-xl overflow-hidden flex flex-col">
        
        {/* Responsive Header */}
        <div className="h-8 md:h-10 bg-accent flex items-center justify-between px-3 md:px-4 border-b border-accent/20">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 md:w-5 md:h-5 rounded-sm bg-white/20 flex items-center justify-center">
              <Terminal className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" />
            </div>
            <span className="text-[8px] md:text-[10px] font-black tracking-[0.1em] md:tracking-[0.15em] text-white uppercase truncate max-w-[180px] md:max-w-none">
              {nodeName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white animate-pulse shadow-[0_0_8px_white]" />
          </div>
        </div>

        {/* Responsive Body */}
        <div className="p-4 md:p-8 bg-background">
          <div className="flex flex-col gap-3 md:gap-4">
            {message.summarizedContext && (
              <div className="flex items-center gap-2 px-2 py-1 md:px-3 md:py-1.5 bg-muted/30 border border-border/50 rounded-sm w-fit mb-1 md:mb-2">
                <ShieldCheck className="w-3 h-3 md:w-3.5 md:h-3.5 text-accent" />
                <span className="text-[8px] md:text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Compressed Context Applied
                </span>
              </div>
            )}
            
            <WabiSabiRenderer content={message.content} className="text-sm md:text-[15px]" />
            
            {message.isStreaming && (
              <div className="flex gap-1 mt-1 md:mt-2">
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-accent animate-bounce" />
              </div>
            )}
          </div>

          {message.artifacts?.map((art, idx) => (
            <ArtifactRenderer key={idx} artifact={art} />
          ))}
        </div>

        {/* Responsive Tool Dock Footer */}
        <div className="grid grid-cols-8 border-t border-border/30 h-10 md:h-12 bg-muted/5">
          <ToolButton icon={<Mic2 className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="VOICE" />
          <ToolButton icon={<RefreshCcw className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="REGEN" />
          <ToolButton icon={<Search className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="FACT" />
          <ToolButton icon={<Zap className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="TRACE" />
          <ToolButton icon={<Languages className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="LANG" />
          <ToolButton icon={<Copy className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="COPY" />
          <ToolButton icon={<Share2 className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="SHARE" />
          
          <div className="bg-accent flex flex-col items-center justify-center text-white border-l border-accent/20">
            <Clock className="w-3 md:w-3.5 h-3 md:h-3.5 mb-0 md:mb-0.5" />
            <span className="text-[7px] md:text-[9px] font-black tabular-nums tracking-tighter">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
            </span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 md:-bottom-6 left-1/2 -translate-x-1/2 text-muted-foreground/30">
        <ChevronDown className="w-3.5 h-3.5 md:w-4 md:h-4" />
      </div>
    </div>
  );
}

function ToolButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center justify-center border-r border-border/30 hover:bg-accent/5 transition-colors group">
      <div className="text-muted-foreground group-hover:text-accent transition-colors mb-0 md:mb-0.5">
        {icon}
      </div>
      <span className="text-[6px] md:text-[8px] font-bold tracking-[0.05em] md:tracking-widest text-muted-foreground/60 group-hover:text-accent transition-colors uppercase truncate px-0.5">
        {label}
      </span>
    </button>
  );
}
