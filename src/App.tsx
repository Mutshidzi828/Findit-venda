import React, { useEffect, useState } from 'react';
import {
  Home,
  Search,
  HandHeart,
  Award,
  LogOut,
  PlusCircle,
} from 'lucide-react';
import type { FindItItem, PageRoute, SessionUser, UserAccount } from './types';
import {
  loadItems,
  loadSession,
  loadUsers,
  saveItems,
  saveSession,
  saveUsers,
  type SaveResult,
} from './utils/storage';
import { AuthScreen } from './components/AuthScreen';
import { HomePage } from './components/HomePage';
import { ReportFormPage } from './components/ReportFormPage';
import { ItemsListPage } from './components/ItemsListPage';
import { SuccessStoriesPage } from './components/SuccessStoriesPage';
import { ClaimModal } from './components/ClaimModal';
import { MarkReturnedModal } from './components/MarkReturnedModal';

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [session, setSession] = useState<SessionUser | null>(() => loadSession());
  const [items, setItems] = useState<FindItItem[]>(() => loadItems());
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');

  const [activeClaimItem, setActiveClaimItem] = useState<FindItItem | null>(null);
  const [returningItem, setReturningItem] = useState<FindItItem | null>(null);
  const [storageBanner, setStorageBanner] = useState<string>('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleLoginSuccess = (nextSession: SessionUser) => {
    saveSession(nextSession);
    setSession(nextSession);
    setCurrentPage('home');
  };

  const handleRegisterUser = (
    newUser: UserAccount
  ): { ok: boolean; error?: string } => {
    const nextUsers = [...users, newUser];
    const res = saveUsers(nextUsers);
    if (!res.ok) {
      return { ok: false, error: res.message };
    }
    setUsers(nextUsers);
    return { ok: true };
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    setCurrentPage('home');
  };

  const handleSaveNewItem = (newItem: FindItItem): SaveResult => {
    const nextItems = [newItem, ...items];
    const res = saveItems(nextItems);
    if (res.ok) {
      setItems(nextItems);
      setStorageBanner('');
    }
    return res;
  };

  const handleConfirmReturned = (itemId: string, returnNote: string) => {
    const today = new Date().toISOString().split('T')[0];
    const nextItems = items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            status: 'returned' as const,
            returnedAt: today,
            returnNote,
          }
        : item
    );
    const res = saveItems(nextItems);
    if (!res.ok) {
      setStorageBanner(res.message);
    } else {
      setItems(nextItems);
      setStorageBanner('');
      setReturningItem(null);
      setCurrentPage('success-stories');
    }
  };

  const handleDeleteItem = (itemId: string) => {
    const nextItems = items.filter((item) => item.id !== itemId);
    const res = saveItems(nextItems);
    if (!res.ok) {
      setStorageBanner(res.message);
    } else {
      setItems(nextItems);
      setStorageBanner('');
    }
  };

  if (!session) {
    return (
      <AuthScreen
        users={users}
        onLoginSuccess={handleLoginSuccess}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] text-[#102A1C] pb-20 md:pb-0">
      {/* Top Bar: strict 3-zone contract on desktop, compact 52px bar on mobile */}
      <header className="sticky top-0 z-30 border-b border-[#D8E7DD] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-3 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setCurrentPage('home')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#166534] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] rounded-lg px-1"
          >
            FindIt Venda
          </button>

          {/* Zone 2: 5 concise single-line nav links (desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#2E543E]"
          >
            <NavLink
              label="Home"
              active={currentPage === 'home'}
              onClick={() => setCurrentPage('home')}
            />
            <NavLink
              label="Lost Items"
              active={currentPage === 'lost-items'}
              onClick={() => setCurrentPage('lost-items')}
            />
            <NavLink
              label="Found Items"
              active={currentPage === 'found-items'}
              onClick={() => setCurrentPage('found-items')}
            />
            <NavLink
              label="Report"
              active={currentPage === 'report-lost' || currentPage === 'report-found'}
              onClick={() => setCurrentPage('report-lost')}
            />
            <NavLink
              label="Success Stories"
              active={currentPage === 'success-stories'}
              onClick={() => setCurrentPage('success-stories')}
            />
          </nav>

          {/* Zone 3: Single Primary Action (Log Out) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] md:min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[#C6DDD0] bg-[#F3FAF5] hover:bg-[#E4F2E8] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#113D29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto max-w-6xl px-3 sm:px-6 py-5 sm:py-8">
        {storageBanner ? (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {storageBanner}
          </div>
        ) : null}

        {currentPage === 'home' ? (
          <HomePage
            user={session}
            items={items}
            onNavigate={setCurrentPage}
            onContactAction={setActiveClaimItem}
            onMarkReturned={setReturningItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : null}

        {currentPage === 'report-lost' ? (
          <ReportFormPage
            key="report-lost"
            initialType="lost"
            user={session}
            onSaveItem={handleSaveNewItem}
            onNavigate={setCurrentPage}
          />
        ) : null}

        {currentPage === 'report-found' ? (
          <ReportFormPage
            key="report-found"
            initialType="found"
            user={session}
            onSaveItem={handleSaveNewItem}
            onNavigate={setCurrentPage}
          />
        ) : null}

        {currentPage === 'lost-items' ? (
          <ItemsListPage
            key="lost-items"
            listType="lost"
            items={items}
            user={session}
            onNavigate={setCurrentPage}
            onContactAction={setActiveClaimItem}
            onMarkReturned={setReturningItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : null}

        {currentPage === 'found-items' ? (
          <ItemsListPage
            key="found-items"
            listType="found"
            items={items}
            user={session}
            onNavigate={setCurrentPage}
            onContactAction={setActiveClaimItem}
            onMarkReturned={setReturningItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : null}

        {currentPage === 'success-stories' ? (
          <SuccessStoriesPage
            items={items}
            user={session}
            onContactAction={setActiveClaimItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : null}
      </main>

      {/* Clean Footer (desktop/scroll bottom) */}
      <footer className="border-t border-[#D8E7DD] bg-white py-6 px-4 text-center text-xs sm:text-sm text-[#4B6B58]">
        <p className="font-medium text-[#166534]">
          FindIt Venda - Lost &amp; Found · Serving Venda, Limpopo
        </p>
        <p className="mt-1">
          Local browser demo storage · Always verify ownership before handing over items.
        </p>
      </footer>

      {/* Mobile Bottom Tab Bar (56px height: together with 56px top header stays <= 15% on mobile) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#D8E7DD] bg-white/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          <MobileTab
            label="Home"
            icon={Home}
            active={currentPage === 'home'}
            onClick={() => setCurrentPage('home')}
          />
          <MobileTab
            label="Lost"
            icon={Search}
            active={currentPage === 'lost-items'}
            onClick={() => setCurrentPage('lost-items')}
          />
          <MobileTab
            label="Report"
            icon={PlusCircle}
            active={currentPage === 'report-lost' || currentPage === 'report-found'}
            onClick={() => setCurrentPage('report-lost')}
          />
          <MobileTab
            label="Found"
            icon={HandHeart}
            active={currentPage === 'found-items'}
            onClick={() => setCurrentPage('found-items')}
          />
          <MobileTab
            label="Stories"
            icon={Award}
            active={currentPage === 'success-stories'}
            onClick={() => setCurrentPage('success-stories')}
          />
        </div>
      </nav>

      {/* Verification & Return Modals */}
      <ClaimModal
        item={activeClaimItem}
        onClose={() => setActiveClaimItem(null)}
      />

      <MarkReturnedModal
        item={returningItem}
        onClose={() => setReturningItem(null)}
        onConfirm={handleConfirmReturned}
      />
    </div>
  );
}

interface NavLinkProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavLink: React.FC<NavLinkProps> = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] rounded-t ${
      active
        ? 'border-[#166534] text-[#0F2E1D]'
        : 'border-transparent hover:border-[#A7CCB5] hover:text-[#0F2E1D]'
    }`}
  >
    {label}
  </button>
);

interface MobileTabProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  onClick: () => void;
}

const MobileTab: React.FC<MobileTabProps> = ({
  label,
  icon: Icon,
  active,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`h-full flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
      active ? 'text-[#166534] font-bold' : 'text-[#4B6B58] font-medium'
    }`}
  >
    <Icon className="h-5 w-5" aria-hidden="true" />
    <span className="text-[10px] leading-none whitespace-nowrap">{label}</span>
  </button>
);
