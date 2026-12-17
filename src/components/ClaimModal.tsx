import React, { useState } from 'react';
import { MessageCircle, ShieldCheck, X } from 'lucide-react';
import type { FindItItem } from '../types';
import { buildWhatsAppUrl, sanitizeDisplayText } from '../utils/safety';

interface ClaimModalProps {
  item: FindItItem | null;
  onClose: () => void;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({ item, onClose }) => {
  const [proofText, setProofText] = useState('');
  const [error, setError] = useState('');

  if (!item) return null;

  const isFoundCard = item.type === 'found';
  const isReady = proofText.trim().length >= 6;
  const whatsappUrl = isReady ? buildWhatsAppUrl(item, proofText) : '';

  const handleClose = () => {
    setProofText('');
    setError('');
    onClose();
  };

  const handleInvalidAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isReady) {
      setError(
        isFoundCard
          ? 'Please describe a specific detail (colour, wallpaper, contents, or mark) to prove this item is yours.'
          : 'Please add a short helpful message (at least 6 characters) before opening WhatsApp.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#092114]/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border border-[#D8E7DD] shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#166534]">
              {isFoundCard ? 'Verify Ownership · Claim Item' : 'Contact Reporter · This is Mine'}
            </p>
            <h2
              id="claim-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#0F2E1D]"
            >
              {sanitizeDisplayText(item.itemName)}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#435F4E] hover:bg-[#EFF6F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#F3FAF5] border border-[#CFE5D6] p-3.5 text-xs sm:text-sm text-[#1E4730]">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#166534] mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            {isFoundCard
              ? 'To protect owners, WhatsApp numbers stay hidden inside the button. Describe unique details only the true owner would know (never share your full ID number).'
              : 'WhatsApp numbers stay private inside the button. Share a clear message so the reporter can verify and arrange a safe public meetup.'}
          </p>
        </div>

        <form onSubmit={handleInvalidAttempt} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="proof-description"
              className="block text-sm font-semibold text-[#102A1C] mb-1.5"
            >
              {isFoundCard
                ? 'Describe the item to prove it is yours'
                : 'Describe where or how you can help / verify ownership'}
            </label>
            <textarea
              id="proof-description"
              rows={3}
              required
              value={proofText}
              onChange={(e) => {
                setProofText(e.target.value);
                if (error && e.target.value.trim().length >= 6) {
                  setError('');
                }
              }}
              placeholder={
                isFoundCard
                  ? 'Example: It has a cracked corner, blue sticker inside, or my initials M.N.'
                  : 'Example: I can describe the exact cover/contents or where it was spotted.'
              }
              className="w-full rounded-xl border border-[#C6DDD0] bg-white px-3.5 py-3 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-red-700 font-medium">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {isReady ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClose}
                className="flex-1 min-h-[50px] rounded-xl bg-[#166534] hover:bg-[#14532D] text-white font-bold text-base px-4 py-3 transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Open WhatsApp</span>
              </a>
            ) : (
              <button
                type="submit"
                className="flex-1 min-h-[50px] rounded-xl bg-[#166534] hover:bg-[#14532D] text-white font-bold text-base px-4 py-3 transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Open WhatsApp</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="min-h-[50px] rounded-xl border border-[#C6DDD0] bg-white hover:bg-[#F3FAF5] text-[#102A1C] font-semibold text-base px-5 py-3 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
