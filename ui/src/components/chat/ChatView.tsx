import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, MessageSquareDashed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getConversation, sendMessage } from '../../services/api';
import { useChatStore } from '../../stores/chatStore';
import { useUiStore } from '../../stores/uiStore';
import { ParsedInspector } from '../parsed/ParsedInspector';
import { EmptyState } from '../ui/EmptyState';
import { Skeleton } from '../ui/Skeleton';
import { Composer } from './Composer';
import { MessageBubble } from './MessageBubble';

export function ChatView() {
  const queryClient = useQueryClient();
  const activeProjectId = useUiStore((s) => s.activeProjectId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const {
    messages,
    setMessages,
    appendMessage,
    isSending,
    setSending,
    inspectorMessageId,
    openInspector,
  } = useChatStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ['conversation', activeProjectId],
    queryFn: () => getConversation(activeProjectId),
    enabled: Boolean(activeProjectId),
  });

  useEffect(() => {
    setMessages(data ?? []);
  }, [activeProjectId, data, setMessages]);

  const mutation = useMutation({
    mutationFn: (text: string) => sendMessage(activeProjectId, text),
    onMutate: (text) => {
      setErrorMsg(null);
      setSending(true);
      appendMessage({
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        createdAt: new Date().toISOString(),
      });
    },
    onSuccess: (reply) => {
      appendMessage(reply);
      void queryClient.invalidateQueries({ queryKey: ['memory', activeProjectId] });
      void queryClient.invalidateQueries({ queryKey: ['usage'] });
      void queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
    },
    onSettled: () => {
      setSending(false);
    },
  });

  const inspectedMessage = messages.find((m) => m.id === inspectorMessageId) ?? null;
  const activeError = errorMsg || (error instanceof Error ? error.message : null);

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="mx-auto max-w-4xl space-y-6">
            {activeError && (
              <div className="flex items-start gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Backend connection error</p>
                  <p className="mt-0.5 text-red-200/80">{activeError}</p>
                </div>
              </div>
            )}

            {!activeProjectId ? (
              <EmptyState
                icon={MessageSquareDashed}
                title="No project selected"
                guidance="Click + New in the sidebar to create a project and start investigating."
              />
            ) : isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-2/3 ml-auto" />
                <Skeleton className="h-96 w-full" />
              </div>
            ) : messages.length === 0 ? (
              <EmptyState
                icon={MessageSquareDashed}
                title="No active investigation"
                guidance="Ask a research question below to start a sourced investigation."
              />
            ) : (
              messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
            )}
            {isSending && (
              <div className="rounded-lg border border-border bg-surface p-5 space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            )}
          </div>
        </div>

        <Composer disabled={isSending || !activeProjectId} onSend={(text) => mutation.mutate(text)} />
      </div>

      {inspectedMessage?.parsed && (
        <ParsedInspector
          parsed={inspectedMessage.parsed}
          onClose={() => openInspector(null)}
        />
      )}
    </div>
  );
}
