"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

const PY_KEYWORDS = new Set([
  "def", "return", "if", "elif", "else", "for", "while", "in", "not", "and", "or",
  "class", "import", "from", "as", "with", "try", "except", "finally", "raise",
  "yield", "async", "await", "True", "False", "None", "pass", "break", "continue",
  "lambda", "global", "is",
]);

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Tiny dependency-free syntax highlighter (Python + CSS) — tokenises in one pass. */
export function highlight(code: string, language: string): string {
  const comment = language === "python" ? "#[^\\n]*" : "/\\*[\\s\\S]*?\\*/";
  const pattern = new RegExp(
    [
      `(?<com>${comment})`,
      `(?<str>"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)`,
      language === "css"
        ? String.raw`(?<hex>#[0-9a-fA-F]{3,8}\b)`
        : String.raw`(?<hex>\b0x[0-9a-fA-F]+\b)`,
      String.raw`(?<num>\b\d+(?:\.\d+)?(?:px|rem|em|vw|vh|svh|dvh|ch|fr|ms|s|%|deg)?\b)`,
      language === "css"
        ? String.raw`(?<pro>[a-zA-Z-]+(?=\s*:))`
        : String.raw`(?<pro>\b[a-zA-Z_][\w]*(?=\())`,
      String.raw`(?<word>\b[a-zA-Z_][\w-]*\b)`,
    ].join("|"),
    "g",
  );

  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(code)) !== null) {
    out += esc(code.slice(last, m.index));
    const g = m.groups ?? {};
    const text = esc(m[0]);
    if (g.com) out += `<span class="tok-com">${text}</span>`;
    else if (g.str) out += `<span class="tok-str">${text}</span>`;
    else if (g.hex) out += `<span class="tok-hex">${text}</span>`;
    else if (g.num) out += `<span class="tok-num">${text}</span>`;
    else if (g.pro) out += language === "css" ? `<span class="tok-pro">${text}</span>` : `<span class="tok-fn">${text}</span>`;
    else if (g.word) {
      if (language === "css") out += `<span class="tok-sel">${text}</span>`;
      else if (PY_KEYWORDS.has(m[0])) out += `<span class="tok-key">${text}</span>`;
      else out += text;
    } else out += text;
    last = m.index + m[0].length;
    if (m[0].length === 0) pattern.lastIndex++;
  }
  out += esc(code.slice(last));
  return out;
}

export default function CodeBlock({
  code, language, filename,
}: { code: string; language: string; filename?: string }) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlight(code, language), [code, language]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="flex gap-1.5" aria-hidden>
            <i className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </span>
          <span className="ml-2 font-mono text-zinc-400">{filename ?? (language === "python" ? "main.py" : "styles.css")}</span>
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-zinc-300">
            {language}
          </span>
        </div>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="nice-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-100">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
