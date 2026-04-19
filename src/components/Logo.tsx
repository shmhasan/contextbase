import React from 'react';

export function Logo({ className = "", size = 28 }: { className?: string; size?: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      {/* Bold, block "C" for ContextBase */}
      <path d="M22 6V2H2V22H22V18H6V6H22Z" />
    </svg>
  );
}
