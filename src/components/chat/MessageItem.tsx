
"use client";

import { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ArtifactRenderer } from './ArtifactRenderer';
import { WabiSabiRenderer } from './WabiSabiRenderer';
import { Wrench, ShieldCheck, User, Info } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function MessageItem({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={cn(
      "group w-full flex flex-col mb-10 blur-to-clear",
      isUser ? "items-end" : "items-start"
    )}>
      <div className={cn(
        "flex max-w-[90%] gap-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        <Avatar className={cn(
          "w-8 h-8 rounded-sm border shrink-0",
          isUser ? "bg-primary/20 border-primary/50" : "bg-accent/10 border-accent/30"
        )}>
          <AvatarFallback className="bg-transparent text-[10px] font-bold">
            {isUser ? <User className="w-4 h-4" /> : "ZG"}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-3">
             {message.toolsUsed && message.toolsUsed.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {message.toolsUsed.map(tool => (
                  <div key={tool} className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-accent/10 border border-accent/20">
                    <Wrench className="w-3 h-3 text-accent" />
                    <span className="text-[9px] font-bold text-accent uppercase tracking-tighter">{tool}</span>
                  </div>
                ))}
              </div>
            )}
            {!isUser && message.summarizedContext && (
               <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-muted/50 border border-border/50 cursor-help">
                      <Info className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">Compressed Context</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs bg-popover border-border">
                    <p className="text-[10px] uppercase font-bold text-accent mb-1">Session Summary</p>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{message.summarizedContext}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          <div className={cn(
            "p-5 rounded-lg border",
            isUser 
              ? "bg-primary/10 border-primary/30 text-white font-medium" 
              : "bg-muted/30 border-border/30 text-foreground shadow-sm"
          )}>
            <WabiSabiRenderer content={message.content} />
            {message.isStreaming && (
              <span className="inline-block w-1.5 h-4 ml-1.5 bg-accent animate-pulse align-middle" />
            )}
          </div>

          {message.artifacts?.map((art, idx) => (
            <ArtifactRenderer key={idx} artifact={art} />
          ))}

          {!isUser && !message.isStreaming && (
            <div className="flex items-center gap-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[9px] text-muted-foreground flex items-center gap-1 font-bold tracking-[0.1em]">
                <ShieldCheck className="w-3 h-3 text-green-500" />
                VERIFIED LOCAL NODE // {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
