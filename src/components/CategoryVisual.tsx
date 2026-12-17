import React from 'react';
import {
  CreditCard,
  Smartphone,
  GraduationCap,
  KeyRound,
  Wallet,
  Backpack,
  PawPrint,
  Package,
} from 'lucide-react';
import type { ItemCategory } from '../types';

interface CategoryVisualProps {
  category: ItemCategory;
  itemName: string;
}

export const CategoryVisual: React.FC<CategoryVisualProps> = ({ category, itemName }) => {
  const Icon = getCategoryIcon(category);

  return (
    <div
      className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#ECF7F0] via-[#F7FBF8] to-[#FEF9DB] p-4 text-center select-none"
      role="img"
      aria-label={`${category}: ${itemName}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#166534]/10 text-[#166534] border border-[#166534]/15 mb-2">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <span className="text-xs font-semibold text-[#2E543E]">{category}</span>
    </div>
  );
};

export function getCategoryIcon(category: ItemCategory) {
  switch (category) {
    case 'ID':
      return CreditCard;
    case 'Phone':
      return Smartphone;
    case 'School Card':
      return GraduationCap;
    case 'Keys':
      return KeyRound;
    case 'Wallet':
      return Wallet;
    case 'Bag':
      return Backpack;
    case 'Dog':
      return PawPrint;
    case 'Other':
    default:
      return Package;
  }
}
