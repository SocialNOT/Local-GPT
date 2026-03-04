"use client";

import { Artifact } from '@/lib/types';
import { Terminal, Database, Image as ImageIcon, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function ArtifactRenderer({ artifact }: { artifact: Artifact }) {
  switch (artifact.type) {
    case 'code':
      return (
        <Card className="my-4 overflow-hidden border-accent/20 bg-secondary/20">
          <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-accent" />
              <span className="text-xs font-code uppercase tracking-widest">{artifact.title || artifact.language || 'Code'}</span>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-destructive/50" />
              <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
              <div className="w-2 h-2 rounded-full bg-green-500/50" />
            </div>
          </div>
          <pre className="p-4 font-code text-sm overflow-x-auto custom-scrollbar whitespace-pre-wrap">
            <code className="text-accent/90">{artifact.content}</code>
          </pre>
        </Card>
      );
    case 'table':
      return (
        <Card className="my-4 p-4 border-accent/20 bg-secondary/10">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold uppercase tracking-widest">Data Matrix</span>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-sm text-left border-collapse">
              {/* Simplified table rendering for prototype */}
              <tbody className="divide-y divide-border">
                {artifact.content.split('\n').map((row, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    {row.split('|').map((cell, j) => (
                      <td key={j} className="p-2 border-x border-border/20">{cell.trim()}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      );
    default:
      return null;
  }
}
