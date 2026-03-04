"use client";

import { useState, useMemo } from 'react';
import { Provider, ProviderConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { 
  Send, Layers, UserCircle, BrainCircuit, Mic2, 
  Search, Check, ChevronUp, ChevronDown, Zap, 
  Settings2, Brain, Eye, Microscope, Mic, FileText, 
  Terminal, LineChart, Signpost, Database, Activity, Sparkles 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PERSONAS } from '@/lib/constants/personas';
import { FRAMEWORKS } from '@/lib/constants/frameworks';
import { LINGUISTICS } from '@/lib/constants/linguistics';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AVAILABLE_TOOLS } from '@/hooks/use-zerogpt';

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

const iconMap: Record<string, any> = {
  Search, Brain, Eye, Microscope, Mic, FileText, 
  Terminal, LineChart, Signpost, Database, Activity, Sparkles
};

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
  const [isStackOpen, setStackOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'caps' | 'id' | 'arch' | 'logic'>('caps');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);

  const personaCategories = useMemo(() => Array.from(new Set(PERSONAS.map(p => p.category))), []);
  const frameworkCategories = useMemo(() => Array.from(new Set(FRAMEWORKS.map(f => f.category))), []);
  const linguisticCategories = useMemo(() => Array.from(new Set(LINGUISTICS.map(l => l.category))), []);

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  const activePersona = PERSONAS.find(p => p.id === config.activePersonaId);
  const activeFramework = FRAMEWORKS.find(f => f.id === config.activeFrameworkId);
  const activeLogic = LINGUISTICS.find(l => config.activeLinguisticIds.includes(l.id));

  const handleTabChange = (tab: 'caps' | 'id' | 'arch' | 'logic') => {
    setActiveTab(tab);
    setSelectedSubCategory(null);
  };

  return (
    <div className="w-full max-w-5xl flex flex-col pointer-events-auto mx-auto relative group">
      {/* Stack Toggle Trigger */}
      <button 
        onClick={() => setStackOpen(!isStackOpen)}
        className="mx-auto mb-[-1px] px-4 py-0.5 bg-background border border-border border-b-0 rounded-t-lg text-muted-foreground hover:text-accent transition-colors z-10"
      >
        {isStackOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
      </button>

      {/* Industrial Stack Console - Responsive height and grid */}
      <div className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out border border-border bg-background shadow-2xl",
        isStackOpen ? "max-h-[450px] mb-0 rounded-t-lg" : "max-h-0 mb-[-1px]"
      )}>
        {/* Category Tabs - Grid 4 wide */}
        <div className="grid grid-cols-4 border-b border-border">
          <StackTab 
            id="caps" 
            label="CAPS" 
            sublabel={`${activeTools.length} ENABLED`} 
            icon={<Zap className="w-3.5 h-3.5" />} 
            isActive={activeTab === 'caps'} 
            onClick={() => handleTabChange('caps')}
          />
          <StackTab 
            id="id" 
            label="ID" 
            sublabel={activePersona?.name || 'NONE'} 
            icon={<UserCircle className="w-3.5 h-3.5" />} 
            isActive={activeTab === 'id'} 
            onClick={() => handleTabChange('id')}
          />
          <StackTab 
            id="arch" 
            label="ARCH" 
            sublabel={activeFramework?.name || 'NONE'} 
            icon={<BrainCircuit className="w-3.5 h-3.5" />} 
            isActive={activeTab === 'arch'} 
            onClick={() => handleTabChange('arch')}
          />
          <StackTab 
            id="logic" 
            label="LOGIC" 
            sublabel={activeLogic?.name || 'NONE'} 
            icon={<Settings2 className="w-3.5 h-3.5" />} 
            isActive={activeTab === 'logic'} 
            onClick={() => handleTabChange('logic')}
          />
        </div>

        <div className="flex bg-muted/5 min-h-[220px] max-h-[300px] md:max-h-none overflow-hidden">
          {/* Sub-Category Sidebar */}
          {activeTab !== 'caps' && (
            <div className="w-24 md:w-32 border-r border-border/50 flex flex-col bg-muted/10">
              <ScrollArea className="flex-1">
                {(activeTab === 'id' ? personaCategories : activeTab === 'arch' ? frameworkCategories : linguisticCategories).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedSubCategory(cat)}
                    className={cn(
                      "w-full text-left px-2 md:px-3 py-2 md:py-2.5 text-[8px] md:text-[9px] font-black uppercase tracking-widest border-b border-border/30 hover:bg-accent/5 transition-colors",
                      (selectedSubCategory === cat || (!selectedSubCategory && cat === (activeTab === 'id' ? personaCategories[0] : activeTab === 'arch' ? frameworkCategories[0] : linguisticCategories[0]))) 
                        ? "bg-accent/10 text-accent border-r-2 border-r-accent" 
                        : "text-muted-foreground"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </ScrollArea>
            </div>
          )}

          {/* Grid Area */}
          <div className="flex-1 p-2 md:p-4 overflow-hidden">
            {activeTab === 'caps' && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 border border-foreground/20 rounded-sm">
                {AVAILABLE_TOOLS.map((tool) => {
                  const Icon = iconMap[tool.icon] || Zap;
                  const isActive = activeTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      onClick={() => onToggleTool(tool.id)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 md:p-4 border-r border-b border-foreground/10 last:border-r-0 hover:bg-accent/5 transition-all group",
                        isActive ? "bg-accent/10" : "opacity-60 grayscale hover:opacity-100 hover:grayscale-0"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 md:w-5 md:h-5 mb-1 md:mb-2 transition-transform group-hover:scale-110", isActive ? "text-accent" : "text-muted-foreground")} />
                      <span className={cn("text-[7px] md:text-[9px] font-bold tracking-widest uppercase text-center", isActive ? "text-accent" : "text-muted-foreground")}>
                        {tool.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {(activeTab === 'id' || activeTab === 'arch' || activeTab === 'logic') && (
              <ScrollArea className="h-full pr-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pb-4">
                  {activeTab === 'id' && PERSONAS.filter(p => p.category === (selectedSubCategory || personaCategories[0])).map(p => (
                    <ConfigOption 
                      key={p.id}
                      title={p.name}
                      description={p.description}
                      isActive={config.activePersonaId === p.id}
                      onClick={() => onConfigChange({ activePersonaId: p.id })}
                    />
                  ))}
                  {activeTab === 'arch' && FRAMEWORKS.filter(f => f.category === (selectedSubCategory || frameworkCategories[0])).map(f => (
                    <ConfigOption 
                      key={f.id}
                      title={f.name}
                      description={f.description}
                      isActive={config.activeFrameworkId === f.id}
                      onClick={() => onConfigChange({ activeFrameworkId: f.id })}
                    />
                  ))}
                  {activeTab === 'logic' && LINGUISTICS.filter(l => l.category === (selectedSubCategory || linguisticCategories[0])).map(l => (
                    <ConfigOption 
                      key={l.id}
                      title={l.name}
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
            )}
          </div>
        </div>
      </div>

      {/* Main Input Row - Responsive padding and controls */}
      <div className={cn(
        "flex items-center bg-card border border-border p-1 md:p-1.5 shadow-2xl transition-all duration-300",
        isStackOpen ? "rounded-b-2xl border-t-0" : "rounded-2xl"
      )}>
        <div className="flex items-center gap-0.5 md:gap-1 pl-1 md:pl-2">
          <button onClick={() => onProviderChange(currentProvider === 'ollama' ? 'lmstudio' : 'ollama')} className="p-1.5 md:p-2 hover:bg-accent/10 rounded-lg text-accent transition-colors">
            <Layers className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          
          <div className="hidden sm:block border-l border-border h-6 mx-1 md:mx-2" />

          <Select value={selectedModel} onValueChange={onModelChange}>
            <SelectTrigger className="w-[100px] md:w-[140px] h-8 md:h-9 border-none bg-transparent text-[8px] md:text-[10px] font-bold uppercase tracking-tighter hover:bg-accent/5">
              <SelectValue placeholder="Model" />
            </SelectTrigger>
            <SelectContent>
              {availableModels.map(m => (
                <SelectItem key={m} value={m} className="text-[9px] md:text-[10px] uppercase">{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Initialize intent...`}
          className="flex-1 bg-transparent border-none focus:ring-0 text-xs md:text-sm px-2 md:px-4 py-2.5 md:py-3 placeholder:text-muted-foreground/40"
        />

        <div className="flex items-center gap-1 md:gap-2 pr-1">
          <Button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground w-8 h-8 md:w-10 md:h-10 p-0 shadow-lg shadow-accent/20 transition-all active:scale-95"
          >
            <Send className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StackTab({ label, sublabel, icon, isActive, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center py-2 md:py-3 px-1 md:px-2 border-r border-border transition-all relative overflow-hidden",
        isActive ? "bg-accent/5" : "hover:bg-accent/5 grayscale opacity-60"
      )}
    >
      <div className={cn("flex items-center gap-1 md:gap-2 mb-0.5 md:mb-1", isActive ? "text-accent" : "text-foreground")}>
        <span className="scale-75 md:scale-100">{icon}</span>
        <span className="text-[9px] md:text-[11px] font-black tracking-[0.1em] md:tracking-[0.2em]">{label}</span>
      </div>
      <span className={cn("text-[6px] md:text-[8px] font-bold tracking-widest uppercase truncate max-w-[60px] md:max-w-full px-1", isActive ? "text-accent/80" : "text-muted-foreground")}>
        {sublabel}
      </span>
      {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
    </button>
  );
}

function ConfigOption({ title, description, isActive, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-start p-2 md:p-3 rounded-sm border text-left transition-all group",
        isActive 
          ? "bg-accent/10 border-accent/50" 
          : "bg-muted/10 border-border/30 hover:bg-muted/30 hover:border-border/50"
      )}
    >
      <div className="flex items-center justify-between w-full mb-0.5 md:mb-1">
        <span className={cn("text-[8px] md:text-[10px] font-bold uppercase tracking-widest truncate", isActive ? "text-accent" : "text-foreground")}>
          {title}
        </span>
        {isActive && <Check className="w-2.5 h-2.5 md:w-3 md:h-3 text-accent" />}
      </div>
      <p className="text-[7px] md:text-[9px] leading-relaxed text-muted-foreground line-clamp-2 uppercase tracking-tighter italic">
        {description}
      </p>
    </button>
  );
}
