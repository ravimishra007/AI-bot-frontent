'use client';

import { create } from 'zustand';

type Message = { id: string; role: 'user' | 'assistant'; content: string };

type ChatState = {
  messages: Message[];
  sending: boolean;
  send: (input: string) => Promise<void>;
  reset: () => void;
};

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  sending: false,
  reset: () => set({ messages: [] }),
  send: async (input: string) => {
    const trimmed = input.trim();
    if (!trimmed || get().sending) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed
    };
    set((s) => ({ messages: [...s.messages, userMsg], sending: true }));

    try {
      const history = get().messages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history })
      });

      if (!res.ok) throw new Error('Request failed');

      const data = await res.json();
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.reply ?? ''
      };

      set((s) => ({ messages: [...s.messages, aiMsg] }));
    } catch {
      const errMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, something went wrong.'
      };
      set((s) => ({ messages: [...s.messages, errMsg] }));
    } finally {
      set({ sending: false });
    }
  }
}));