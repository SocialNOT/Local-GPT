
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
    <div className={cn("prose prose-neutral max-w-none text-[15px] leading-relaxed dark:prose-invert", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ node, ...props }) => <h1 className="text-xl font-bold uppercase tracking-widest mt-6 mb-4 text-accent border-l-4 border-accent pl-4" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-lg font-bold uppercase tracking-wider mt-5 mb-3 text-accent/90" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-md font-bold uppercase tracking-tight mt-4 mb-2 text-foreground" {...props} />,
          p: ({ node, ...props }) => {
            const text = String(props.children);
            // Industrial tagging highlights
            if (text.startsWith('[') && text.endsWith(']')) {
              return <p className="mb-4 font-black tracking-[0.2em] text-foreground uppercase bg-muted/50 p-2 border border-border/50 rounded-sm text-xs" {...props} />;
            }
            if (text.startsWith('Action Required:')) {
              return (
                <p className="mb-4 last:mb-0 p-4 border-l-4 border-accent bg-accent/5 rounded-r-lg font-medium" {...props}>
                  <strong className="text-accent uppercase tracking-widest mr-2">Action Required:</strong>
                  {text.replace('Action Required:', '')}
                </p>
              );
            }
            return <p className="mb-4 last:mb-0" {...props} />;
          },
          strong: ({ node, ...props }) => <strong className="text-accent font-bold" {...props} />,
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            return !inline ? (
              <div className="relative my-6 group">
                <div className="absolute top-0 right-4 px-2 py-0.5 rounded-b-sm bg-accent/20 text-[10px] font-bold text-accent uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                  {match?.[1] || 'logic_trace'}
                </div>
                <pre className="bg-muted/30 border border-border/50 rounded-sm p-5 font-code text-sm overflow-x-auto custom-scrollbar shadow-inner">
                  <code className={cn("text-accent/90", className)} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-muted px-1.5 py-0.5 rounded text-accent text-sm font-code border border-accent/10" {...props}>
                {children}
              </code>
            );
          },
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-6 border border-border/50 rounded-sm shadow-sm">
              <table className="w-full text-sm border-collapse" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => <thead className="bg-muted/50 border-b border-border/50" {...props} />,
          th: ({ node, ...props }) => <th className="px-4 py-2 text-left font-bold uppercase tracking-widest text-[10px] text-muted-foreground" {...props} />,
          td: ({ node, ...props }) => <td className="px-4 py-2 border-t border-border/20" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-none pl-0 mb-6 space-y-4" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-none pl-0 mb-6 space-y-4" {...props} />,
          li: ({ node, children, ...props }: any) => {
            // Check for numbered list items to style the numbers orange
            const isNumbered = /^\d+\./.test(node?.children?.[0]?.value || '');
            return (
              <li className="flex gap-4 items-start" {...props}>
                <span className="shrink-0 w-6 h-6 flex items-center justify-center bg-accent/10 rounded-sm text-accent text-[10px] font-black border border-accent/20">
                  {props.index !== undefined ? props.index + 1 : '•'}
                </span>
                <div className="flex-1 pt-0.5">{children}</div>
              </li>
            );
          },
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-4 border-accent pl-6 italic text-muted-foreground my-6 bg-muted/20 py-4 pr-4 rounded-r-lg" {...props} />
          ),
          a: ({ node, ...props }) => <a className="text-accent hover:underline underline-offset-4 font-bold" target="_blank" rel="noopener noreferrer" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
