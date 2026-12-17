import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldAlert, User, ArrowRight } from 'lucide-react';
import type { SessionUser, UserAccount } from '../types';

interface AuthScreenProps {
  users: UserAccount[];
  onLoginSuccess: (session: SessionUser) => void;
  onRegisterUser: (newUser: UserAccount) => { ok: boolean; error?: string };
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  users,
  onLoginSuccess,
  onRegisterUser,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [backdropFailed, setBackdropFailed] = useState(false);

  const handleModeChange = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanIdentifier = email.trim().toLowerCase();
    if (!cleanIdentifier || !password) {
      setError('Please enter both your email (or name) and password.');
      return;
    }

    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === cleanIdentifier ||
          u.fullName.toLowerCase() === cleanIdentifier) &&
        u.password === password
    );

    if (!matched) {
      setError('No matching account found. Check your details or sign up as a new user.');
      return;
    }

    onLoginSuccess({
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
    });
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Please choose a demo password with at least 4 characters.');
      return;
    }

    const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      setError('An account with this email already exists. Please log in instead.');
      return;
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fullName: cleanName,
      email: cleanEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    const result = onRegisterUser(newUser);
    if (!result.ok) {
      setError(result.error || 'Could not create account.');
      return;
    }

    onLoginSuccess({
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
    });
  };

  const handleDemoQuickLogin = () => {
    setError('');
    const demoUser = users.find((u) => u.id === 'demo-user-1') || users[0];
    if (demoUser) {
      onLoginSuccess({
        id: demoUser.id,
        fullName: demoUser.fullName,
        email: demoUser.email,
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-3 py-8 sm:px-6 overflow-hidden bg-[#0A2617]">
      {/* Venda atmospheric landscape backdrop */}
      {!backdropFailed ? (
        <img
          src="/src/assets/images/venda_hills_backdrop_1797273297802.jpg"
          alt="Green hills and valleys of Venda, Limpopo"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 h-full w-full object-cover scale-105"
        />
      ) : null}

      {/* Deep emerald glass contrast scrim so frosted text stays ultra-legible */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#071E12]/65 via-[#0E3620]/50 to-[#061A0F]/75"
      />

      {/* Luminous liquid-light refraction shapes behind the glass panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full bg-[#FACC15]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#22C55E]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#86EFAC]/25 blur-3xl"
      />

      <main className="relative z-10 w-full max-w-md">
        <div className="liquid-glass overflow-hidden rounded-[28px] p-5 sm:p-8 text-white">
          {/* Specular curved glass highlight sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/25 via-white/5 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/15 blur-2xl"
          />

          <div className="relative z-10">
            <div className="text-center mb-6">
              <p className="text-xs font-semibold tracking-wide text-[#FDE047] mb-1.5">
                FindIt Venda · Limpopo Community
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance leading-tight drop-shadow-sm">
                Welcome to FindIt Venda
              </h1>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">
                Reuniting lost IDs, phones, school cards, keys, wallets, bags, and pets across Venda.
              </p>
            </div>

            {/* Liquid Glass Mode Toggle */}
            <div
              role="tablist"
              aria-label="Account access"
              className="liquid-glass-subtle grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 mb-5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => handleModeChange('login')}
                className={`min-h-[44px] rounded-xl text-sm font-bold transition-all duration-150 whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#0E2E1D] shadow-md'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => handleModeChange('signup')}
                className={`min-h-[44px] rounded-xl text-sm font-bold transition-all duration-150 whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-white text-[#0E2E1D] shadow-md'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Frosted Demo Password Warning */}
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#FDE047]/45 bg-[#FACC15]/18 backdrop-blur-md px-3.5 py-3 text-xs text-[#FEF9C3]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#FDE047]" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-white">Demo Notice:</strong> Your account is saved only in this browser&apos;s local storage.{' '}
                <span className="font-semibold text-white">Do not use a real password.</span>
              </p>
            </div>

            {error ? (
              <div
                role="alert"
                className="mb-4 rounded-2xl border border-red-300/60 bg-red-950/65 backdrop-blur-md px-3.5 py-2.5 text-sm text-red-100"
              >
                {error}
              </div>
            ) : null}

            <form onSubmit={mode === 'login' ? handleLogin : handleSignUp} className="space-y-4">
              {mode === 'signup' ? (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-sm font-semibold text-white/95 mb-1.5 tracking-wide"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/75"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tshilidzi Mulaudzi"
                      className="liquid-glass-input w-full min-h-[48px] rounded-xl pl-10 pr-4 text-base text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/70"
                    />
                  </div>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-semibold text-white/95 mb-1.5 tracking-wide"
                >
                  {mode === 'login' ? 'Email or Full Name' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/75"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type={mode === 'signup' ? 'email' : 'text'}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="liquid-glass-input w-full min-h-[48px] rounded-xl pl-10 pr-4 text-base text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/70"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-white/95 mb-1.5 tracking-wide"
                >
                  Demo Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/75"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Create a simple demo password' : 'Enter your password'}
                    className="liquid-glass-input w-full min-h-[48px] rounded-xl pl-10 pr-12 text-base text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-white/80 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[52px] rounded-xl bg-[#FACC15] hover:bg-[#FDE047] active:scale-[0.99] text-[#0E2E1D] font-bold text-base shadow-lg shadow-black/25 transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2E1D]"
              >
                <span>{mode === 'login' ? 'Log In to FindIt Venda' : 'Create Account'}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>

            {mode === 'login' ? (
              <div className="mt-5 pt-4 border-t border-white/20 text-center">
                <p className="text-xs text-white/80 mb-2.5">
                  Want to explore right away?
                </p>
                <button
                  type="button"
                  onClick={handleDemoQuickLogin}
                  className="liquid-glass-subtle w-full min-h-[44px] rounded-xl hover:bg-white/25 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  Continue as Demo Resident (Mulalo)
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
};
