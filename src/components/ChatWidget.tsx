import { useState, useRef, useEffect, Fragment } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import iwosanIcon from "@/assets/iwosan_icon.webp";

const LINK_STYLE = "text-accent underline underline-offset-2 hover:no-underline font-medium";

// The panel is too narrow for block markdown, so flatten it into lines the inline
// renderer below can show: tables become one bullet per row, list markers become
// "•", headings become bold lines, and horizontal rules / code fences are dropped.
function normalizeMarkdown(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const isTableRow = (line: string) => /^\s*\|.*\|\s*$/.test(line);
  const isTableRule = (line: string) => line.includes("|") && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isTableRule(line) || /^\s*(```|---+\s*$|\*\*\*+\s*$)/.test(line)) continue;
    if (isTableRow(line)) {
      // a row directly followed by a |---| rule is the header: skip it
      if (i + 1 < lines.length && isTableRule(lines[i + 1])) continue;
      out.push(`• ${cells(line).filter(Boolean).join(" — ")}`);
      continue;
    }
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
    if (heading) { out.push(`**${heading[1].replace(/\*\*/g, "")}**`); continue; }
    out.push(line.replace(/^(\s*)[-*+]\s+/, "$1• "));
  }
  return out.join("\n");
}

// One bubble's worth of text: each "• " line becomes a bullet row with a hanging
// indent, every other line a plain line.
function MessageContent({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim());
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        const bullet = line.match(/^\s*•\s+(.*)$/);
        return bullet ? (
          <div key={i} className="flex gap-2">
            <span className="select-none text-accent">•</span>
            <span className="min-w-0"><InlineText text={bullet[1]} /></span>
          </div>
        ) : (
          <p key={i}><InlineText text={line} /></p>
        );
      })}
    </div>
  );
}

function InlineText({ text }: { text: string }) {
  // Split on **bold**, *italic* and [label](url) markers.
  const segments = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)\s]+\))/g);
  return (
    <>
      {segments.map((seg, i) => {
        if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
          return <strong key={i} className="font-semibold">{seg.slice(2, -2)}</strong>;
        }
        if (/^\*[^*\n]+\*$/.test(seg)) {
          return <em key={i}>{seg.slice(1, -1)}</em>;
        }

        const linkMatch = seg.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (linkMatch) {
          const [, label, url] = linkMatch;
          return url.startsWith("/") ? (
            <Link key={i} to={url} className={LINK_STYLE}>{label}</Link>
          ) : (
            <a key={i} href={url} target="_blank" rel="noopener noreferrer" className={LINK_STYLE}>{label}</a>
          );
        }

        return <Fragment key={i}>{seg}</Fragment>;
      })}
    </>
  );
}

// Split a reply into chat bubbles at blank lines, the way a person sends a few
// short messages instead of one long block.
function toBubbles(text: string): string[] {
  return normalizeMarkdown(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const formatTime = (t: number) =>
  new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1" aria-label="Ivy is typing">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

const SUGGESTIONS = [
  "What's the latest news?",
  "Any upcoming live sessions?",
  "What courses are available?",
  "Tell me about our subsidiaries",
];

type Message = {
  role: "user" | "assistant";
  content: string;
  time: number;
  streaming?: boolean;
};

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

const WELCOME_TEXT =
  "Hi! I'm Ivy, your Iwosan Integration Hub assistant 👋\n\nI can help you find information about our hospitals, services, leadership, history and more. What would you like to know?";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    { role: "assistant", content: WELCOME_TEXT, time: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Glide to new messages; follow streamed text instantly so it doesn't lag behind.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? "auto" : "smooth", block: "end" });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 150);
  }, [isOpen]);

  // Refocus input as soon as the response finishes streaming
  useEffect(() => {
    if (!isStreaming && isOpen) inputRef.current?.focus();
  }, [isStreaming, isOpen]);

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 96) + "px";
  };

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;

    const userMsg: Message = { role: "user", content: text, time: Date.now() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setIsStreaming(true);

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "", time: Date.now(), streaming: true },
    ]);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`${response.status}: ${text || response.statusText}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") break;
          try {
            const parsed = JSON.parse(raw);
            if (parsed.text) {
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last?.streaming) {
                  next[next.length - 1] = {
                    ...last,
                    content: last.content + parsed.text,
                  };
                }
                return next;
              });
            }
            if (parsed.error) throw new Error(parsed.error);
          } catch {
            /* skip malformed lines */
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const isNotFound = msg.startsWith("404");
      const isUnconfigured = msg.includes("not configured");
      const errorText = isNotFound
        ? "The AI assistant is not yet available. Please check back soon."
        : isUnconfigured
        ? "The AI assistant hasn't been configured yet. Please check back soon."
        : "Sorry, I'm having trouble connecting right now. Please try again or reach us at info@iwosanhealth.com.";

      console.error("[Ivy chat error]", msg);

      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.streaming) {
          next[next.length - 1] = {
            role: "assistant",
            content: errorText,
            time: Date.now(),
          };
        }
        return next;
      });
    } finally {
      setMessages((prev) => prev.map((m) => ({ ...m, streaming: false })));
      setIsStreaming(false);
    }
  }

  return (
    <>
      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close assistant" : "Open AI assistant"}
        className={`fixed bottom-6 right-20 z-50 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? "bg-primary hover:bg-primary/90 scale-90"
            : "bg-accent hover:scale-110"
        }`}
      >
        {isOpen ? (
          <X className="h-5 w-5 text-primary-foreground" />
        ) : (
          <MessageCircle className="h-6 w-6 text-accent-foreground" />
        )}
      </button>

      {/* Chat panel */}
      <div
        className={`fixed bottom-24 right-4 z-50 w-80 sm:w-[360px] bg-background rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
          isOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
        style={{ height: 480 }}
      >
        {/* Header */}
        <div className="bg-iwosan-navy px-4 py-3 flex items-center gap-3 shrink-0">
          <div className="relative shrink-0">
            <img
              src={iwosanIcon}
              alt="Ivy"
              className="w-9 h-9 rounded-full object-contain bg-white p-1"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-iwosan-navy" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm leading-none">
              Ivy
            </p>
            <p className="text-white/50 text-xs mt-0.5" aria-live="polite">
              {isStreaming ? <span className="text-green-300">typing…</span> : "Iwosan AI Assistant · Online"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            className="text-white/40 hover:text-white/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 bg-muted/20">
          {messages.map((msg, i) => {
            if (msg.role === "user") {
              return (
                <div key={i} className="flex flex-col items-end animate-in fade-in slide-in-from-bottom-1 duration-200">
                  <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-sm font-sans leading-relaxed text-accent-foreground shadow-sm">
                    {msg.content}
                  </div>
                  <span className="mt-1 px-1 text-[10px] font-sans text-muted-foreground/70">{formatTime(msg.time)}</span>
                </div>
              );
            }

            const bubbles = toBubbles(msg.content);
            return (
              <div key={i} className="flex items-end gap-2 animate-in fade-in slide-in-from-bottom-1 duration-200">
                <img
                  src={iwosanIcon}
                  alt=""
                  aria-hidden="true"
                  className="mb-5 h-7 w-7 shrink-0 rounded-full border border-border bg-white object-contain p-1"
                />
                <div className="flex min-w-0 max-w-[82%] flex-col items-start gap-1">
                  {bubbles.length === 0 && msg.streaming ? (
                    <div className="rounded-2xl rounded-bl-md bg-background border border-border/60 px-3.5 py-2 shadow-sm">
                      <TypingDots />
                    </div>
                  ) : (
                    bubbles.map((b, j) => (
                      <div
                        key={j}
                        className={`break-words rounded-2xl bg-background border border-border/60 px-3.5 py-2 text-sm font-sans leading-relaxed text-foreground shadow-sm ${
                          j === bubbles.length - 1 ? "rounded-bl-md" : ""
                        }`}
                      >
                        <MessageContent text={b} />
                      </div>
                    ))
                  )}
                  <span className="mt-0.5 px-1 text-[10px] font-sans text-muted-foreground/70">
                    {msg.streaming ? "Ivy is typing…" : `Ivy · ${formatTime(msg.time)}`}
                  </span>
                </div>
              </div>
            );
          })}

          {messages.length === 1 && !isStreaming && (
            <div className="flex flex-wrap gap-2 pl-9">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="text-xs font-sans px-3 py-1.5 rounded-full border border-border text-foreground/80 hover:border-accent hover:text-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-border shrink-0">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              placeholder={isStreaming ? "Ivy is replying…" : "Message Ivy…"}
              onChange={(e) => {
                setInput(e.target.value);
                autoResize(e.target);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              className="flex-1 resize-none rounded-2xl border border-border px-4 py-2 text-sm font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent bg-muted/40 min-h-[38px] max-h-24"
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || isStreaming}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-accent flex items-center justify-center shrink-0 disabled:opacity-40 hover:opacity-80 transition-opacity"
            >
              {isStreaming ? (
                <Loader2 className="h-4 w-4 text-accent-foreground animate-spin" />
              ) : (
                <Send className="h-4 w-4 text-accent-foreground" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground/40 text-center mt-2 font-sans">
            Powered by Iwosan Healthcare Systems · Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </>
  );
}
