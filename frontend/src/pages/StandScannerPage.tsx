import React, { useState } from 'react';
import { apiRequest, UserSession, ValidateQrResponse } from '../api/client';
import { QrScannerWidget } from '../components/QrScannerWidget';
import { ShieldAlert, CheckCircle2, UserPlus, AlertTriangle } from 'lucide-react';

interface Props {
  user: UserSession;
}

export const StandScannerPage: React.FC<Props> = ({ user }) => {
  const [overrideStand, setOverrideStand] = useState(user.codiceStand || 'P1-A01');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<ValidateQrResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Campi form lead (solo per adulti)
  const [email, setEmail] = useState('');
  const [interesse, setInteresse] = useState('Hardware & Gaming PC');
  const [consenso, setConsenso] = useState(true);
  const [leadSavedMsg, setLeadSavedMsg] = useState<string | null>(null);

  const handleValidateTicket = async (ticketId: string) => {
    setLoading(true);
    setErrorMsg(null);
    setLeadSavedMsg(null);
    setScanResult(null);

    try {
      const res = await apiRequest<ValidateQrResponse>('/scan/validate', {
        method: 'POST',
        body: JSON.stringify({
          ticketId,
          overrideCodiceStand: user.ruolo === 'ESPOSITORE' ? null : overrideStand,
        }),
      });
      setScanResult(res);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Errore durante la validazione.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanResult || scanResult.minorBlocked) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      await apiRequest('/scan/lead', {
        method: 'POST',
        body: JSON.stringify({
          ticketId: scanResult.ticketId,
          email,
          interesse,
          consensoMarketing: consenso,
          overrideCodiceStand: user.ruolo === 'ESPOSITORE' ? null : overrideStand,
        }),
      });
      setLeadSavedMsg(`Contatto ${email} salvato correttamente per lo stand ${scanResult.codiceStand}!`);
      setEmail('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Errore nel salvataggio contatto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      {/* Intestazione Stand attivo */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">Postazione Operativa</p>
          <p className="font-bold text-indigo-400 text-lg">
            Stand {user.ruolo === 'ESPOSITORE' ? user.codiceStand : overrideStand}
          </p>
        </div>
        {user.ruolo !== 'ESPOSITORE' && (
          <select
            value={overrideStand}
            onChange={(e) => setOverrideStand(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
          >
            <option value="P1-A01">Simula P1-A01 (ESP001)</option>
            <option value="P1-A02">Simula P1-A02 (ESP002)</option>
          </select>
        )}
      </div>

      <QrScannerWidget onScanSuccess={handleValidateTicket} loading={loading} />

      {/* Errore / Anomalia intercettata */}
      {errorMsg && (
        <div className="bg-rose-950/60 border border-rose-700 text-rose-200 p-4 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-sm">{errorMsg}</div>
        </div>
      )}

      {/* Risultato Validazione QR */}
      {scanResult && (
        <div
          className={`border rounded-2xl p-4 space-y-3 ${
            scanResult.minorBlocked
              ? 'bg-amber-950/50 border-amber-600/70'
              : 'bg-emerald-950/40 border-emerald-700/70'
          }`}
        >
          <div className="flex items-start gap-3">
            {scanResult.minorBlocked ? (
              <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm">{scanResult.ticketId}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    scanResult.minorBlocked
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {scanResult.displayCategoria}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{scanResult.message}</p>
            </div>
          </div>

          {/* Form raccolta lead mostrato SOLO se visitatore adulto */}
          {!scanResult.minorBlocked && (
            <form onSubmit={handleSaveLead} className="pt-3 border-t border-emerald-800/50 space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/70 p-2.5 rounded-xl">
                <div>
                  <span className="text-slate-400">Fascia Età (da DB):</span>{' '}
                  <strong className="text-slate-100">{scanResult.fasciaEta}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Provincia (da DB):</span>{' '}
                  <strong className="text-slate-100">{scanResult.provincia}</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Email Visitatore *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="visitatore@email.it"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Area di Interesse</label>
                <select
                  value={interesse}
                  onChange={(e) => setInteresse(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
                >
                  <option>Hardware & Gaming PC</option>
                  <option>Esports & Tornei</option>
                  <option>Indie Games</option>
                  <option>Retrogaming & Collezionismo</option>
                  <option>Cosplay & Merchandising</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={consenso}
                  onChange={(e) => setConsenso(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700"
                />
                Consenso marketing esplicito GDPR raccolto
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Salva Contatto in Rubrica Stand
              </button>
            </form>
          )}

          {leadSavedMsg && (
            <div className="text-xs bg-emerald-500/20 text-emerald-200 p-2.5 rounded-xl font-medium">
              {leadSavedMsg}
            </div>
          )}
        </div>
      )}
    </div>
  );
};