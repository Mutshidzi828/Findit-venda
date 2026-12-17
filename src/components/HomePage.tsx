import React, { useMemo, useState } from 'react';
import {
  Search,
  AlertCircle,
  HandHeart,
  ArrowRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { FindItItem, PageRoute, SessionUser } from '../types';
import { sanitizeDisplayText } from '../utils/safety';
import { ItemCard } from './ItemCard';

interface HomePageProps {
  user: SessionUser;
  items: FindItItem[];
  onNavigate: (page: PageRoute) => void;
  onContactAction: (item: FindItItem) => void;
  onMarkReturned: (item: FindItItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  items,
  onNavigate,
  onContactAction,
  onMarkReturned,
  onDeleteItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const activeLost = useMemo(
    () =>
      items
        .filter((i) => i.type === 'lost' && i.status === 'active')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items]
  );

  const activeFound = useMemo(
    () =>
      items
        .filter((i) => i.type === 'found' && i.status === 'active')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter((i) => i.status === 'active')
      .filter(
        (i) =>
          i.itemName.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [items, searchQuery]);

  const returnedCount = useMemo(
    () => items.filter((i) => i.status === 'returned').length,
    [items]
  );

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Hero Section */}
      <section className="rounded-3xl border border-[#CFE2D5] bg-gradient-to-br from-[#0F3823] via-[#154D30] to-[#1A5E3B] text-white p-5 sm:p-8 lg:p-10 shadow-sm">
        <div className="max-w-3xl">
          <p className="text-sm sm:text-base font-medium text-[#FDE047]">
            Welcome, {sanitizeDisplayText(user.fullName)}
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance leading-[1.15]">
            Lost Something in Venda? Let&apos;s Find It
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#DCF2E4] leading-relaxed max-w-2xl">
            Community lost and found across Thohoyandou, Sibasa, Shayandima, UNIVEN, Malamulele, Elim, and Makhado. Report missing belongings or help return what you found.
          </p>

          {/* Big Action Buttons */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-xl">
            <button
              type="button"
              onClick={() => onNavigate('report-lost')}
              className="min-h-[56px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.99] text-[#0E2E1D] font-bold text-base sm:text-lg px-5 py-3.5 transition-all duration-150 flex items-center justify-center gap-2.5 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>I LOST Something</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report-found')}
              className="min-h-[56px] rounded-2xl bg-white hover:bg-[#ECF7F0] active:scale-[0.99] text-[#0F3823] font-bold text-base sm:text-lg px-5 py-3.5 transition-all duration-150 flex items-center justify-center gap-2.5 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <HandHeart className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>I FOUND Something</span>
            </button>
          </div>

          {/* Working Search Bar */}
          <div className="mt-6">
            <label htmlFor="home-search" className="sr-only">
              Search lost or found items across Venda
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-[#2E5941]"
                aria-hidden="true"
              />
              <input
                id="home-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, category, or place (e.g. phone, ID, UNIVEN)..."
                className="w-full min-h-[52px] rounded-2xl border border-white/40 bg-white pl-11 pr-11 text-base text-[#102A1C] placeholder:text-[#5B7A67] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#3F634D] hover:bg-[#EFF6F1]"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Unboxed community counts */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#CDE8D6] tabular-nums">
            <span>{activeLost.length} active lost reports</span>
            <span aria-hidden="true">·</span>
            <span>{activeFound.length} active found reports</span>
            <span aria-hidden="true">·</span>
            <span>{returnedCount} items returned</span>
          </div>
        </div>
      </section>

      {/* Live Search Results (shown when user types in search bar) */}
      {searchQuery.trim() ? (
        <section aria-labelledby="search-results-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="search-results-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F2E1D]"
            >
              Search Results ({searchResults.length})
            </h2>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-sm font-semibold text-[#166534] hover:underline min-h-[40px] px-2"
            >
              Clear search
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="rounded-2xl border border-[#D8E7DD] bg-white p-6 text-center">
              <p className="text-base font-semibold text-[#0F2E1D]">
                No items matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-sm text-[#435F4E]">
                Try a broader keyword like a town name (Thohoyandou, Sibasa) or category (Phone, ID, Keys).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {searchResults.map((item) => (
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
        </section>
      ) : null}

      {/* Latest Lost Section */}
      <section aria-labelledby="latest-lost-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="latest-lost-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F2E1D]"
            >
              Latest Lost
            </h2>
            <p className="text-sm text-[#435F4E]">
              Recently reported missing items in Venda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lost-items')}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#C6DDD0] bg-white hover:bg-[#EFF6F1] px-4 py-2 text-sm font-semibold text-[#166534] transition-colors whitespace-nowrap"
          >
            <span>All Lost Items</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeLost.length === 0 ? (
          <div className="rounded-2xl border border-[#D8E7DD] bg-white p-6 text-center text-sm text-[#435F4E]">
            No active lost reports right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeLost.slice(0, 3).map((item) => (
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
      </section>

      {/* Latest Found Section */}
      <section aria-labelledby="latest-found-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="latest-found-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F2E1D]"
            >
              Latest Found
            </h2>
            <p className="text-sm text-[#435F4E]">
              Items handed in or spotted by community finders.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('found-items')}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#C6DDD0] bg-white hover:bg-[#EFF6F1] px-4 py-2 text-sm font-semibold text-[#166534] transition-colors whitespace-nowrap"
          >
            <span>All Found Items</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeFound.length === 0 ? (
          <div className="rounded-2xl border border-[#D8E7DD] bg-white p-6 text-center text-sm text-[#435F4E]">
            No active found reports right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeFound.slice(0, 3).map((item) => (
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
      </section>

      {/* Community Safety Notice */}
      <section className="rounded-2xl border border-[#D8E7DD] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECF7F0] text-[#166534]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F2E1D]">
              Community Safety &amp; Privacy Rules
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#355342] leading-relaxed list-disc pl-4">
              <li>Never post full ID numbers, bank card digits, or exact home street addresses.</li>
              <li>Cover faces and ID numbers on documents before taking or uploading a photo.</li>
              <li>Finders should keep one identifying detail private so claimants can prove ownership.</li>
              <li>Meet in safe, busy public spaces such as shopping centers, campus gates, or police stations.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
