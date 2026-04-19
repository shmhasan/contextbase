"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
// Using the Light async build of React Syntax Highlighter to drastically reduce bundle size
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import tsx from 'react-syntax-highlighter/dist/cjs/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/cjs/languages/prism/typescript';
import javascript from 'react-syntax-highlighter/dist/cjs/languages/prism/javascript';
import jsx from 'react-syntax-highlighter/dist/cjs/languages/prism/jsx';
import python from 'react-syntax-highlighter/dist/cjs/languages/prism/python';
import bash from 'react-syntax-highlighter/dist/cjs/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/cjs/languages/prism/json';
import css from 'react-syntax-highlighter/dist/cjs/languages/prism/css';
import markdown from 'react-syntax-highlighter/dist/cjs/languages/prism/markdown';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

import { MermaidBlock } from "./MermaidBlock";

SyntaxHighlighter.registerLanguage('tsx', tsx);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('markdown', markdown);

export function CodeBlock({ node, inline, className, children, ...props }: any) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "";
  const value = String(children).replace(/\n$/, "");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (language === "mermaid") {
    return <MermaidBlock chart={value} />;
  }

  if (!inline && match) {
    return (
      <div className="group relative my-6 rounded-xl overflow-hidden bg-[#1E1E1E] shadow-sm border border-stone-800">
        <div className="flex items-center justify-between px-4 py-2 bg-[#2D2D2D] text-stone-400 text-xs font-mono uppercase tracking-wider select-none">
          <span>{language}</span>
          <button 
            onClick={handleCopy}
            className="hover:text-stone-200 transition-colors flex items-center gap-1.5 focus:outline-none"
            aria-label="Copy code"
            title="Copy code"
          >
            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
            {copied && <span className="normal-case text-green-400">Copied</span>}
          </button>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <SyntaxHighlighter
            {...props}
            style={vscDarkPlus}
            language={language}
            PreTag="div"
            customStyle={{ margin: 0, padding: '1.25rem', background: 'transparent' }}
            codeTagProps={{ style: { fontFamily: 'inherit' } }}
          >
            {value}
          </SyntaxHighlighter>
        </div>
      </div>
    );
  }

  // Fallback for inline code styling (e.g., `const x = 5`)
  return (
    <code className={`${className} px-1.5 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800/80 text-stone-900 dark:text-stone-200 font-mono text-[0.875em] border border-stone-200 dark:border-stone-700/50 before:hidden after:hidden`} {...props}>
      {children}
    </code>
  );
}
