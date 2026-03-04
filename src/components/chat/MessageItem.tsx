
"use client";

import { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ArtifactRenderer } from './ArtifactRenderer';
import { WabiSabiRenderer } from './WabiSabiRenderer';
import { 
  Mic2, RefreshCcw, Search, Zap, Languages, 
  Copy, Share2, Clock, Terminal, ShieldCheck, 
  User, ChevronDown, Check
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { PERSONAS } from '@/lib/constants/personas';
import { useState } from 'react';
import { useZeroGPT } from '@/hooks/use-zerogpt';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toast } from '@/hooks/use-toast';

const LANGUAGES = [
  { code: 'IN', name: 'HINDI' },
  { code: 'IN', name: 'BENGALI' },
  { code: 'ES', name: 'SPANISH' },
  { code: 'FR', name: 'FRENCH' },
  { code: 'DE', name: 'GERMAN' },
  { code: 'JP', name: 'JAPANESE' },
  { code: 'CN', name: 'CHINESE' },
  { code: 'KR', name: 'KOREAN' },
  { code: 'RU', name: 'RUSSIAN' },
  { code: 'SA', name: 'ARABIC' },
  { code: 'IT', name: 'ITALIAN' },
  { code: 'BR', name: 'PORTUGUESE' },
];

export function MessageItem({ message }: { message: Message }) {
  const { regenerateMessage, translateMessage } = useZeroGPT();
  const [copied, setCopied] = useState(false);
  
  const isUser = message.role === 'user';
  const persona = PERSONAS.find(p => p.id === message.configAtTime?.persona);
  const nodeName = persona ? `${persona.name.toUpperCase().replace(/\s+/g, '_')}_NODE.MD` : 'NEURAL_COMMAND_NODE.MD';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVoice = () => {
    toast({
      title: "Audio Synthesis",
      description: "Voice Synthesis Node initializing... PCM stream requested.",
    });
  };

  const handleFactCheck = () => {
    toast({
      title: "Fact Verification",
      description: "Aggregating secondary source nodes for verification...",
    });
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end mb-8 md:mb-10 blur-to-clear">
        <div className="flex flex-row-reverse gap-3 md:gap-4 max-w-[90%] md:max-w-[85%]">
          <Avatar className="w-7 h-7 md:w-8 md:h-8 rounded-sm border bg-primary/10 border-primary/30 shrink-0">
            <AvatarFallback className="text-[9px] md:text-[10px] font-bold"><User className="w-3.5 h-3.5 md:w-4 md:h-4" /></AvatarFallback>
          </Avatar>
          <div className="bg-primary/5 border border-primary/20 p-3 md:p-4 rounded-lg text-foreground text-xs md:text-sm font-medium shadow-sm">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group w-full flex flex-col mb-10 md:mb-12 blur-to-clear relative">
      <div className="w-full bg-card border border-border/50 rounded-sm shadow-xl overflow-hidden flex flex-col">
        
        {/* Tactical Header */}
        <div className="h-8 md:h-10 bg-[#265CD9] flex items-center justify-between px-3 md:px-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 md:w-5 md:h-5 rounded-sm bg-white/20 flex items-center justify-center">
              <Terminal className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" />
            </div>
            <span className="text-[8px] md:text-[10px] font-black tracking-[0.1em] md:tracking-[0.15em] text-white uppercase truncate max-w-[180px] md:max-w-none">
              {nodeName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-[#73DEF6] animate-pulse" />
              <span className="text-[7px] font-bold text-white uppercase tracking-tighter">Live Node Sync</span>
            </div>
          </div>
        </div>

        {/* Response Workspace */}
        <div className="p-4 md:p-8 bg-background relative">
          <div className="flex flex-col gap-3 md:gap-4">
            {message.summarizedContext && (
              <div className="flex items-center gap-2 px-2 py-1 md:px-3 md:py-1.5 bg-muted/30 border border-border/50 rounded-sm w-fit mb-1 md:mb-2">
                <ShieldCheck className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#265CD9]" />
                <span className="text-[8px] md:text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Compressed Context Applied
                </span>
              </div>
            )}
            
            <WabiSabiRenderer content={message.content} className="text-sm md:text-[15px]" />
            
            {message.isStreaming && (
              <div className="flex gap-1 mt-1 md:mt-2">
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-[#265CD9] animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-[#265CD9] animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-[#265CD9] animate-bounce" />
              </div>
            )}
          </div>

          {message.artifacts?.map((art, idx) => (
            <ArtifactRenderer key={idx} artifact={art} />
          ))}
        </div>

        {/* Industrial Tool Dock */}
        <div className="grid grid-cols-8 border-t border-border/30 h-10 md:h-12 bg-muted/5">
          <ToolButton onClick={handleVoice} icon={<Mic2 className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="VOICE" />
          <ToolButton 
            onClick={() => regenerateMessage(message.id)}
            icon={<RefreshCcw className="w-3 md:w-3.5 h-3 md:h-3.5" />} 
            label="REGEN" 
          />
          <ToolButton onClick={handleFactCheck} icon={<Search className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="FACT" />
          <ToolButton icon={<Zap className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="TRACE" />
          
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex flex-col items-center justify-center border-r border-border/30 hover:bg-[#265CD9]/5 transition-colors group">
                <Languages className="w-3 md:w-3.5 h-3 md:h-3.5 text-muted-foreground group-hover:text-[#265CD9] transition-colors mb-0 md:mb-0.5" />
                <span className="text-[6px] md:text-[8px] font-bold tracking-widest text-muted-foreground/60 group-hover:text-[#265CD9] transition-colors uppercase">LANG</span>
              </button>
            </PopoverTrigger>
            <PopoverContent side="top" className="w-[280px] p-0 border-[#265CD9]/20 shadow-2xl overflow-hidden rounded-lg">
              <div className="grid grid-cols-2 p-1 bg-background">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.name}
                    onClick={() => translateMessage(message.id, lang.name)}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#265CD9] hover:text-white transition-all text-left group/lang border-b border-r border-border/10"
                  >
                    <span className="text-[9px] font-black text-muted-foreground group-hover/lang:text-white/80 w-4">{lang.code}</span>
                    <span className="text-[10px] font-bold tracking-widest uppercase">{lang.name}</span>
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <ToolButton 
            onClick={handleCopy}
            icon={copied ? <Check className="w-3 md:w-3.5 h-3 md:h-3.5 text-green-500" /> : <Copy className="w-3 md:w-3.5 h-3 md:h-3.5" />} 
            label={copied ? "SYNCED" : "COPY"} 
          />
          <ToolButton icon={<Share2 className="w-3 md:w-3.5 h-3 md:h-3.5" />} label="SHARE" />
          
          <div className="bg-[#265CD9] flex flex-col items-center justify-center text-white border-l border-white/10">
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

function ToolButton({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center border-r border-border/30 hover:bg-[#265CD9]/5 transition-colors group"
    >
      <div className="text-muted-foreground group-hover:text-[#265CD9] transition-colors mb-0 md:mb-0.5">
        {icon}
      </div>
      <span className="text-[6px] md:text-[8px] font-bold tracking-[0.05em] md:tracking-widest text-muted-foreground/60 group-hover:text-[#265CD9] transition-colors uppercase truncate px-0.5">
        {label}
      </span>
    </button>
  );
}
