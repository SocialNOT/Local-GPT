"use client";

import { useState } from 'react';
import { Provider, ProviderConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Send, Cog, Layers, UserCircle, BrainCircuit, Mic2, Search, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PERSONAS } from '@/lib/constants/personas';
import { FRAMEWORKS } from '@/lib/constants/frameworks';
import { LINGUISTICS } from '@/lib/constants/linguistics';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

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
  const [search, setSearch] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  const activePersona = PERSONAS.find(p => p.id === config.activePersonaId);
  const activeFramework = FRAMEWORKS.find(f => f.id === config.activeFrameworkId);

  return (
    <div className="fixed bottom-4 md:bottom-8 left-0 right-0 flex justify-center px-4 z-40 pointer-events-none">
      <div className="w-full max-w-4xl relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-1 md:p-1.5 shadow-2xl group pointer-events-auto">
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent shrink-0">
                <Layers className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 bg-card border-border/50 shadow-2xl p-1" side="top" align="start">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block p-2">Node Selection</span>
              <button onClick={() => onProviderChange('ollama')} className={cn("w-full flex items-center justify-between px-3 py-2 rounded-md text-xs", currentProvider === 'ollama' ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50")}>
                <span>Ollama</span>
                {currentProvider === 'ollama' && <div className="w-1 h-1 rounded-full bg-accent shadow-[0_0_5px_hsl(var(--accent))]" />}
              </button>
              <button onClick={() => onProviderChange('lmstudio')} className={cn("w-full flex items-center justify-between px-3 py-2 rounded-md text-xs", currentProvider === 'lmstudio' ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50")}>
                <span>LM Studio</span>
                {currentProvider === 'lmstudio' && <div className="w-1 h-1 rounded-full bg-accent shadow-[0_0_5px_hsl(var(--accent))]" />}
              </button>
              <button onClick={() => onProviderChange('huggingface')} className={cn("w-full flex items-center justify-between px-3 py-2 rounded-md text-xs", currentProvider === 'huggingface' ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50")}>
                <span>Cloud (HGF)</span>
                {currentProvider === 'huggingface' && <div className="w-1 h-1 rounded-full bg-accent shadow-[0_0_5px_hsl(var(--accent))]" />}
              </button>
            </PopoverContent>
          </Popover>

          <div className="hidden sm:block">
            <Select value={selectedModel} onValueChange={onModelChange}>
              <SelectTrigger className="w-[140px] h-9 bg-muted/30 border-none text-[10px] font-bold uppercase tracking-tighter">
                <SelectValue placeholder="Model" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/50">
                {availableModels.map(m => (
                  <SelectItem key={m} value={m} className="text-[10px] uppercase">{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Stitch intent via ${selectedModel || 'active engine'}...`}
          className="flex-1 bg-transparent border-none focus:ring-0 text-xs md:text-sm px-3 md:px-4 py-3 placeholder:text-muted-foreground/40 min-w-0"
        />

        <div className="flex items-center gap-1 pr-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent relative shrink-0">
                <Cog className="w-5 h-5" />
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full border border-background bg-accent" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[450px] max-h-[80vh] sm:max-h-[600px] overflow-hidden bg-card border-border/50 shadow-2xl p-0" side="top" align="end" sideOffset={16}>
              <Tabs defaultValue="persona" className="w-full flex flex-col h-full">
                <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 h-10 rounded-none border-b border-border/30">
                  <TabsTrigger value="persona" className="text-[10px] uppercase font-bold gap-2">
                    <UserCircle className="w-3 h-3" /> Persona
                  </TabsTrigger>
                  <TabsTrigger value="framework" className="text-[10px] uppercase font-bold gap-2">
                    <BrainCircuit className="w-3 h-3" /> Framework
                  </TabsTrigger>
                  <TabsTrigger value="linguistics" className="text-[10px] uppercase font-bold gap-2">
                    <Mic2 className="w-3 h-3" /> Linguistics
                  </TabsTrigger>
                </TabsList>

                <div className="p-3 border-b border-border/30">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 w-3 h-3 text-muted-foreground" />
                    <input 
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search configurations..." 
                      className="w-full bg-muted/30 border border-border/20 rounded-md py-1.5 pl-8 pr-3 text-[11px] focus:outline-none focus:border-accent/50"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-hidden">
                  <TabsContent value="persona" className="m-0 h-[300px] sm:h-[400px]">
                    <ScrollArea className="h-full">
                      <div className="p-3 space-y-2">
                        {PERSONAS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())).map(p => (
                          <ConfigItem 
                            key={p.id}
                            title={p.name}
                            subtitle={p.category}
                            description={p.description}
                            isActive={config.activePersonaId === p.id}
                            onClick={() => onConfigChange({ activePersonaId: p.id })}
                            badge={p.tags[0]}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="framework" className="m-0 h-[300px] sm:h-[400px]">
                    <ScrollArea className="h-full">
                      <div className="p-3 space-y-2">
                        {FRAMEWORKS.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.category.toLowerCase().includes(search.toLowerCase())).map(f => (
                          <ConfigItem 
                            key={f.id}
                            title={f.name}
                            subtitle={f.category}
                            description={f.description}
                            isActive={config.activeFrameworkId === f.id}
                            onClick={() => onConfigChange({ activeFrameworkId: f.id })}
                            badge={f.complexity}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="linguistics" className="m-0 h-[300px] sm:h-[400px]">
                    <ScrollArea className="h-full">
                      <div className="p-3 space-y-2">
                        {LINGUISTICS.filter(l => l.name.toLowerCase().includes(search.toLowerCase()) || l.category.toLowerCase().includes(search.toLowerCase())).map(l => (
                          <ConfigItem 
                            key={l.id}
                            title={l.name}
                            subtitle={l.category}
                            description={l.description}
                            isActive={config.activeLinguisticIds.includes(l.id)}
                            onClick={() => {
                              const newIds = config.activeLinguisticIds.includes(l.id) 
                                ? config.activeLinguisticIds.filter(id => id !== l.id)
                                : [...config.activeLinguisticIds, l.id];
                              onConfigChange({ activeLinguisticIds: newIds });
                            }}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                </div>

                <div className="p-4 bg-muted/20 border-t border-border/30 hidden sm:block">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Stack</span>
                    <Badge variant="outline" className="text-[9px] border-accent/30 text-accent">{config.activeLinguisticIds.length} Constraints</Badge>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 p-2 rounded-md bg-accent/5 border border-accent/20">
                      <p className="text-[9px] font-bold text-accent uppercase tracking-tighter">Persona</p>
                      <p className="text-[11px] font-medium text-foreground truncate">{activePersona?.name}</p>
                    </div>
                    <div className="flex-1 p-2 rounded-md bg-primary/5 border border-primary/20">
                      <p className="text-[9px] font-bold text-primary uppercase tracking-tighter">Framework</p>
                      <p className="text-[11px] font-medium text-foreground truncate">{activeFramework?.name}</p>
                    </div>
                  </div>
                </div>
              </Tabs>
            </PopoverContent>
          </Popover>

          <Button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="rounded-xl bg-primary hover:bg-primary/90 text-white w-9 md:w-10 h-9 md:h-10 p-0 shadow-lg shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function ConfigItem({ title, subtitle, description, isActive, onClick, badge }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex flex-col items-start p-3 rounded-lg border text-left transition-all group relative",
        isActive 
          ? "bg-accent/10 border-accent/50 ring-1 ring-accent/30" 
          : "bg-muted/10 border-border/30 hover:bg-muted/30 hover:border-border/50"
      )}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <div className="flex items-center gap-2">
          <span className={cn("text-xs font-bold", isActive ? "text-accent" : "text-foreground")}>{title}</span>
          <span className="text-[9px] font-medium text-muted-foreground uppercase tracking-widest">{subtitle}</span>
        </div>
        {isActive && <Check className="w-3.5 h-3.5 text-accent" />}
        {!isActive && badge && <Badge variant="outline" className="text-[8px] h-4 py-0 uppercase text-muted-foreground/60">{badge}</Badge>}
      </div>
      <p className="text-[10px] leading-relaxed text-muted-foreground line-clamp-2">{description}</p>
      {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 w-1 h-8 bg-accent rounded-full" />}
    </button>
  );
}