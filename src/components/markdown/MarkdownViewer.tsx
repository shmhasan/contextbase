"use client";

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { CodeBlock } from './CodeBlock';
import React from 'react';
import 'github-markdown-css/github-markdown.css';

interface MarkdownViewerProps {
  content: string;
}

/**
 * A highly polished, production-ready markdown viewer.
 * Includes GFM support, customized interactive code blocks,
 * SSR safe Mermaid.js renders, and deep-linkable headings.
 */
export function MarkdownViewer({ content }: MarkdownViewerProps) {
  return (
    <div className="w-full markdown-body max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          // Replace redundant default <pre> layout so our CodeBlock and MermaidBlock CSS rules aren't hijacked
          pre: ({ children }) => <>{children}</>,
          
          // Render highly customized syntaxes for block or inline code
          code: CodeBlock as any,
          
          // Custom explicit styling for safe target="_blank" links
          a: ({ node, ...props }) => {
            const isExternal = props.href?.startsWith('http') || props.href?.startsWith('//');
            return (
              <a 
                {...props} 
                target={isExternal ? '_blank' : undefined} 
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="text-emerald-600 dark:text-emerald-400 no-underline hover:underline font-medium"
              >
                {props.children}
              </a>
            );
          },
          
          // Give tables slight horizontal scroll mobility to prevent layout breaks on mobile
          table: ({ node, ...props }) => (
            <div className="w-full overflow-x-auto my-6 rounded-lg border border-stone-200 dark:border-stone-800">
              <table {...props} className="w-full m-0" />
            </div>
          )
        }}
      >
        {content || "Nothing to preview"}
      </ReactMarkdown>
    </div>
  );
}
