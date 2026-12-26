import { Fragment, ReactNode } from "react";

interface RichTextProps {
  content: string;
  className?: string;
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1e1d1a] dark:text-[#f2eee7]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.9em] text-[#1f4a3c] dark:text-[#89bda8]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function RichText({ content, className = "" }: RichTextProps) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyBase}`} className="space-y-2 my-3 pl-5 list-disc marker:text-[#8a6a33] dark:marker:text-[#c9a96e]">
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    if (line.startsWith("### ")) {
      flushList(index);
      blocks.push(
        <h4
          key={index}
          className="heading-ornament font-serif font-semibold text-lg text-[#1e1d1a] dark:text-[#ece8e1] mt-5 mb-2"
        >
          {renderInline(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith("## ")) {
      flushList(index);
      blocks.push(
        <h3
          key={index}
          className="heading-ornament font-serif font-semibold text-xl text-[#1e1d1a] dark:text-[#ece8e1] mt-6 mb-2"
        >
          {renderInline(line.slice(3))}
        </h3>
      );
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(line.slice(2));
      return;
    }

    const numbered = line.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      flushList(index);
      blocks.push(
        <p key={index} className="leading-relaxed my-2">
          <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] mr-2 tabular-nums">
            {numbered[1]}.
          </span>
          {renderInline(numbered[2])}
        </p>
      );
      return;
    }

    flushList(index);
    blocks.push(
      <p key={index} className="leading-relaxed my-2.5">
        {renderInline(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className={`space-y-1 ${className}`}>{blocks}</div>;
}
