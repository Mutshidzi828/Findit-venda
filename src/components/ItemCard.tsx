import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  MessageCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import type { FindItItem } from '../types';
import { sanitizeDisplayText } from '../utils/safety';
import { CategoryVisual } from './CategoryVisual';

interface ItemCardProps {
  item: FindItItem;
  currentUserId: string;
  onContactAction: (item: FindItItem) => void;
  onMarkReturned?: (item: FindItItem) => void;
  onDeleteItem?: (itemId: string) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  currentUserId,
  onContactAction,
  onMarkReturned,
  onDeleteItem,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isOwner = item.reporterId === currentUserId;
  const isReturned = item.status === 'returned';
  const safeName = sanitizeDisplayText(item.itemName);
  const safeLocation = sanitizeDisplayText(item.location);
  const safeDescription = sanitizeDisplayText(item.description);

  const formattedDate = formatReadableDate(item.date);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#D8E7DD] bg-white shadow-sm transition-shadow duration-150 hover:shadow-md">
      {/* Photo container (4:3) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFF6F1]">
        {item.photoDataUrl && !imgFailed ? (
          <img
            src={item.photoDataUrl}
            alt={`${item.category} - ${safeName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <CategoryVisual category={item.category} itemName={safeName} />
        )}
      </div>

      {/* Content body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Unboxed metadata line (Zero-pill discipline) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#3F634D]">
          <span className="font-semibold text-[#166534]">
            {isReturned ? 'Found / Returned' : item.type === 'lost' ? 'Lost' : 'Found'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.category}</span>
        </div>

        <h3 className="mt-1.5 font-display text-lg font-bold text-[#0F2E1D] leading-snug">
          {safeName}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-sm text-[#355342]">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#166534]" aria-hidden="true" />
            <span className="leading-snug">{safeLocation}</span>
          </div>
          <div className="flex items-center gap-2 tabular-nums">
            <Calendar className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#435F4E] leading-relaxed line-clamp-3">
          {safeDescription}
        </p>

        {isReturned && item.returnNote ? (
          <div className="mt-3 pt-3 border-t border-[#E4EFE7] flex items-start gap-2 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#16A34A]" aria-hidden="true" />
            <p className="leading-relaxed">{sanitizeDisplayText(item.returnNote)}</p>
          </div>
        ) : null}

        {/* Card actions */}
        <div className="mt-auto pt-4 flex flex-col gap-2">
          {!isReturned ? (
            <button
              type="button"
              onClick={() => onContactAction(item)}
              className="w-full min-h-[48px] rounded-xl bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.99] text-[#0E2E1D] font-bold text-sm sm:text-base px-4 py-2.5 transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] whitespace-nowrap"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.type === 'lost' ? 'This is Mine' : 'Claim'}</span>
            </button>
          ) : null}

          {!isReturned && isOwner && onMarkReturned ? (
            <button
              type="button"
              onClick={() => onMarkReturned(item)}
              className="w-full min-h-[44px] rounded-xl border border-[#166534]/30 bg-[#F3FAF5] hover:bg-[#E6F4EB] text-[#14532D] font-semibold text-sm px-3 py-2 transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mark Found / Returned</span>
            </button>
          ) : null}

          {isOwner && onDeleteItem ? (
            <button
              type="button"
              onClick={() => onDeleteItem(item.id)}
              className="w-full min-h-[40px] rounded-xl text-xs font-medium text-[#6B7F72] hover:text-red-700 hover:bg-red-50 px-3 py-1.5 transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove Post</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
};

function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
