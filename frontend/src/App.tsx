import React, { useState } from 'react';
import { apiRequest, UserSession } from './api/client';
import { StandScannerPage } from './pages/StandScannerPage';
import { ExhibitorPortalPage } from './pages/ExhibitorPortalPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import {
  QrCode,
  LayoutDashboard,
  BarChart2,
  Gamepad2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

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
      : 'border border-slate-800 focus:border-indigo-500';

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
        <div className="w-full max-w-sm bg-slate-900 border border-indigo-600 rounded-3xl p-6 space-y-5 shadow-2xl">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/40 rounded-2xl flex items-center justify-center mx-auto mb-2">
              <Gamepad2 className="w-6 h-6 text-indigo-400" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ARCADE Milano 2026</h1>
            <p className="text-xs text-slate-400">Portale Operativo Fiera & Controllo Stand</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Email Operatore</label>
              <input
                type="email"
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                className={`w-full bg-slate-950 rounded-xl px-3 py-2.5 text-sm focus:outline-none transition-colors ${inputBorderClass}`}
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  className={`w-full bg-slate-950 rounded-xl pl-3 pr-10 py-2.5 text-sm focus:outline-none transition-colors ${inputBorderClass}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition"
                  title={showPassword ? 'Nascondi password' : 'Mostra password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 bg-rose-950/60 border border-rose-500/40 text-rose-400 text-xs font-medium px-3 py-2.5 rounded-xl"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              Accedi
            </button>
          </form>

          {/* Selettore rapido account demo */}
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            <p className="text-[11px] text-slate-500 text-center">Shortcut Account Demo</p>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => selectDemoAccount('stand.a01@arcade.it')}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg"
              >
                Stand P1-A01
              </button>
              <button
                type="button"
                onClick={() => selectDemoAccount('staff@arcade.it')}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg"
              >
                Staff Live
              </button>
              <button
                type="button"
                onClick={() => selectDemoAccount('direzione@arcade.it')}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg"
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
    <div className="min-h-screen flex flex-col bg-slate-950">
      {/* Header */}
      <header className="bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div>
          <span className="font-bold text-sm text-indigo-400">ARCADE 2026</span>
          <p className="text-[11px] text-slate-400">
            {user.nomeVisualizzato} ({user.ruolo})
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-[18px] py-3 text-xs font-medium text-slate-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-950/30 rounded-xl bg-slate-950 border border-slate-800 transition-colors"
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
      <nav className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 p-1 flex items-stretch gap-1">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs py-2 rounded-xl transition-colors ${
            activeTab === 'scanner'
              ? 'bg-slate-800/90 border border-indigo-500/30 text-indigo-300 font-semibold'
              : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <QrCode className="w-5 h-5" />
          Scanner Stand
        </button>

        <button
          onClick={() => setActiveTab('exhibitor')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 text-xs py-2 rounded-xl transition-colors ${
            activeTab === 'exhibitor'
              ? 'bg-slate-800/90 border border-indigo-500/30 text-indigo-300 font-semibold'
              : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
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
                ? 'bg-slate-800/90 border border-indigo-500/30 text-indigo-300 font-semibold'
                : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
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