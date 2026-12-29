import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Check,
  Code2,
  RotateCcw,
  Sparkles,
  SquarePen,
  X,
} from 'lucide-react';
import type { AiAction, ChatMessage } from '../types';
import { friendlyAiError, parseAiActionBlock, sendAiChat } from '../lib/ai';
import type { AiChatContext } from '../lib/ai';
import { uid } from '../lib/utils';

interface AIChatProps {
  open: boolean;
  onClose: () => void;
  context: AiChatContext;
  onAction?: (action: AiAction) => string | Promise<string>;
}

const STORAGE_KEY = 'vireo:chat:v1';

const GENERAL_PROMPTS = [
  'Explain quantum computing like I’m 12',
  'Help me plan a 7-day trip to Japan',
  'Write a punchy launch post for my product',
  'Give me 5 creative weekend project ideas',
];

const DESIGN_PROMPTS = [
  'Critique my layout — be honest',
  'Make the background feel more premium',
  'Add a bold headline that fits the vibe',
  'Write 3 caption ideas for this design',
];

function loadMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-60)
      .map((m) => ({
        id: String(m.id || uid('msg')),
        role: m.role,
        content: m.content,
        createdAt: Number(m.createdAt) || Date.now(),
        actionResult: typeof m.actionResult === 'string' ? m.actionResult : undefined,
        error: Boolean(m.error),
      }));
  } catch {
    return [];
  }
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g).filter((p) => p !== '');
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

function PlainBlock({ text, idPrefix }: { text: string; idPrefix: string }) {
  const lines = text.replace(/^\s*#{1,6}\s+/gm, '').split('\n');
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const items = list.items.map((item, i) => <li key={`${idPrefix}-li-${blocks.length}-${i}`}>{renderInline(item, `${idPrefix}-i-${blocks.length}-${i}`)}</li>);
    blocks.push(list.ordered ? <ol key={`${idPrefix}-ol-${blocks.length}`}>{items}</ol> : <ul key={`${idPrefix}-ul-${blocks.length}`}>{items}</ul>);
    list = null;
  };
  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const bullet = line.match(/^\s*[•\-*]\s+(.*)$/);
    const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (bullet) {
      if (!list || list.ordered) {
        flush();
        list = { ordered: false, items: [] };
      }
      list.items.push(bullet[1]);
      return;
    }
    if (numbered) {
      if (!list || !list.ordered) {
        flush();
        list = { ordered: true, items: [] };
      }
      list.items.push(numbered[2]);
      return;
    }
    flush();
    if (line.trim() === '') {
      blocks.push(<div key={`${idPrefix}-space-${idx}`} className="msg-gap" />);
    } else {
      blocks.push(<p key={`${idPrefix}-p-${idx}`}>{renderInline(line, `${idPrefix}-p-${idx}`)}</p>);
    }
  });
  flush();
  return <>{blocks}</>;
}

function MessageBody({ content }: { content: string }) {
  const segments: Array<{ type: 'text' | 'code'; content: string; lang?: string }> = [];
  const re = /```([a-zA-Z0-9+#-]*)\s*\n?([\s\S]*?)```/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(content))) {
    if (match.index > last) segments.push({ type: 'text', content: content.slice(last, match.index) });
    segments.push({ type: 'code', lang: match[1] || '', content: match[2].replace(/\n$/, '') });
    last = re.lastIndex;
  }
  if (last < content.length) segments.push({ type: 'text', content: content.slice(last) });
  if (!segments.length) return null;
  return (
    <div className="msg-rich">
      {segments.map((seg, i) =>
        seg.type === 'code' ? (
          <div className="msg-code" key={`code-${i}`}>
            <div className="msg-code-head"><Code2 size={13} /> {seg.lang || 'code'}</div>
            <pre><code>{seg.content}</code></pre>
          </div>
        ) : (
          <PlainBlock key={`text-${i}`} text={seg.content.replace(/^\n+|\n+$/g, '')} idPrefix={`seg-${i}`} />
        ),
      )}
    </div>
  );
}

export default function AIChat({ open, onClose, context, onAction }: AIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showScroll, setShowScroll] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const contextRef = useRef(context);
  const onActionRef = useRef(onAction);
  const requestIdRef = useRef(0);

  contextRef.current = context;
  onActionRef.current = onAction;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60)));
    } catch {
      /* ignore quota errors */
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 220);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
    return () => clearTimeout(timer);
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const designMode = context.mode === 'design' && Boolean(context.design);
  const prompts = useMemo(() => (designMode ? DESIGN_PROMPTS : GENERAL_PROMPTS), [designMode]);

  const runCompletion = async (history: Array<{ role: 'user' | 'assistant'; content: string }>) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const res = await sendAiChat(history, contextRef.current);
      if (requestId !== requestIdRef.current) return;
      const { text, action } = parseAiActionBlock(res.reply);
      let finalText = text;
      let actionResult: string | undefined;
      if (action) {
        if (onActionRef.current) {
          try {
            const result = await onActionRef.current(action);
            actionResult = result || 'Canvas updated';
          } catch (err) {
            finalText += `\n\nI couldn’t apply that canvas change: ${err instanceof Error ? err.message : 'unknown error'}.`;
          }
        } else if (contextRef.current.mode === 'design') {
          finalText += '\n\nOpen the design in the editor and ask again — then I can apply this directly to your canvas.';
        }
      }
      if (requestId !== requestIdRef.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          content: finalText || 'Done!',
          actionResult,
          createdAt: Date.now(),
        },
      ]);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          content: friendlyAiError(error),
          error: true,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  const send = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    const userMsg: ChatMessage = { id: uid('msg'), role: 'user', content: text, createdAt: Date.now() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    const history = next
      .filter((m) => !m.error)
      .slice(-16)
      .map((m) => ({ role: m.role, content: m.content }));
    void runCompletion(history);
  };

  const retry = () => {
    if (loading) return;
    const cleaned = [...messages];
    while (cleaned.length && cleaned[cleaned.length - 1].role === 'assistant' && cleaned[cleaned.length - 1].error) cleaned.pop();
    if (!cleaned.length || cleaned[cleaned.length - 1].role !== 'user') return;
    setMessages(cleaned);
    const history = cleaned
      .filter((m) => !m.error)
      .slice(-16)
      .map((m) => ({ role: m.role, content: m.content }));
    void runCompletion(history);
  };

  const newChat = () => {
    requestIdRef.current += 1;
    setLoading(false);
    setMessages([]);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const handleInput = (value: string) => {
    setInput(value);
    const el = inputRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(160, el.scrollHeight)}px`;
    }
  };

  const lastMessage = messages[messages.length - 1];
  const showRetry = !loading && lastMessage?.role === 'assistant' && lastMessage.error;

  return (
    <>
      <div className={`chat-scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`ai-chat ${open ? 'is-open' : ''}`} aria-label="Vireo AI assistant" aria-hidden={!open}>
        <header className="chat-head">
          <div className="chat-identity">
            <span className="ai-orb"><Sparkles size={18} /></span>
            <div>
              <div className="chat-name">Vireo AI <span className="chat-online" title="Online" /></div>
              <div className="chat-role">{designMode ? 'Canvas-aware design partner' : 'Your always-on creative brain'}</div>
            </div>
          </div>
          <div className="chat-head-actions">
            <button type="button" className="icon-btn" onClick={newChat} title="New chat" aria-label="Start a new chat">
              <SquarePen size={17} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} title="Close" aria-label="Close assistant">
              <X size={19} />
            </button>
          </div>
        </header>

        {designMode && (
          <div className="chat-context-bar">
            <span className="chat-context-dot" />
            <span>
              Looking at <strong>{context.design?.title}</strong> · {context.design?.width}×{context.design?.height}
              {context.selectedId ? ' · element selected' : ''}
            </span>
          </div>
        )}

        <div
          className="chat-scroll"
          ref={scrollRef}
          onScroll={(e) => setShowScroll(e.currentTarget.scrollTop > 400)}
        >
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="chat-welcome-orb">
                <span className="orb-ring orb-ring-1" />
                <span className="orb-ring orb-ring-2" />
                <span className="orb-core"><Sparkles size={30} /></span>
              </div>
              <h2>What can I help you <em>make?</em></h2>
              <p>
                Ask me anything — from design feedback and copywriting to quantum physics and trip plans.
                {designMode ? ' I can also edit the canvas for you.' : ' Open a design and I can edit it with you.'}
              </p>
              <div className="chat-prompts">
                {prompts.map((p) => (
                  <button type="button" key={p} className="chat-prompt" onClick={() => send(p)}>
                    <Sparkles size={14} />
                    <span>{p}</span>
                  </button>
                ))}
              </div>
              <div className="chat-capabilities">
                <span><Check size={13} /> Answers any question</span>
                <span><Check size={13} /> Writes &amp; brainstorm</span>
                <span><Check size={13} /> Edits your canvas</span>
              </div>
            </div>
          ) : (
            <div className="chat-messages">
              {messages.map((m) => (
                <div key={m.id} className={`chat-msg chat-msg-${m.role} ${m.error ? 'is-error' : ''}`}>
                  {m.role === 'assistant' && (
                    <span className="msg-avatar"><Sparkles size={14} /></span>
                  )}
                  <div className="msg-content">
                    <div className="msg-bubble">
                      {m.error && <AlertCircle size={15} className="msg-error-icon" />}
                      <MessageBody content={m.content} />
                    </div>
                    {m.actionResult && (
                      <div className="msg-action-chip">
                        <span className="msg-action-check"><Check size={12} strokeWidth={3} /></span>
                        Applied to canvas · {m.actionResult}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-msg chat-msg-assistant">
                  <span className="msg-avatar"><Sparkles size={14} /></span>
                  <div className="msg-content">
                    <div className="msg-bubble msg-typing">
                      <span className="typing-dots"><i /><i /><i /></span>
                      <span>Thinking it through…</span>
                    </div>
                  </div>
                </div>
              )}
              {showRetry && (
                <div className="chat-retry-row">
                  <button type="button" className="chat-retry-btn" onClick={retry}>
                    <RotateCcw size={14} /> Try again
                  </button>
                </div>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {showScroll && (
          <button
            type="button"
            className="chat-scroll-down"
            onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth' })}
            aria-label="Scroll to latest message"
          >
            <ArrowUp size={16} style={{ transform: 'rotate(180deg)' }} />
          </button>
        )}

        <form className="chat-composer" onSubmit={onSubmit}>
          <div className="chat-input-wrap">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => handleInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={designMode ? 'Ask anything, or tell me what to change on the canvas…' : 'Ask me anything…'}
              maxLength={4000}
              aria-label="Message Vireo AI"
            />
            <button type="submit" className="chat-send" disabled={!input.trim() || loading} aria-label="Send message">
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          </div>
          <div className="chat-foot">
            <span>Enter to send · Shift + Enter for a new line</span>
            <span>Vireo AI can make mistakes — double-check important details.</span>
          </div>
        </form>
      </aside>
    </>
  );
}
