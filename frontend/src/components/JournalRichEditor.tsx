"use client";

import React, { useRef, useState } from "react";
import { Bold, Eye, Heading3, Italic, List, PenLine, Pilcrow } from "lucide-react";
import { FormattedRichText } from "./FormattedRichText";

interface JournalRichEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

/**
 * Converts HTML pasted from Word / Google Docs into clean formatting markers
 * while preserving bold, italic, lists, paragraphs, and blank-line spacing.
 */
function htmlToFormattedText(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent || "").replace(/\u00a0/g, " ");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === "br") return "\n";

    const childrenText = Array.from(el.childNodes).map(walk).join("");

    if (tag === "strong" || tag === "b") {
      const trimmed = childrenText.trim();
      return trimmed ? `**${trimmed}**` : childrenText;
    }
    if (tag === "em" || tag === "i") {
      const trimmed = childrenText.trim();
      return trimmed ? `*${trimmed}*` : childrenText;
    }
    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const trimmed = childrenText.trim();
      return trimmed ? `\n\n### ${trimmed}\n\n` : "";
    }
    if (tag === "li") {
      const trimmed = childrenText.trim();
      return trimmed ? `- ${trimmed}\n` : "";
    }
    if (tag === "ul" || tag === "ol") {
      return `\n${childrenText}\n`;
    }
    if (tag === "p" || tag === "div") {
      return `${childrenText}\n\n`;
    }

    // Inline spans with font-weight / font-style (common in Google Docs / Word)
    const style = (el.getAttribute("style") || "").toLowerCase();
    const isBold =
      style.includes("font-weight: 700") ||
      style.includes("font-weight:700") ||
      style.includes("font-weight: bold") ||
      style.includes("font-weight:bold");
    const isItalic =
      style.includes("font-style: italic") || style.includes("font-style:italic");

    let out = childrenText;
    if (isBold && out.trim() && !out.trim().startsWith("**")) {
      out = `**${out.trim()}**`;
    }
    if (isItalic && out.trim() && !out.trim().startsWith("*")) {
      out = `*${out.trim()}*`;
    }
    return out;
  };

  return walk(doc.body)
    .replace(/\n{4,}/g, "\n\n\n")
    .trimEnd();
}

export function JournalRichEditor({
  value,
  onChange,
  placeholder = "Write paragraph content... Use toolbar for Bold, Italic, Subheadings, Lists & Spacing.",
}: JournalRichEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);

  const applyWrap = (prefix: string, suffix: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallbackText;
    const next =
      value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const applyLinePrefix = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const lineEndIdx = value.indexOf("\n", end);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
    const block = value.slice(lineStart, lineEnd);
    const prefixed = block
      .split("\n")
      .map((l) => (l.startsWith(prefix) ? l : `${prefix}${l}`))
      .join("\n");
    const next = value.slice(0, lineStart) + prefixed + value.slice(lineEnd);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + prefixed.length);
    });
  };

  const insertSpaceBreak = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + "\n\n" + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + 2;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      applyWrap("**", "**", "bold text");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      applyWrap("*", "*", "italic text");
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const html = e.clipboardData?.getData("text/html");
    const plain = e.clipboardData?.getData("text/plain");
    if (!html) return;
    // Only intercept rich HTML paste (e.g. from Word, Docs, or web pages)
    if (/<(strong|b|em|i|h[1-4]|ul|ol|li|p|div|span)\b/i.test(html)) {
      e.preventDefault();
      const converted = htmlToFormattedText(html) || plain || "";
      const el = textareaRef.current;
      const start = el?.selectionStart ?? value.length;
      const end = el?.selectionEnd ?? value.length;
      const next = value.slice(0, start) + converted + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        if (el) {
          el.focus();
          const pos = start + converted.length;
          el.setSelectionRange(pos, pos);
        }
      });
    }
  };

  return (
    <div className="border border-[#dcdad4] bg-white">
      {/* Word-style Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e4df] bg-[#f7f6f2] px-2.5 py-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Bold (Ctrl+B)"
            disabled={preview}
            onClick={() => applyWrap("**", "**", "bold text")}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#242321] hover:bg-[#e8e5dd] disabled:opacity-40 cursor-pointer"
          >
            <Bold className="h-3.5 w-3.5" />
            <span>Bold</span>
          </button>
          <button
            type="button"
            title="Italic (Ctrl+I)"
            disabled={preview}
            onClick={() => applyWrap("*", "*", "italic text")}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#242321] hover:bg-[#e8e5dd] disabled:opacity-40 cursor-pointer"
          >
            <Italic className="h-3.5 w-3.5" />
            <span>Italic</span>
          </button>
          <button
            type="button"
            title="Subheading"
            disabled={preview}
            onClick={() => applyLinePrefix("### ")}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#242321] hover:bg-[#e8e5dd] disabled:opacity-40 cursor-pointer"
          >
            <Heading3 className="h-3.5 w-3.5" />
            <span>Heading</span>
          </button>
          <button
            type="button"
            title="Bullet List"
            disabled={preview}
            onClick={() => applyLinePrefix("- ")}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#242321] hover:bg-[#e8e5dd] disabled:opacity-40 cursor-pointer"
          >
            <List className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            title="Add Paragraph Space"
            disabled={preview}
            onClick={insertSpaceBreak}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#242321] hover:bg-[#e8e5dd] disabled:opacity-40 cursor-pointer"
          >
            <Pilcrow className="h-3.5 w-3.5" />
            <span>Space</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreview(!preview)}
          className="inline-flex items-center gap-1 border border-[#dcdad4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#173530] hover:border-[#173530] cursor-pointer"
        >
          {preview ? (
            <>
              <PenLine className="h-3 w-3" /> Edit
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" /> Preview
            </>
          )}
        </button>
      </div>

      {preview ? (
        <div className="min-h-[140px] max-h-[300px] overflow-y-auto p-3.5 bg-[#F2EEE6]/50">
          {value.trim() ? (
            <FormattedRichText text={value} />
          ) : (
            <p className="text-xs italic text-[#6d6b66]">
              Nothing written in this section yet.
            </p>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-xs leading-relaxed text-[#242321] focus:outline-none font-sans"
        />
      )}
    </div>
  );
}
