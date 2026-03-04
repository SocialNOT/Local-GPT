"use client";

import { Thread } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MessageSquare, Plus, Search, Trash2, Hash, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';

interface Props {
  threads: Thread[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  isOpen: boolean;
  onClose?: () => void;
}

export function Sidebar({ threads, activeId, onSelect, onCreate, isOpen, onClose }: Props) {
  const isMobile = useIsMobile();

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 z-50 flex flex-col shadow-2xl",
      isOpen ? "w-64" : "w-0 overflow-hidden"
    )}>
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.2em] text-accent uppercase">History</span>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-8 h-8 hover:bg-accent/10 hover:text-accent"
              onClick={onCreate}
            >
              <Plus className="w-4 h-4" />
            </Button>
            {isMobile && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-8 h-8"
                onClick={onClose}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input 
            placeholder="Search threads..." 
            className="w-full bg-muted/30 border border-border/50 rounded-md py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:border-accent/50 transition-colors"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="flex flex-col gap-1 py-2">
          {threads.map(thread => (
            <button
              key={thread.id}
              onClick={() => {
                onSelect(thread.id);
                if (isMobile) onClose?.();
              }}
              className={cn(
                "group w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left transition-all duration-200",
                activeId === thread.id 
                  ? "bg-accent/10 border border-accent/30 text-accent" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <Hash className={cn("w-3.5 h-3.5", activeId === thread.id ? "text-accent" : "text-muted-foreground")} />
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-medium truncate uppercase tracking-tighter">
                  {thread.title}
                </p>
                <p className="text-[10px] opacity-60 truncate">
                  {thread.messages.length > 0 ? thread.messages[thread.messages.length - 1].content : "Empty Stitch"}
                </p>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-sidebar-border mt-auto">
        <div className="flex items-center gap-3 px-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Local Node Ready</span>
        </div>
      </div>
    </div>
  );
}
