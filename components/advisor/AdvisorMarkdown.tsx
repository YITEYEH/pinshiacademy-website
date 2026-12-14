"use client";

import ReactMarkdown from "react-markdown";

type AdvisorMarkdownProps = {
  content: string;
  className?: string;
};

/** 僅渲染安全子集：段落、粗體、列表、連結 */
export function AdvisorMarkdown({ content, className }: AdvisorMarkdownProps) {
  return (
    <div className={className}>
      <ReactMarkdown
        components={{
          p: ({ children }) => (
            <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              {children}
            </a>
          ),
          h1: ({ children }) => (
            <p className="mb-2 font-semibold">{children}</p>
          ),
          h2: ({ children }) => (
            <p className="mb-2 font-semibold">{children}</p>
          ),
          h3: ({ children }) => (
            <p className="mb-2 font-semibold">{children}</p>
          ),
          code: ({ children }) => (
            <code className="rounded bg-[#e8f5ee] px-1 py-0.5 text-[0.85em]">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="mb-2 overflow-x-auto rounded-lg bg-[#f7f9f7] p-2 text-xs">
              {children}
            </pre>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
