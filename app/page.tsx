'use client';

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useChatStore } from '../store/chat';

type Role = 'user' | 'assistant';

function Avatar({ role }: { role: Role }) {
  const bg = role === 'user' ? 'bg-blue-600' : 'bg-emerald-600';
  const label = role === 'user' ? 'You' : 'AI';
  return (
    <div className={`shrink-0 ${bg} text-white w-9 h-9 rounded-full grid place-items-center shadow-sm`}>{label[0]}</div>
  );
}

function MessageBubble({ role, content }: { role: Role; content: string }) {
  const isUser = role === 'user';
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <Avatar role="assistant" />}
      <div
        className={
          isUser
            ? 'max-w-[80%] rounded-2xl px-4 py-3 text-white bg-gradient-to-br from-blue-600 to-indigo-600 shadow-sm'
            : 'max-w-[80%] rounded-2xl px-4 py-3 bg-white border border-slate-200 shadow-sm text-slate-800'
        }
      >
        {content}
      </div>
      {isUser && <Avatar role="user" />}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-3">
      <Avatar role="assistant" />
      <div className="rounded-2xl px-4 py-3 bg-white border border-slate-200 shadow-sm">
        <span className="inline-flex gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]"></span>
          <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></span>
          <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></span>
        </span>
      </div>
    </div>
  );
}

export default function Page() {
  const { messages, sending, send, reset } = useChatStore();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [input]);

  const placeholder = useMemo(
    () => 'Type a message. Press Enter to send, Shift+Enter for a new line.',
    []
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input;
    setInput('');
    await send(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sending && input.trim()) {
        void onSubmit({ preventDefault: () => {} } as unknown as FormEvent);
      }
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h1 className="text-lg font-semibold text-slate-900">Chat Bot</h1>
          </div>
          <button
            onClick={reset}
            className="ml-auto text-sm text-slate-600 hover:text-slate-900 hover:underline"
            title="Clear conversation"
          >
            Clear
          </button>
        </div>
      </header>

      <section className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && !sending && (
            <div className="text-slate-500 text-center py-20">
              Ask me anything to get started.
            </div>
          )}

          {messages.map((m) => (
            <MessageBubble key={m.id} role={m.role as Role} content={m.content} />
          ))}

          {sending && <TypingBubble />}

          <div ref={endRef} />
        </div>
      </section>

      <footer className="sticky bottom-0 border-t bg-white/80 backdrop-blur">
        <form onSubmit={onSubmit} className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={placeholder}
              className="flex-1 resize-none text-black rounded-2xl border border-slate-300 bg-white px-4 py-3 text-[15px] leading-6 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-5 py-3 text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </form>
      </footer>
    </main>
  );
}