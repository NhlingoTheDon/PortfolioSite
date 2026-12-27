import type { CSSProperties } from 'react';

export interface OrigamiFoldProps {
  text: string;
  className?: string;
  inkColor?: string;
  accentColor?: string;
  secondaryColor?: string;
}

export function OrigamiFold({
  text,
  className = '',
  inkColor = '#f74b00',
  accentColor = '#ff9d42',
  secondaryColor = '#ffa94d',
}: OrigamiFoldProps) {
  const style = {
    '--origami-ink': inkColor,
    '--origami-accent': accentColor,
    '--origami-accent-2': secondaryColor,
  } as CSSProperties;

  // Group characters into words so narrow screens wrap cleanly between words
  // while preserving a continuous staggered fold index across the full phrase.
  const wordGroups: Array<{ startIndex: number; chars: string[] }> = [];
  let index = 0;
  for (const ch of Array.from(text)) {
    if (ch === ' ') {
      wordGroups.push({ startIndex: index, chars: [ch] });
    } else {
      const last = wordGroups[wordGroups.length - 1];
      if (!last || last.chars[0] === ' ') {
        wordGroups.push({ startIndex: index, chars: [ch] });
      } else {
        last.chars.push(ch);
      }
    }
    index += 1;
  }

  return (
    <span
      role="img"
      aria-label={text}
      className={`text-(--origami-ink) perspective-[640px] transform-3d ${className}`}
      style={style}
    >
      {wordGroups.map((group) => {
        if (group.chars[0] === ' ') {
          return (
            <span key={`sp-${group.startIndex}`} aria-hidden="true">
              {' '}
            </span>
          );
        }

        return (
          <span
            key={`w-${group.startIndex}`}
            aria-hidden="true"
            className="inline-flex whitespace-nowrap perspective-[640px] transform-3d"
          >
            {group.chars.map((char, offset) => {
              const foldIndex = group.startIndex + offset;
              return (
                <span
                  key={`${text}-${foldIndex}`}
                  className="inline-block origin-left backface-hidden transform-3d origami-fold-char motion-reduce:animate-none"
                  style={{ '--fold-index': foldIndex } as CSSProperties}
                >
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
