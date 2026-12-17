import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  ITEM_CATEGORIES,
  type FindItItem,
  type ItemCategory,
  type SessionUser,
} from '../types';
import { ItemCard } from './ItemCard';

interface SuccessStoriesPageProps {
  items: FindItItem[];
  user: SessionUser;
  onContactAction: (item: FindItItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export const SuccessStoriesPage: React.FC<SuccessStoriesPageProps> = ({
  items,
  user,
  onContactAction,
  onDeleteItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ItemCategory>('All');

  const returnedItems = useMemo(() => {
    return items
      .filter((i) => i.status === 'returned')
      .filter((i) =>
        selectedCategory === 'All' ? true : i.category === selectedCategory
      )
      .sort((a, b) =>
        (b.returnedAt || b.createdAt).localeCompare(a.returnedAt || a.createdAt)
      );
  }, [items, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#CFE2D5] bg-white p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECF7F0] text-[#166534]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2E1D]">
              Success Stories
            </h1>
            <p className="mt-1 text-sm sm:text-base text-[#435F4E] leading-relaxed">
              Items across Venda that reporters marked as Found / Returned. When you reunite an item, mark your post as returned to inspire the community.
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div
        role="group"
        aria-label="Filter success stories by category"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {(['All', ...ITEM_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#166534] text-white shadow-sm'
                  : 'bg-white border border-[#D8E7DD] text-[#2D4F3B] hover:bg-[#EFF6F1]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-sm font-medium text-[#435F4E] tabular-nums">
        {returnedItems.length}{' '}
        {returnedItems.length === 1 ? 'reunion story' : 'reunion stories'}
      </p>

      {returnedItems.length === 0 ? (
        <div className="rounded-2xl border border-[#D8E7DD] bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-[#0F2E1D]">
            No returned items in this category yet
          </p>
          <p className="mt-1 text-sm text-[#435F4E]">
            Once a reporter marks an item as Found / Returned, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {returnedItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              currentUserId={user.id}
              onContactAction={onContactAction}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};
