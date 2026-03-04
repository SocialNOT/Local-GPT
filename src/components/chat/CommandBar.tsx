
"use client";

import { useState } from 'react';
import { Provider, ProviderConfig, PersonaType, FrameworkType, ToneType, LengthType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Send, Zap, Cog, Layers, Globe, FileCode, UserCheck, ShieldCheck, AlignLeft, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
      <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-1.5 shadow-2xl group">
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent">
                <Layers className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 bg-card border-border/50 shadow-2xl p-1" side="top" align="start">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block p-2">Node Selection</span>
              <ProviderItem active={currentProvider === 'ollama'} label="Ollama" onClick={() => onProviderChange('ollama')} />
              <ProviderItem active={currentProvider === 'lmstudio'} label="LM Studio" onClick={() => onProviderChange('lmstudio')} />
              <ProviderItem active={currentProvider === 'huggingface'} label="Cloud (HGF)" onClick={() => onProviderChange('huggingface')} />
            </PopoverContent>
          </Popover>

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

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Stitch intent via ${selectedModel || 'active engine'}...`}
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 py-3 placeholder:text-muted-foreground/40"
        />

        <div className="flex items-center gap-1 pr-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl hover:bg-accent/10 hover:text-accent relative">
                <Cog className="w-5 h-5" />
                {config.systemPersona !== 'standard' && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[320px] bg-card border-border/50 shadow-2xl" side="top" align="end">
              <Tabs defaultValue="persona" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 mb-4 h-8">
                  <TabsTrigger value="persona" className="text-[10px] uppercase font-bold">Model Engine</TabsTrigger>
                  <TabsTrigger value="linguistics" className="text-[10px] uppercase font-bold">Linguistics</TabsTrigger>
                </TabsList>

                <TabsContent value="persona" className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> System Persona
                    </Label>
                    <Select value={config.systemPersona} onValueChange={(v) => onConfigChange({ systemPersona: v as PersonaType })}>
                      <SelectTrigger className="h-8 text-[11px] uppercase bg-muted/30 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="standard">Standard Assistant</SelectItem>
                        <SelectItem value="expert">Expert Specialist</SelectItem>
                        <SelectItem value="creative">Creative Thinker</SelectItem>
                        <SelectItem value="simplifier">ELI5 Simplifier</SelectItem>
                        <SelectItem value="coder">Elite Architect</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Reasoning Framework
                    </Label>
                    <Select value={config.systemFramework} onValueChange={(v) => onConfigChange({ systemFramework: v as FrameworkType })}>
                      <SelectTrigger className="h-8 text-[11px] uppercase bg-muted/30 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="direct">Direct Output</SelectItem>
                        <SelectItem value="step-by-step">Step-by-Step reasoning</SelectItem>
                        <SelectItem value="first-principles">First Principles Analysis</SelectItem>
                        <SelectItem value="socratic">Socratic Guidance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>

                <TabsContent value="linguistics" className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <AlignLeft className="w-3 h-3" /> Response Tone
                    </Label>
                    <Select value={config.linguisticTone} onValueChange={(v) => onConfigChange({ linguisticTone: v as ToneType })}>
                      <SelectTrigger className="h-8 text-[11px] uppercase bg-muted/30 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="professional">Professional Node</SelectItem>
                        <SelectItem value="casual">Casual Bridge</SelectItem>
                        <SelectItem value="clinical">Clinical Logic</SelectItem>
                        <SelectItem value="enthusiastic">High Energy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <Info className="w-3 h-3" /> Structure Type
                    </Label>
                    <Select value={config.linguisticLength} onValueChange={(v) => onConfigChange({ linguisticLength: v as LengthType })}>
                      <SelectTrigger className="h-8 text-[11px] uppercase bg-muted/30 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="concise">Concise Byte</SelectItem>
                        <SelectItem value="detailed">Detailed Matrix</SelectItem>
                        <SelectItem value="bulleted">Atomic Bullets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
              </Tabs>
            </PopoverContent>
          </Popover>

          <Button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="rounded-xl bg-primary hover:bg-primary/90 text-white w-10 h-10 p-0 shadow-lg"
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
    <button onClick={onClick} className={cn("w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors", active ? "bg-accent/10 text-accent font-bold" : "text-muted-foreground hover:bg-muted/50")}>
      <span>{label}</span>
      {active && <div className="w-1 h-1 rounded-full bg-accent shadow-[0_0_5px_hsl(var(--accent))]" />}
    </button>
  );
}
