import { useMemo } from 'react';
import { getHighlightSegments } from '@/lib/highlight';

interface HighlightedTextProps {
  text: string;
  query: string;
}

export function HighlightedText({ text, query }: HighlightedTextProps) {
  const segments = useMemo(
    () => getHighlightSegments(text, query),
    [text, query]
  );

  return (
    <>
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={`${index}-${segment.text}`}
            className="rounded-[4px] bg-[var(--color-highlight-bg)] px-1 py-0.5 font-medium text-[var(--color-highlight-text)]"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={`${index}-${segment.text}`}>{segment.text}</span>
        )
      )}
    </>
  );
}
