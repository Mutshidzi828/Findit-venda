import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { FindItItem } from '../types';
import { sanitizeDisplayText } from '../utils/safety';

interface MarkReturnedModalProps {
  item: FindItItem | null;
  onClose: () => void;
  onConfirm: (itemId: string, returnNote: string) => void;
}

export const MarkReturnedModal: React.FC<MarkReturnedModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const [returnNote, setReturnNote] = useState('');

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(
      item.id,
      returnNote.trim() ||
        'Reunited safely with the owner through FindIt Venda.'
    );
    setReturnNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#092114]/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="returned-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-[#D8E7DD] shadow-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#166534]">Success Story</p>
            <h2
              id="returned-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#0F2E1D]"
            >
              Mark &ldquo;{sanitizeDisplayText(item.itemName)}&rdquo; as Found / Returned
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setReturnNote('');
              onClose();
            }}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#435F4E] hover:bg-[#EFF6F1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="return-note"
              className="block text-sm font-semibold text-[#102A1C] mb-1.5"
            >
              Share a brief reunion note (optional)
            </label>
            <textarea
              id="return-note"
              rows={3}
              value={returnNote}
              onChange={(e) => setReturnNote(e.target.value)}
              placeholder="e.g. Owner verified the details and collected it at Thohoyandou Mall!"
              className="w-full rounded-xl border border-[#C6DDD0] bg-white px-3.5 py-3 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[#166534] hover:bg-[#14532D] text-white font-bold text-base px-4 py-2.5 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>Move to Success Stories</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReturnNote('');
                onClose();
              }}
              className="min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white hover:bg-[#F3FAF5] text-[#102A1C] font-semibold text-base px-4 py-2.5 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
