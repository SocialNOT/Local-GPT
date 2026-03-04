
"use client";

import { Provider, ProviderConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Cpu, Cloud, Laptop, Activity, Settings2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface Props {
  status: Record<Provider, 'online' | 'offline' | 'checking'>;
  vram: number;
  config: ProviderConfig;
  onConfigChange: (config: Partial<ProviderConfig>) => void;
  onTestProvider: (p: Provider) => Promise<boolean>;
}

export function OrbitalDock({ status, vram, config, onConfigChange, onTestProvider }: Props) {
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-muted/30 border border-border/50 rounded-full backdrop-blur-md orbital-dock-glow">
      <div className="flex items-center gap-3 border-r border-border/50 pr-4">
        <ProviderConfigItem 
          provider="ollama"
          icon={<Cpu className="w-3.5 h-3.5" />} 
          label="OLL" 
          status={status.ollama}
          configValue={config.ollamaBaseUrl}
          configKey="ollamaBaseUrl"
          onConfigChange={onConfigChange}
          onTest={() => onTestProvider('ollama')}
        />
        <ProviderConfigItem 
          provider="lmstudio"
          icon={<Laptop className="w-3.5 h-3.5" />} 
          label="LMS" 
          status={status.lmstudio}
          configValue={config.lmstudioBaseUrl}
          configKey="lmstudioBaseUrl"
          onConfigChange={onConfigChange}
          onTest={() => onTestProvider('lmstudio')}
        />
        <ProviderConfigItem 
          provider="huggingface"
          icon={<Cloud className="w-3.5 h-3.5" />} 
          label="HGF" 
          status={status.huggingface}
          configValue={config.huggingfaceApiKey}
          configKey="huggingfaceApiKey"
          onConfigChange={onConfigChange}
          onTest={() => onTestProvider('huggingface')}
          isSecret
        />
      </div>
      <div className="flex items-center gap-2">
        <Activity className="w-3.5 h-3.5 text-accent animate-pulse" />
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">VRAM LOAD</span>
          <div className="w-20 h-1 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-1000" 
              style={{ width: `${vram}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProviderConfigItemProps {
  provider: Provider;
  icon: React.ReactNode;
  label: string;
  status: 'online' | 'offline' | 'checking';
  configValue: string;
  configKey: keyof ProviderConfig;
  onConfigChange: (config: Partial<ProviderConfig>) => void;
  onTest: () => Promise<boolean>;
  isSecret?: boolean;
}

function ProviderConfigItem({ 
  provider, 
  icon, 
  label, 
  status, 
  configValue, 
  configKey, 
  onConfigChange, 
  onTest,
  isSecret 
}: ProviderConfigItemProps) {
  const [isTesting, setIsTesting] = useState(false);
  const color = {
    online: 'text-accent',
    offline: 'text-destructive',
    checking: 'text-muted-foreground animate-pulse'
  }[status];

  const handleTest = async () => {
    setIsTesting(true);
    await onTest();
    setIsTesting(false);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 hover:bg-white/5 px-2 py-1 rounded-md transition-all group" title={`${label}: ${status} (Click to configure)`}>
          <div className={cn("flex items-center justify-center transition-transform group-hover:scale-110", color)}>
            {icon}
          </div>
          <span className="text-[10px] font-bold tracking-widest uppercase">{label}</span>
          <div className={cn("w-1 h-1 rounded-full", status === 'online' ? 'bg-accent shadow-[0_0_5px_hsl(var(--accent))]' : status === 'offline' ? 'bg-destructive' : 'bg-muted-foreground')} />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border/50 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-[0.2em] flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-accent" />
            {provider} Configuration
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Current Status:</span>
              <span className={cn("text-[10px] font-bold uppercase tracking-widest", color)}>{status}</span>
            </div>
            {status === 'online' ? <ShieldCheck className="w-4 h-4 text-accent" /> : <ShieldAlert className="w-4 h-4 text-destructive" />}
          </div>
          
          <div className="space-y-2">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">
              {provider === 'huggingface' ? 'API Token' : 'Endpoint URL'}
            </Label>
            <Input 
              type={isSecret ? "password" : "text"}
              value={configValue} 
              onChange={(e) => onConfigChange({ [configKey]: e.target.value })}
              className="bg-muted/30 border-border/50 text-xs font-code"
              placeholder={provider === 'huggingface' ? "hf_..." : "http://localhost:..."}
            />
          </div>

          {provider === 'huggingface' && (
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Preferred Model</Label>
              <Input 
                defaultValue="meta-llama/Llama-3.2-3B-Instruct"
                className="bg-muted/30 border-border/50 text-xs font-code"
              />
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button 
              onClick={handleTest}
              disabled={isTesting}
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90 text-[10px] font-bold uppercase tracking-widest h-8"
            >
              {isTesting ? "Verifying Bridge..." : "Test Connection"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
