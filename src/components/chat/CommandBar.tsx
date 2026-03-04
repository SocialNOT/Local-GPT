"use client";

import { useState } from 'react';
import { Provider } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Send, Zap, Cog, Layers, Globe, FileCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface Props {
  onSend: (msg: string) => void;
  currentProvider: Provider;
  onProviderChange: (p: Provider) => void;
  activeTools: string[];
  onToggleTool: (tool: string) => void;
}

export function CommandBar({ onSend, currentProvider, onProviderChange, activeTools, onToggleTool }: Props) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 z-40">
      <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-1.5 shadow-2xl overflow-hidden group">
        {/* Decorative background glow */}
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent">
              <Layers className="w-5 h-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 bg-card border-border/50 shadow-2xl" side="top" align="start">
            <div className="flex flex-col gap-2 p-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2 mb-1">Provider Bridge</span>
              <ProviderItem 
                active={currentProvider === 'ollama'} 
                label="Ollama (Local)" 
                onClick={() => onProviderChange('ollama')} 
              />
              <ProviderItem 
                active={currentProvider === 'lmstudio'} 
                label="LM Studio" 
                onClick={() => onProviderChange('lmstudio')} 
              />
              <ProviderItem 
                active={currentProvider === 'huggingface'} 
                label="Hugging Face" 
                onClick={() => onProviderChange('huggingface')} 
              />
            </div>
          </PopoverContent>
        </Popover>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Input intent to stitch information..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 py-3 placeholder:text-muted-foreground/60"
        />

        <div className="flex items-center gap-1 pr-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent">
                <Cog className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 bg-card border-border/50 shadow-2xl" side="top" align="end">
              <div className="flex flex-col gap-4 p-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">MCP Skill Manager</span>
                <div className="space-y-3">
                  <ToolItem 
                    icon={<Globe className="w-4 h-4" />} 
                    label="Web Voyager" 
                    active={activeTools.includes('web_search')}
                    onToggle={() => onToggleTool('web_search')}
                  />
                  <ToolItem 
                    icon={<FileCode className="w-4 h-4" />} 
                    label="Local Log Reader" 
                    active={activeTools.includes('file_reader')}
                    onToggle={() => onToggleTool('file_reader')}
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="rounded-xl bg-primary hover:bg-primary/90 text-white w-10 h-10 p-0 shadow-lg shadow-primary/20"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="flex justify-center mt-2">
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase flex items-center gap-2">
          <Zap className="w-3 h-3 text-accent" /> ZeroGPT Node v1.0.4-Loom
        </p>
      </div>
    </div>
  );
}

function ProviderItem({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full text-left px-3 py-2 rounded-md text-xs transition-colors",
        active ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}

function ToolItem({ icon, label, active, onToggle }: { icon: React.ReactNode, label: string, active: boolean, onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={cn(active ? "text-accent" : "text-muted-foreground")}>{icon}</div>
        <Label className="text-xs font-medium">{label}</Label>
      </div>
      <Switch checked={active} onCheckedChange={onToggle} />
    </div>
  );
}
