import type { MouseEvent, ReactNode } from 'react';

interface ModalProps {
  children: ReactNode;
  // Omit to make the modal non-dismissible (e.g. while a request is
  // still in flight) — there's then no backdrop-click handler at all.
  onClose?: () => void;
}

export default function Modal({ children, onClose }: ModalProps) {
  function stopPropagation(e: MouseEvent) {
    e.stopPropagation();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
        onClick={stopPropagation}
      >
        {children}
      </div>
    </div>
  );
}
