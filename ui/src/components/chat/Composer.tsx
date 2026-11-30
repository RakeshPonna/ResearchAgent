import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';

interface ComposerProps {
  disabled?: boolean;
  onSend: (text: string) => void;
}

export function Composer({ disabled, onSend }: ComposerProps) {
  const [value, setValue] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <form
      onSubmit={submit}
      className="border-t border-border bg-surface/90 px-5 py-3 backdrop-blur"
    >
      <div className="mx-auto flex max-w-4xl items-end gap-2">
        <textarea
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit(e);
            }
          }}
          placeholder="Ask a research question or follow up on checked sources..."
          aria-label="Research question input"
          className="flex-1 resize-none rounded-md border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:outline-none focus:ring-2 focus:ring-amber-400/60"
        />
        <Button type="submit" variant="primary" disabled={disabled || !value.trim()}>
          <Send className="h-4 w-4" />
          <span>Investigate</span>
        </Button>
      </div>
    </form>
  );
}
