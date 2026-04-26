import React from 'react';

interface TerminalProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Terminal({ title, children, className = '' }: TerminalProps) {
  return (
    <div className={`terminal-window ${className}`}>
      <div className="terminal-header flex justify-between relative">
        <div className="flex items-center absolute left-4">
          <div className="terminal-dot dot-red"></div>
          <div className="terminal-dot dot-yellow"></div>
          <div className="terminal-dot dot-green"></div>
        </div>
        <div className="w-full text-center text-[#888888] text-xs font-mono">{title}</div>
      </div>
      <div className="terminal-content bg-card">
        {children}
      </div>
    </div>
  );
}
