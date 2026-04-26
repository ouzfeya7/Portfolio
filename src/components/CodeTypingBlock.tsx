import { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';

export type Token = {
  text: string;
  className?: string;
};

export type CodeLine = {
  tokens: Token[];
};

interface CodeTypingBlockProps {
  lines: CodeLine[];
  typingSpeed?: number;
  initialDelay?: number;
}

export function CodeTypingBlock({ lines, typingSpeed = 30, initialDelay = 500 }: CodeTypingBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });
  const [charsRevealed, setCharsRevealed] = useState(0);

  const totalChars = lines.reduce(
    (acc, line) => acc + line.tokens.reduce((acc2, tok) => acc2 + tok.text.length, 0),
    0
  );

  useEffect(() => {
    if (!isInView) return;

    let timeout: ReturnType<typeof setTimeout>;

    const animate = () => {
      setCharsRevealed((prev) => {
        if (prev < totalChars) {
          // slight randomness for realistic typing
          const nextDelay = typingSpeed + Math.random() * 40;
          timeout = setTimeout(animate, nextDelay);
          return prev + 1;
        }
        return prev;
      });
    };

    timeout = setTimeout(animate, initialDelay);

    return () => clearTimeout(timeout);
  }, [isInView, totalChars, typingSpeed, initialDelay]);

  let currentGlobalOffset = 0;

  return (
    <div ref={containerRef} className="font-mono text-sm leading-loose w-full">
      {lines.map((line, lineIdx) => {
        const lineStartOffset = currentGlobalOffset;
        const lineCharCount = line.tokens.reduce((acc, tok) => acc + tok.text.length, 0);
        const lineEndOffset = lineStartOffset + lineCharCount;

        const isCurrentLine = charsRevealed >= lineStartOffset && charsRevealed <= lineEndOffset;

        const lineContent = [];
        for (let i = 0; i < line.tokens.length; i++) {
          const tok = line.tokens[i];
          const tokStart = currentGlobalOffset;

          if (charsRevealed > tokStart) {
            const visibleLen = Math.min(charsRevealed - tokStart, tok.text.length);
            lineContent.push(
              <span key={i} className={tok.className}>
                {tok.text.substring(0, visibleLen)}
              </span>
            );
          }
          currentGlobalOffset += tok.text.length;
        }

        if (charsRevealed >= lineStartOffset) {
          return (
            <div key={lineIdx} className="flex">
              <span className="text-gray-600 mr-5 text-xs select-none min-w-6 text-right">
                {lineIdx + 1}
              </span>
              <div className="flex-1 whitespace-pre">
                {lineContent}
                {isCurrentLine && charsRevealed < totalChars && (
                  <span className="inline-block w-2 h-4 bg-orange-500 align-middle ml-0.5 animate-pulse" />
                )}
              </div>
            </div>
          );
        }
        
        // Render empty lines that haven't been typed yet so layout doesn't jump as much
        // Or render line numbers only? Let's just return nothing so it types line by line downwards
        return null;
      })}

      {/* Final cursor when typing is fully complete */}
      {charsRevealed >= totalChars && (
        <div className="flex">
          <span className="text-gray-600 mr-5 text-xs select-none min-w-6 text-right">
            {lines.length + 1}
          </span>
          <div className="flex-1">
            <span className="inline-block w-2 h-4 bg-orange-500 align-middle ml-0.5 animate-pulse" />
          </div>
        </div>
      )}
    </div>
  );
}
