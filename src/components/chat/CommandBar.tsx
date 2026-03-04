
"use client";

import { useState } from 'react';
import { Provider, ProviderConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Send, Zap, Cog, Layers, Globe, FileCode, Settings2, Box } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  onSend: (msg: string) => void;
  currentProvider: Provider;
  onProviderChange: (p: Provider) => void;
  activeTools: string[];
  onToggleTool: (tool: string) => void;
  config: ProviderConfig;
  onConfigChange: (config: Partial<ProviderConfig>) => void;
  availableModels: string[];
  selectedModel: string;
  onModelChange: (model: string) => void;
}

export function CommandBar({ 
  onSend, 
  currentProvider, 
  onProviderChange, 
  activeTools, 
  onToggleTool,
  config,
  onConfigChange,
  availableModels,
  selectedModel,
  onModelChange
}: Props) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-40">
      <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-1.5 shadow-2xl overflow-hidden group">
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />

        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent">
                <Layers className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 bg-card border-border/50 shadow-2xl" side="top" align="start">
              <div className="flex flex-col gap-2 p-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2">Provider Bridge</span>
                <ProviderItem 
                  active={currentProvider === 'ollama'} 
                  label="Ollama" 
                  onClick={() => onProviderChange('ollama')} 
                />
                <ProviderItem 
                  active={currentProvider === 'lmstudio'} 
                  label="LM Studio" 
                  onClick={() => onProviderChange('lmstudio')} 
                />
                <ProviderItem 
                  active={currentProvider === 'huggingface'} 
                  label="Cloud (HGF)" 
                  onClick={() => onProviderChange('huggingface')} 
                />
              </div>
            </PopoverContent>
          </Popover>

          <Select value={selectedModel} onValueChange={onModelChange}>
            <SelectTrigger className="w-[140px] h-9 bg-muted/30 border-none text-[10px] font-bold uppercase tracking-tighter focus:ring-0">
              <Box className="w-3 h-3 mr-2 text-accent" />
              <SelectValue placeholder="Model" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border/50">
              {availableModels.length > 0 ? (
                availableModels.map(m => (
                  <SelectItem key={m} value={m} className="text-[10px] uppercase font-medium">
                    {m}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1.5 text-[9px] text-muted-foreground uppercase">No models detected</div>
              )}
            </SelectContent>
          </Select>
        </div>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Stitch intent using ${selectedModel || 'active node'}...`}
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 py-3 placeholder:text-muted-foreground/40"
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
    </div>
  );
}

function ProviderItem({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors",
        active ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}
    >
      <span>{label}</span>
      {active && <div className="w-1 h-1 rounded-full bg-accent shadow-[0_0_5px_hsl(var(--accent))]" />}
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
