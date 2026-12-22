/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";

/**
 * Converts rich text / HTML (e.g. from CKEditor in template builder)
 * into WhatsApp markdown syntax.
 * If text is already raw WhatsApp markdown (from Meta API), it preserves it intact.
 */
export const convertHtmlToWhatsAppMarkdown = (htmlText: string): string => {
  if (!htmlText) return "";

  let text = htmlText;

  // Code blocks
  text = text.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/gi, "```$1```");

  // Bold
  text = text.replace(/<(?:strong|b)>(.*?)<\/(?:strong|b)>/gi, "*$1*");

  // Italic
  text = text.replace(/<(?:em|i)>(.*?)<\/(?:em|i)>/gi, "_$1_");

  // Strikethrough
  text = text.replace(/<(?:del|s|strike)>(.*?)<\/(?:del|s|strike)>/gi, "~$1~");

  // Inline code
  text = text.replace(/<code>(.*?)<\/code>/gi, "`$1`");

  // Blockquotes
  text = text.replace(/<blockquote>([\s\S]*?)<\/blockquote>/gi, (_m, content) => {
    return (
      content
        .split("\n")
        .map((line: string) => `> ${line}`)
        .join("\n") + "\n"
    );
  });

  // List items
  text = text.replace(/<li>(.*?)<\/li>/gi, "• $1\n");

  // Paragraphs & Line Breaks
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<\/p>/gi, "\n");
  text = text.replace(/<p>/gi, "");

  // Non-breaking spaces to standard spaces
  text = text.replace(/&nbsp;/g, " ");

  // Decode common HTML entities (e.g. from rich text editor)
  text = text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");

  // Strip remaining HTML tags
  text = text.replace(/<[^>]*>/g, "");

  return text;
};

/**
 * Resolves template variables like {{1}}, {{2}}, {{name}} with provided examples or values.
 * Supports:
 * - [{ key: "1", example: "John" }]
 * - ["John", "50% off"] (index matching 1-based {{1}}, {{2}})
 * - { "1": "John", "name": "John" }
 * Leaves unmapped variables as {{key}} so they can be rendered with a clear badge.
 */
export const resolveWhatsAppVariables = (
  text: string,
  variables?: any
): string => {
  if (!text) return "";

  let resolved = convertHtmlToWhatsAppMarkdown(text);

  if (!variables) return resolved;

  if (Array.isArray(variables)) {
    variables.forEach((v: any, index: number) => {
      if (v === null || v === undefined) return;
      if (typeof v === "object") {
        const key = v.key ?? v.name ?? (index + 1).toString();
        const val = v.example ?? v.value ?? v.text;
        if (key !== undefined && val !== undefined && val !== "") {
          const escaped = key.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          resolved = resolved.replace(new RegExp(`\\{\\{${escaped}\\}\\}`, "g"), val.toString());
        }
      } else {
        const numKey = (index + 1).toString();
        resolved = resolved.replace(new RegExp(`\\{\\{${numKey}\\}\\}`, "g"), v.toString());
      }
    });
  } else if (typeof variables === "object") {
    Object.entries(variables).forEach(([k, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        resolved = resolved.replace(new RegExp(`\\{\\{${escaped}\\}\\}`, "g"), String(val));
      }
    });
  }

  return resolved;
};

/**
 * Recursively parses inline WhatsApp tokens:
 * - ```code```
 * - `inline code`
 * - *bold*
 * - _italic_
 * - ~strike~
 * - {{unmapped_variable}}
 * - URLs
 */
export const parseWhatsAppInline = (str: string): React.ReactNode[] => {
  if (!str) return [];

  const regex = /(```[\s\S]*?```|`[^`\n]+`|https?:\/\/[^\s]+|\{\{[^}\n]+\}\}|\*(?:[^*\n]+)\*|_(?:[^_\n]+)_|~(?:[^~\n]+)~)/g;
  const parts = str.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // 1. Triple backticks code block
    if (part.startsWith("```") && part.endsWith("```") && part.length >= 6) {
      const code = part.slice(3, -3);
      return (
        <pre
          key={index}
          className="bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 px-2 py-1 my-1 rounded font-mono text-[12px] whitespace-pre overflow-x-auto border border-slate-200/60 dark:border-slate-700/60 leading-normal"
        >
          {code}
        </pre>
      );
    }

    // 2. Single backtick inline code
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      const code = part.slice(1, -1);
      return (
        <code
          key={index}
          className="bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 px-1 py-0.5 rounded font-mono text-[12px] border border-slate-200/50 dark:border-slate-700/50"
        >
          {code}
        </code>
      );
    }

    // 3. URLs
    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#027eb5] dark:text-[#53bdeb] hover:underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }

    // 4. Variables {{...}}
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span
          key={index}
          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md text-[11.5px] font-mono font-semibold bg-emerald-100/90 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60 select-none shadow-2xs align-middle"
        >
          {part}
        </span>
      );
    }

    // 5. Bold *...*
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <strong key={index} className="font-bold text-slate-900 dark:text-white">
          {parseWhatsAppInline(inner)}
        </strong>
      );
    }

    // 6. Italic _..._
    if (part.startsWith("_") && part.endsWith("_") && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <em key={index} className="italic text-slate-800 dark:text-slate-200">
          {parseWhatsAppInline(inner)}
        </em>
      );
    }

    // 7. Strikethrough ~...~
    if (part.startsWith("~") && part.endsWith("~") && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <del key={index} className="line-through text-slate-500 dark:text-slate-400">
          {parseWhatsAppInline(inner)}
        </del>
      );
    }

    // Plain text (preserves exact spacing)
    return <span key={index}>{part}</span>;
  });
};

/**
 * WhatsApp Formatted Message Component
 * Accurately renders WhatsApp message body & header with:
 * - 100% space & line break preservation (whitespace-pre-wrap, break-words)
 * - Exact empty line vertical spacing
 * - WhatsApp blockquotes (> quote)
 * - WhatsApp bullets (•, -, *) and numbered lists (1.)
 * - Inline bold (*), italic (_), strikethrough (~), code (```)
 */
export const WhatsAppFormattedMessage: React.FC<{
  text: string;
  className?: string;
  isHeader?: boolean;
}> = ({ text, className = "", isHeader = false }) => {
  if (!text) {
    return <span className="text-slate-400 italic">No message content</span>;
  }

  const lines = text.split("\n");

  return (
    <div
      className={`whitespace-pre-wrap break-words leading-[1.45] text-slate-900 dark:text-[#e9edef] ${
        isHeader ? "text-[14.5px] font-bold" : "text-[13.5px] font-normal"
      } ${className}`}
      style={{
        fontFamily:
          'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      {lines.map((line, idx) => {
        // Empty line -> Preserve exact line break spacing
        if (line === "") {
          return <div key={idx} className="h-3.5 select-none" />;
        }

        // WhatsApp Quote: starts with "> "
        if (line.startsWith("> ")) {
          const quoteText = line.substring(2);
          return (
            <div
              key={idx}
              className="border-l-[3.5px] border-[#25d366] dark:border-[#00a884] pl-2.5 py-1 my-1 text-slate-700 dark:text-[#8696a0] italic bg-black/[0.03] dark:bg-white/[0.04] rounded-r text-[13px]"
            >
              {parseWhatsAppInline(quoteText)}
            </div>
          );
        }

        // WhatsApp Bullet list: starts with "- " or "* " or "• "
        const bulletMatch = line.match(/^(\*|-|•)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 my-0.5">
              <span className="text-slate-500 dark:text-[#8696a0] select-none text-[14px] leading-[1.45]">
                •
              </span>
              <div className="flex-1 min-w-0">
                {parseWhatsAppInline(bulletMatch[2])}
              </div>
            </div>
          );
        }

        // WhatsApp Numbered list: starts with "1. ", "2. ", etc.
        const numberMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (numberMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 my-0.5">
              <span className="text-slate-600 dark:text-[#8696a0] select-none text-[13px] font-medium leading-[1.45]">
                {numberMatch[1]}.
              </span>
              <div className="flex-1 min-w-0">
                {parseWhatsAppInline(numberMatch[2])}
              </div>
            </div>
          );
        }

        // Standard line
        return (
          <div key={idx} className="min-h-[1.4em]">
            {parseWhatsAppInline(line)}
          </div>
        );
      })}
    </div>
  );
};
