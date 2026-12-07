import { useState } from "react";
import { decodeEntities } from "../data/schema.js";

/**
 * Clean raw scheme text: decode repeated HTML entities, collapse double-bracketed
 * wiki links `[[https://example.com/]](https://example.com/)`, and trim noise.
 */
export function cleanSchemeText(raw) {
  if (typeof raw !== "string") return raw ?? "";
  let s = decodeEntities(raw);
  // Collapse [[url]](url) or [[text]](url) -> [text](url)
  s = s.replace(/\[\[([^\]]+)\]\]\((https?:\/\/[^\s)]+)\)/g, "[$1]($2)");
  // Collapse bare [[url]] -> url
  s = s.replace(/\[\[(https?:\/\/[^\]]+)\]\]/g, "$1");
  return s.trim();
}

/**
 * Split pipe-delimited or bullet-prefixed scheme text into readable lines.
 */
export function splitSchemeLines(raw) {
  const cleaned = cleanSchemeText(raw);
  if (!cleaned) return [];
  return cleaned
    .split(/\s*\|\s*|\n+/)
    .map((line) => line.replace(/^[-•*]\s*/, "").replace(/^_(.+)_$/, "$1").trim())
    .filter(Boolean);
}

/**
 * Render inline markdown links `[label](https://...)` cleanly without raw brackets.
 */
export function RichText({ text }) {
  const cleaned = cleanSchemeText(text);
  if (typeof cleaned !== "string") return cleaned;
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      parts.push(cleaned.substring(lastIndex, match.index));
    }
    const label = match[1].replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: "var(--cy)",
          textDecoration: "underline",
          fontWeight: 600,
          wordBreak: "break-word",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {label} ↗
      </a>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    parts.push(cleaned.substring(lastIndex));
  }

  return parts.length ? parts : cleaned;
}

/**
 * Renders structured scheme benefit lines with automatic pipe splitting and
 * a compact Show more/less toggle when entries are very long.
 */
export function StructuredLines({ text, previewCount = 5 }) {
  const [expanded, setExpanded] = useState(false);
  const lines = splitSchemeLines(text);
  if (lines.length === 0) return null;

  const isLong = lines.length > previewCount || lines.join(" ").length > 480;
  const visible = !isLong || expanded ? lines : lines.slice(0, previewCount);

  return (
    <div>
      {visible.length === 1 ? (
        <p style={{ fontSize: 14.5, lineHeight: 1.55, margin: 0 }}>
          <RichText text={visible[0]} />
        </p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6, fontSize: 13.8, lineHeight: 1.5 }}>
          {visible.map((line, i) => (
            <li key={i} style={{ color: "var(--txt)" }}>
              <RichText text={line} />
            </li>
          ))}
        </ul>
      )}
      {isLong && (
        <button
          type="button"
          className="btn ghost"
          style={{ marginTop: 8, padding: "4px 0", fontSize: 12.5, color: "var(--cy)", minHeight: 36 }}
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? "Show less ↑" : `Show all ${lines.length} details ↓`}
        </button>
      )}
    </div>
  );
}
