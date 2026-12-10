// src/App.tsx
import React, { useState } from 'react';
import { apiRequest, UserSession } from './api/client';
import { StandScannerPage } from './pages/StandScannerPage';
import { ExhibitorPortalPage } from './pages/ExhibitorPortalPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import {
  QrCode,
  LayoutDashboard,
  BarChart2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

const EvventiaLogo: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'sm' }) => {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl tracking-[0.22em]'
      : 'text-sm tracking-[0.18em]';

  return (
    <span
      aria-label="EVVENTIA"
      className={`font-black uppercase select-none inline-flex items-center leading-none text-arcade-text ${sizeClass}`}
    >
      E<span className="text-arcade-accent">VV</span>ENTIA
    </span>
  );
};

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = sessionStorage.getItem('arcade_user');
    return saved ? (JSON.parse(saved) as UserSession) : null;
  });

  const [username, setUsername] = useState('stand.a01@arcade.it');
  const [password, setPassword] = useState('Arcade2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'scanner' | 'exhibitor' | 'staff'>('scanner');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const session = await apiRequest<UserSession>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      sessionStorage.setItem('arcade_user', JSON.stringify(session));
      setUser(session);
      setActiveTab(session.ruolo === 'ESPOSITORE' ? 'scanner' : 'staff');
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 401 || status === 403) {
        setLoginError('Email o password errate. Verifica i dati e riprova.');
      } else {
        setLoginError(err instanceof Error ? err.message : 'Email o password errate.');
      }
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('arcade_user');
    setUser(null);
  };

  const selectDemoAccount = (demoEmail: string) => {
    setUsername(demoEmail);
    setPassword('Arcade2026!');
    setLoginError(null);
  };

  if (!user) {
    const inputBorderClass = loginError
      ? 'border-2 border-rose-500 focus:border-rose-500'
      : 'border border-arcade-border focus:border-arcade-accent';

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-arcade-deep text-arcade-text">
        <div className="w-full max-w-sm bg-arcade-navy border border-arcade-primary/60 rounded-3xl p-6 space-y-5 shadow-2xl shadow-black/60">
          <div className="text-center space-y-2">
            <div className="text-center space-y-2">
            <div className="py-1 flex justify-center">
              <EvventiaLogo size="lg" />
            </div>
            <hr className="border-arcade-border my-2" />
            
          </div>
            <h1 className="text-xl font-bold tracking-tight text-arcade-text">ARCADE Milano 2026</h1>
            <p className="text-xs text-arcade-muted">Portale Operativo Fiera & Controllo Stand</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs text-arcade-muted mb-1">Email Operatore</label>
              <input
                type="email"
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                className={`w-full bg-arcade-deep text-arcade-text rounded-xl px-3 py-2.5 text-sm focus:outline-none transition-colors ${inputBorderClass}`}
              />
            </div>

            <div>
              <label className="block text-xs text-arcade-muted mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  className={`w-full bg-arcade-deep text-arcade-text rounded-xl pl-3 pr-10 py-2.5 text-sm focus:outline-none transition-colors ${inputBorderClass}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-arcade-muted hover:text-arcade-text transition"
                  title={showPassword ? 'Nascondi password' : 'Mostra password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs font-medium px-3 py-2.5 rounded-xl"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-arcade-primary hover:bg-arcade-primary-hover text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-md shadow-arcade-primary/25"
            >
              Accedi
            </button>
          </form>

          {/* Selettore rapido account demo */}
          <div className="pt-3 border-t border-arcade-border space-y-1.5">
            <p className="text-[11px] text-arcade-muted text-center">Shortcut Account Demo</p>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => selectDemoAccount('stand.a01@arcade.it')}
                className="bg-arcade-deep hover:bg-arcade-navy-light text-arcade-text border border-arcade-border py-1.5 rounded-lg transition-colors"
              >
                Stand P1-A01
              </button>
              <button
                type="button"
                onClick={() => selectDemoAccount('staff@arcade.it')}
                className="bg-arcade-deep hover:bg-arcade-navy-light text-arcade-text border border-arcade-border py-1.5 rounded-lg transition-colors"
              >
                Staff Live
              </button>
              <button
                type="button"
                onClick={() => selectDemoAccount('direzione@arcade.it')}
                className="bg-arcade-deep hover:bg-arcade-navy-light text-arcade-text border border-arcade-border py-1.5 rounded-lg transition-colors"
              >
                Direzione
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-arcade-deep text-arcade-text">
      {/* Header */}
      <header className="bg-arcade-navy/95 backdrop-blur border-b border-arcade-border px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <EvventiaLogo size="sm" />
          <span className="h-6 w-px bg-arcade-border shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <span className="font-bold text-sm text-arcade-accent tracking-wide block leading-tight">
              ARCADE 2026
            </span>
            <p className="text-[11px] text-arcade-muted truncate">
              {user.nomeVisualizzato} ({user.ruolo})
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="px-[18px] py-2.5 text-xs font-medium text-arcade-muted hover:text-rose-300 hover:border-rose-500/50 hover:bg-rose-950/40 rounded-xl bg-arcade-deep border border-arcade-border transition-colors shrink-0"
        >
          Termina sessione
        </button>
      </header>

      {/* Contenuto Principale */}
      <main className="flex-1 p-4 pb-24">
        {activeTab === 'scanner' && <StandScannerPage user={user} />}
        {activeTab === 'exhibitor' && <ExhibitorPortalPage user={user} />}
        {activeTab === 'staff' && user.ruolo !== 'ESPOSITORE' && <StaffDashboardPage />}
      </main>

      {/* Bottom Navigation Mobile-First */}
      <nav className="fixed bottom-0 inset-x-0 bg-arcade-navy border-t border-arcade-border p-1.5 flex items-stretch gap-1 z-10">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs py-2 rounded-xl transition-colors ${
            activeTab === 'scanner'
              ? 'bg-arcade-deep border border-arcade-accent/60 text-arcade-accent font-semibold'
              : 'border border-transparent text-arcade-muted hover:text-arcade-text hover:bg-arcade-navy-light/50'
          }`}
        >
          <QrCode className="w-5 h-5" />
          Scanner Stand
        </button>

        <button
          onClick={() => setActiveTab('exhibitor')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs py-2 rounded-xl transition-colors ${
            activeTab === 'exhibitor'
              ? 'bg-arcade-deep border border-arcade-accent/60 text-arcade-accent font-semibold'
              : 'border border-transparent text-arcade-muted hover:text-arcade-text hover:bg-arcade-navy-light/50'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          Portale Stand
        </button>

        {user.ruolo !== 'ESPOSITORE' && (
          <button
            onClick={() => setActiveTab('staff')}
            className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs py-2 rounded-xl transition-colors ${
              activeTab === 'staff'
                ? 'bg-arcade-deep border border-arcade-accent/60 text-arcade-accent font-semibold'
                : 'border border-transparent text-arcade-muted hover:text-arcade-text hover:bg-arcade-navy-light/50'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            Cruscotto Live
          </button>
        )}
      </nav>
    </div>
  );
}