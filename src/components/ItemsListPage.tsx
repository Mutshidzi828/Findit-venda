import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  ITEM_CATEGORIES,
  type FindItItem,
  type ItemCategory,
  type PageRoute,
  type ReportType,
  type SessionUser,
} from '../types';
import { ItemCard } from './ItemCard';

interface ItemsListPageProps {
  listType: ReportType;
  items: FindItItem[];
  user: SessionUser;
  onNavigate: (page: PageRoute) => void;
  onContactAction: (item: FindItItem) => void;
  onMarkReturned: (item: FindItItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export const ItemsListPage: React.FC<ItemsListPageProps> = ({
  listType,
  items,
  user,
  onNavigate,
  onContactAction,
  onMarkReturned,
  onDeleteItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ItemCategory>('All');
  const [query, setQuery] = useState('');

  const isLost = listType === 'lost';

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => item.type === listType && item.status === 'active')
      .filter((item) =>
        selectedCategory === 'All' ? true : item.category === selectedCategory
      )
      .filter((item) => {
        if (!q) return true;
        return (
          item.itemName.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [items, listType, selectedCategory, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2E1D]">
            {isLost ? 'Lost Items in Venda' : 'Found Items in Venda'}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#435F4E]">
            {isLost
              ? 'Spotted one of these belongings? Tap "This is Mine" to message on WhatsApp.'
              : 'Recognize your belonging? Tap "Claim" and describe it to prove it is yours.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(isLost ? 'report-lost' : 'report-found')}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0E2E1D] font-bold text-sm sm:text-base px-4 py-2.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>{isLost ? 'Report Lost' : 'Report Found'}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3F634D]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${isLost ? 'lost' : 'found'} items by name or place...`}
            className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white pl-10 pr-10 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter text"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#3F634D] hover:bg-[#EFF6F1]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Category Filter Buttons */}
        <div
          role="group"
          aria-label="Filter by category"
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
      </div>

      {/* Results Count */}
      <p className="text-sm font-medium text-[#435F4E] tabular-nums">
        Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
      </p>

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#D8E7DD] bg-white p-8 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#0F2E1D]">
            No {isLost ? 'lost' : 'found'} items match this filter
          </p>
          <p className="text-sm text-[#435F4E] max-w-md mx-auto">
            Try choosing &ldquo;All&rdquo; categories or clearing your search text.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="min-h-[44px] rounded-xl border border-[#C6DDD0] bg-[#F3FAF5] hover:bg-[#E4F2E8] px-4 py-2 text-sm font-semibold text-[#166534]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              currentUserId={user.id}
              onContactAction={onContactAction}
              onMarkReturned={onMarkReturned}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};
