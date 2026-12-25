import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface FormulaModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  variables?: { symbol: string; description: string }[];
}

export const FormulaModal: React.FC<FormulaModalProps> = ({
  open,
  title,
  onClose,
  children,
  variables,
}) => {
  const dragStartY = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setDragOffset(0);
  }, [open]);

  if (!open) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    if (delta > 0) setDragOffset(delta);
  };

  const handleTouchEnd = () => {
    if (dragOffset > 65) {
      onClose();
    }
    dragStartY.current = null;
    setDragOffset(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#141416] shadow-2xl px-5 pt-2.5 pb-6 sm:p-5 transition-transform duration-150"
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center mb-3">
          <div className="w-10 h-1 rounded-full bg-black/[0.15] dark:bg-white/[0.2]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close formula"
            className="p-1.5 rounded-full text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formula Content */}
        <div className="rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#1C1C1F] px-4 py-3 text-center">
          {children}
        </div>

        {/* Variables Legend */}
        {variables && variables.length > 0 && (
          <div className="mt-3.5 space-y-1.5">
            {variables.map((v) => (
              <div
                key={v.symbol}
                className="flex items-baseline gap-2.5 text-xs text-[#6E6E73] dark:text-[#A1A1AA]"
              >
                <span className="font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] min-w-[3.5rem] shrink-0">
                  {v.symbol}
                </span>
                <span>{v.description}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
