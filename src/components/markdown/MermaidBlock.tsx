"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { Loader2 } from "lucide-react";

interface MermaidBlockProps {
  chart: string;
}

export function MermaidBlock({ chart }: MermaidBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
    });

    const renderChart = async () => {
      try {
        // Generate a random ID for mermaid to target internally avoiding DOM conflicts
        const id = `mermaid-svg-${Math.round(Math.random() * 1000000)}`;
        const { svg } = await mermaid.render(id, chart);
        setSvgContent(svg);
        setError(false);
      } catch (e) {
        console.error("Mermaid parsing error:", e);
        setError(true);
      }
    };

    renderChart();
  }, [chart]);

  if (error) {
    return (
      <div className="p-4 my-4 border border-red-200 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-md text-sm font-mono whitespace-pre-wrap">
        <p className="font-bold mb-2">Failed to render Mermaid diagram.</p>
        {chart}
      </div>
    );
  }

  if (!svgContent) {
    return (
      <div className="flex justify-center p-8 my-4 border border-stone-200 dark:border-stone-800 rounded-lg bg-stone-50/50 dark:bg-stone-900/50">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="mermaid-container flex justify-center p-4 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg overflow-x-auto my-4 shadow-sm"
      dangerouslySetInnerHTML={{ __html: svgContent }} 
    />
  );
}
