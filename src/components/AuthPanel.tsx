import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogIn, LogOut, Loader2, User as UserIcon } from 'lucide-react';

export function AuthPanel() {
  const { user, role, isAdmin, loading, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setLocalError(null);

    try {
      await login(email, password);
      setPassword('');
      setIsOpen(false);
    } catch (err: any) {
      setLocalError(err?.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    try {
      await logout();
      setIsOpen(false);
    } catch (err: any) {
      setLocalError(err?.message || 'Logout failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-lg border border-[#2A2F3D] bg-[#151922]">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
        <span className="font-mono text-[11px]">Connecting...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative">
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-1.5 cursor-pointer rounded-lg border border-amber-500/30 bg-[#151922] hover:bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition-all shadow-sm"
        >
          <LogIn className="w-3.5 h-3.5 text-amber-400" />
          <span>Admin / Artisan Login</span>
        </button>

        {isOpen && typeof document !== 'undefined' && createPortal(
          <div 
            className="fixed inset-0 z-[9999] w-screen h-screen bg-black/60 backdrop-blur-sm flex items-start justify-end p-4 pt-24 animate-fade-in" 
            style={{ margin: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleLogin}
              className="w-84 max-w-[90vw] rounded-2xl border border-amber-500/40 bg-[#11151D] p-5 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-[#2A2F3D] pb-2.5">
                <div className="flex items-center gap-2 text-amber-300">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider">
                    KalaSetu PostgreSQL Auth
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-slate-400">
                Sign in with an authenticated administrator or registered artisan account.
              </p>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@kalasetu.gov.in"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-[#2A2F3D] bg-[#0B0D12] px-3 py-2 text-xs text-white focus:border-amber-500/60 outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-[#2A2F3D] bg-[#0B0D12] px-3 py-2 text-xs text-white focus:border-amber-500/60 outline-none"
                />
              </div>

              {localError && (
                <p className="text-[11px] text-rose-400 bg-rose-950/40 border border-rose-500/30 p-2 rounded-lg">
                  {localError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-2 text-xs font-bold font-mono text-black transition-all disabled:opacity-50 shadow-md shadow-amber-500/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In to Supabase</span>
                )}
              </button>
            </form>
          </div>,
          document.body
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-[#151922] border border-[#2A2F3D] rounded-xl px-2.5 py-1">
      <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
        <UserIcon className="w-3.5 h-3.5" />
      </div>

      <div className="text-left">
        <p className="max-w-[140px] truncate text-xs font-semibold text-slate-200">
          {user.email}
        </p>
        <div className="flex items-center gap-1.5">
          <span className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.2 rounded ${
            isAdmin
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }`}>
            {role?.role ?? 'User'}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isSubmitting}
        title="Sign Out"
        className="ml-1 p-1.5 rounded-lg border border-[#2A2F3D] bg-[#0B0D12] text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-all disabled:opacity-50"
      >
        <LogOut className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
