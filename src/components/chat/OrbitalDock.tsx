"use client";

import { Provider } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Cpu, Cloud, Laptop, Activity } from 'lucide-react';

interface Props {
  status: Record<Provider, 'online' | 'offline' | 'checking'>;
  vram: number;
}

export function OrbitalDock({ status, vram }: Props) {
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-muted/30 border border-border/50 rounded-full backdrop-blur-md orbital-dock-glow">
      <div className="flex items-center gap-3 border-r border-border/50 pr-4">
        <StatusItem icon={<Cpu className="w-3.5 h-3.5" />} label="OLL" status={status.ollama} />
        <StatusItem icon={<Laptop className="w-3.5 h-3.5" />} label="LMS" status={status.lmstudio} />
        <StatusItem icon={<Cloud className="w-3.5 h-3.5" />} label="HGF" status={status.huggingface} />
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

function StatusItem({ icon, label, status }: { icon: React.ReactNode, label: string, status: 'online' | 'offline' | 'checking' }) {
  const color = {
    online: 'text-accent',
    offline: 'text-destructive',
    checking: 'text-muted-foreground animate-pulse'
  }[status];

  return (
    <div className="flex items-center gap-1.5" title={`${label}: ${status}`}>
      <div className={cn("flex items-center justify-center", color)}>
        {icon}
      </div>
      <span className="text-[10px] font-bold tracking-widest">{label}</span>
      <div className={cn("w-1 h-1 rounded-full", status === 'online' ? 'bg-accent' : status === 'offline' ? 'bg-destructive' : 'bg-muted-foreground')} />
    </div>
  );
}
