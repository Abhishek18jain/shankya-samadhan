import { Fragment, type ReactNode } from 'react';

interface FormattedTextProps {
  text: string;
  className?: string;
}

/**
 * Renders plain editorial text with safe support for the Admin Q&A Editor's
 * formatting toolbar (**bold**, bulleted `- ` lists, numbered `1. ` lists,
 * and paragraph/line breaks) using React elements only (no dangerouslySetInnerHTML).
 */
function renderInlineBold(line: string, keyPrefix: string): ReactNode {
  const parts = line.split(/(\*\*[^*\n]+?\*\*)/g);
  if (parts.length === 1) return line;

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-brown">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={`${keyPrefix}-t-${idx}`}>{part}</Fragment>;
  });
}

export function FormattedText({ text, className = '' }: FormattedTextProps) {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  const lines = normalized.split('\n');
  const blocks: ReactNode[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const trimmed = lines[idx].trim();

    // Skip blank separator lines
    if (!trimmed) {
      idx += 1;
      continue;
    }

    // Bulleted list block (- item or * item)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (idx < lines.length && /^[-*]\s+/.test(lines[idx].trim())) {
        items.push(lines[idx].trim().replace(/^[-*]\s+/, ''));
        idx += 1;
      }
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="list-disc space-y-1.5 pl-5 marker:text-saffron"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineBold(item, `ul-${blocks.length}-${itemIdx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list block (1. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (idx < lines.length && /^\d+\.\s+/.test(lines[idx].trim())) {
        items.push(lines[idx].trim().replace(/^\d+\.\s+/, ''));
        idx += 1;
      }
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-maroon"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineBold(item, `ol-${blocks.length}-${itemIdx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph block (contiguous non-blank, non-list lines)
    const paraLines: string[] = [];
    while (
      idx < lines.length &&
      lines[idx].trim() &&
      !/^[-*]\s+/.test(lines[idx].trim()) &&
      !/^\d+\.\s+/.test(lines[idx].trim())
    ) {
      paraLines.push(lines[idx].trim());
      idx += 1;
    }

    const blockIdx = blocks.length;
    blocks.push(
      <p key={`p-${blockIdx}`}>
        {paraLines.map((line, lineIdx) => (
          <Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {renderInlineBold(line, `p-${blockIdx}-${lineIdx}`)}
          </Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-3.5 ${className}`}>{blocks}</div>;
}
