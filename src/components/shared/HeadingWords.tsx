import { Fragment, type CSSProperties } from 'react';

export function HeadingWords({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <span className="heading-words">
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span
            className="heading-word"
            style={{ '--order': index / Math.max(1, words.length - 1) } as CSSProperties}
          >
            {word}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
