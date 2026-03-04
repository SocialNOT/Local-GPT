
"use client";

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { cn } from '@/lib/utils';

interface Props {
  content: string;
  className?: string;
}

export function WabiSabiRenderer({ content, className }: Props) {
  return (
    <div className={cn("prose prose-invert max-w-none text-[15px] leading-relaxed", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ node, ...props }) => <h1 className="text-xl font-bold uppercase tracking-widest mt-6 mb-4 text-accent" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-lg font-bold uppercase tracking-wider mt-5 mb-3 text-accent/90" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-md font-bold uppercase tracking-tight mt-4 mb-2 text-accent/80" {...props} />,
          p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />,
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            return !inline ? (
              <div className="relative my-4 group">
                <div className="absolute top-0 right-4 px-2 py-0.5 rounded-b-sm bg-accent/20 text-[10px] font-bold text-accent uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                  {match?.[1] || 'code'}
                </div>
                <pre className="bg-secondary/30 border border-border/50 rounded-lg p-4 font-code text-sm overflow-x-auto custom-scrollbar">
                  <code className={cn("text-accent/90", className)} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-muted px-1.5 py-0.5 rounded text-accent text-sm font-code" {...props}>
                {children}
              </code>
            );
          },
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-6 border border-border/50 rounded-lg">
              <table className="w-full text-sm border-collapse" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => <thead className="bg-muted/50 border-b border-border/50" {...props} />,
          th: ({ node, ...props }) => <th className="px-4 py-2 text-left font-bold uppercase tracking-widest text-[10px] text-muted-foreground" {...props} />,
          td: ({ node, ...props }) => <td className="px-4 py-2 border-t border-border/20" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 space-y-2" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-4 space-y-2" {...props} />,
          li: ({ node, ...props }) => <li className="marker:text-accent" {...props} />,
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-2 border-accent/50 pl-4 italic text-muted-foreground my-4" {...props} />
          ),
          a: ({ node, ...props }) => <a className="text-accent hover:underline underline-offset-4" target="_blank" rel="noopener noreferrer" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
