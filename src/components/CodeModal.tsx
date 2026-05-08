import { useEffect, useRef, useState } from "react";
import { ScriptPackage, CATEGORIES } from "../data/scripts";

interface CodeModalProps {
  script: ScriptPackage | null;
  onClose: () => void;
}

export default function CodeModal({ script, onClose }: CodeModalProps) {
  const [copied, setCopied] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  const category = script
    ? CATEGORIES.find((c) => c.id === script.category)
    : null;

  useEffect(() => {
    if (script) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [script]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!script) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => e.target === overlayRef.current && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border overflow-hidden"
        style={{
          background: "#0d0d1a",
          borderColor: "rgba(255,255,255,0.08)",
          boxShadow: "0 0 60px rgba(0,0,0,0.8)",
        }}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b`}
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${category?.bg} ${category?.border} ${category?.text}`}
            >
              {category?.label}
            </span>
            <h2 className="text-white font-bold text-lg">{script.title}</h2>
            <span className="text-white/40 text-sm font-mono">{script.price}</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Toolbar */}
        <div
          className="flex items-center justify-between px-6 py-2 border-b"
          style={{
            background: "#0a0a14",
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-3 text-white/30 text-xs font-mono">
              {script.id}.lua
            </span>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-1.5 rounded-lg transition-all"
            style={{
              background: copied
                ? "rgba(40,180,80,0.2)"
                : "rgba(255,255,255,0.07)",
              color: copied ? "#4ade80" : "rgba(255,255,255,0.6)",
              border: "1px solid",
              borderColor: copied
                ? "rgba(40,180,80,0.4)"
                : "rgba(255,255,255,0.1)",
            }}
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copiado!
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copiar código
              </>
            )}
          </button>
        </div>

        {/* Code */}
        <div className="overflow-auto flex-1" style={{ background: "#080812" }}>
          <pre
            className="text-sm leading-relaxed p-6 font-mono"
            style={{ color: "#e2e8f0", minHeight: "100%" }}
          >
            {colorizeCode(script.code)}
          </pre>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-3 flex items-center justify-between border-t"
          style={{
            background: "#0a0a14",
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <span className="text-white/30 text-xs">
            {script.code.split("\n").length} linhas •{" "}
            {(script.code.length / 1024).toFixed(1)} KB
          </span>
          <span className="text-white/30 text-xs font-mono">Luau / Roblox</span>
        </div>
      </div>
    </div>
  );
}

// Simple syntax highlighter (pure React)
function colorizeCode(code: string) {
  const lines = code.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} className="flex">
          <span
            className="select-none mr-4 text-right w-8 shrink-0"
            style={{ color: "rgba(255,255,255,0.15)", fontSize: "0.75rem" }}
          >
            {i + 1}
          </span>
          <span dangerouslySetInnerHTML={{ __html: highlightLine(line) }} />
        </div>
      ))}
    </>
  );
}

function highlightLine(line: string): string {
  // Order matters: comments first
  if (/^\s*--/.test(line)) {
    return `<span style="color:#6b7280">${escHtml(line)}</span>`;
  }

  let out = escHtml(line);

  // Keywords
  const keywords = /\b(local|function|end|if|then|else|elseif|return|for|while|do|repeat|until|and|or|not|in|true|false|nil|break|continue)\b/g;
  out = out.replace(keywords, '<span style="color:#c084fc">$1</span>');

  // Strings
  out = out.replace(/(&quot;[^&]*&quot;|&#39;[^&]*&#39;)/g, '<span style="color:#86efac">$1</span>');

  // Numbers
  out = out.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#fbbf24">$1</span>');

  // game:GetService / common roblox APIs
  out = out.replace(
    /\b(game|workspace|Players|TweenService|DataStoreService|RunService|Debris|UserInputService|ReplicatedStorage|Instance|Vector3|UDim2|UDim|CFrame|Color3|Enum|task|math|table|string|pcall|pairs|ipairs|print|warn|error|type|tostring|tonumber|setmetatable|getmetatable)\b/g,
    '<span style="color:#38bdf8">$1</span>'
  );

  // Function calls
  out = out.replace(/(\w+)(\()/g, '<span style="color:#fde68a">$1</span>$2');

  // Inline comments (after code)
  out = out.replace(/(--[^<]*)$/, '<span style="color:#6b7280">$1</span>');

  return out;
}

function escHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
