import React from "react";

/**
 * Renders inline formatting (**bold** and *italic*) cleanly without breaking unmatched asterisks.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong
          key={`${keyPrefix}-b-${idx}`}
          className="font-semibold text-[#242321]"
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    idx += 1;
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

/**
 * Editorial rich-text renderer that preserves paragraph spacing, intentional extra blank lines,
 * inline spaces, ### subheadings, bullet lists, **bold**, and *italic*.
 */
export function FormattedRichText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  if (!text) return null;

  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Preserve empty lines as explicit spacing gaps
    if (line.trim() === "") {
      let emptyCount = 0;
      while (i < lines.length && lines[i].trim() === "") {
        emptyCount += 1;
        i += 1;
      }
      // 1 blank line separates paragraphs; 2+ blank lines add noticeable vertical breathing space
      blocks.push(
        <div
          key={`sp-${i}`}
          aria-hidden="true"
          style={{ height: `${Math.min(emptyCount, 4) * 0.75}rem` }}
        />
      );
      continue;
    }

    // Subheading (### or ##)
    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h3
          key={`h-${i}`}
          className="font-serif text-xl sm:text-2xl text-[#242321] pt-2 pb-1"
        >
          {renderInline(headingMatch[2], `h-${i}`)}
        </h3>
      );
      i += 1;
      continue;
    }

    // Bullet list (- item or * item or • item)
    if (/^\s*(?:[-•]|\*\s)\s*/.test(line)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\s*(?:[-•]|\*\s)\s*/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-•]|\*\s)\s*/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${startIdx}`}
          className="list-disc pl-5 space-y-1.5 text-[15px] text-[#242321]/85 leading-relaxed"
        >
          {items.map((item, liIdx) => (
            <li key={`li-${startIdx}-${liIdx}`} className="whitespace-pre-wrap">
              {renderInline(item, `li-${startIdx}-${liIdx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Regular paragraph lines (preserve single line breaks & spaces inside)
    const paraLines: string[] = [];
    const startIdx = i;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{2,3})\s+/.test(lines[i]) &&
      !/^\s*(?:[-•]|\*\s)\s*/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${startIdx}`}
        className="text-[15px] text-[#242321]/85 leading-relaxed whitespace-pre-wrap"
      >
        {paraLines.map((pl, plIdx) => (
          <React.Fragment key={`pl-${startIdx}-${plIdx}`}>
            {plIdx > 0 && <br />}
            {renderInline(pl, `pl-${startIdx}-${plIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-1.5 ${className}`}>{blocks}</div>;
}
