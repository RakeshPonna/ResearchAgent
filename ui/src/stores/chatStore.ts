import { create } from 'zustand';
import type { Message } from '../types';

interface ChatState {
  messages: Message[];
  isSending: boolean;
  inspectorMessageId: string | null;
  highlightedSourceIndex: number | null;
  setMessages: (messages: Message[]) => void;
  appendMessage: (message: Message) => void;
  setSending: (sending: boolean) => void;
  openInspector: (messageId: string | null) => void;
  highlightSource: (index: number | null) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isSending: false,
  inspectorMessageId: null,
  highlightedSourceIndex: null,
  setMessages: (messages) => set({ messages }),
  appendMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setSending: (isSending) => set({ isSending }),
  openInspector: (inspectorMessageId) => set({ inspectorMessageId }),
  highlightSource: (highlightedSourceIndex) => set({ highlightedSourceIndex }),
}));
