"use client";

import { Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ArtifactRenderer } from './ArtifactRenderer';
import { Wrench, ShieldCheck, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function MessageItem({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={cn(
      "group w-full flex flex-col mb-8 blur-to-clear",
      isUser ? "items-end" : "items-start"
    )}>
      <div className={cn(
        "flex max-w-[85%] gap-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        <Avatar className={cn(
          "w-8 h-8 rounded-sm border",
          isUser ? "bg-primary/20 border-primary/50" : "bg-accent/10 border-accent/30"
        )}>
          <AvatarFallback className="bg-transparent text-[10px] font-bold">
            {isUser ? <User className="w-4 h-4" /> : "ZG"}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-2">
          {message.toolsUsed && message.toolsUsed.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-1">
              {message.toolsUsed.map(tool => (
                <div key={tool} className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-accent/10 border border-accent/20">
                  <Wrench className="w-3 h-3 text-accent" />
                  <span className="text-[10px] font-bold text-accent uppercase tracking-tighter">{tool}</span>
                </div>
              ))}
            </div>
          )}

          <div className={cn(
            "p-4 rounded-lg text-[15px] leading-relaxed",
            isUser 
              ? "bg-primary text-white font-medium" 
              : "bg-muted/40 border border-border/50 text-foreground"
          )}>
            {message.content}
            {message.isStreaming && (
              <span className="inline-block w-1 h-4 ml-1 bg-accent animate-pulse align-middle" />
            )}
          </div>

          {message.artifacts?.map((art, idx) => (
            <ArtifactRenderer key={idx} artifact={art} />
          ))}

          {!isUser && !message.isStreaming && (
            <div className="flex items-center gap-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                VERIFIED LOCAL COMPUTE
              </span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(message.timestamp).toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
