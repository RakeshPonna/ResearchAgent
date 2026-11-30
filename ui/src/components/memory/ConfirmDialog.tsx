import { useState } from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmText?: string;
  requireTypedPhrase?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = 'Confirm',
  requireTypedPhrase,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const canConfirm = !requireTypedPhrase || typed === requireTypedPhrase;

  const handleConfirm = () => {
    if (!canConfirm) return;
    setTyped('');
    onConfirm();
  };

  const handleCancel = () => {
    setTyped('');
    onCancel();
  };

  return (
    <Modal
      open={open}
      title={title}
      onClose={handleCancel}
      footer={
        <>
          <Button variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="danger" disabled={!canConfirm} onClick={handleConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-xs text-ink-muted">
        <p>{description}</p>
        {requireTypedPhrase && (
          <div className="space-y-1.5">
            <label className="block text-[11px] text-ink-dim">
              Type <span className="font-mono text-red-300">{requireTypedPhrase}</span> to confirm:
            </label>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full rounded border border-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-red-400/60"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
