// src/pages/StaffDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { Play, Activity, AlertOctagon, BarChart3 } from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      const res = await apiRequest<Record<string, unknown>>('/staff/dashboard');
      setDashboard(res);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Errore nel caricamento del cruscotto direzione');
    }
  };

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 6000);
    return () => clearInterval(timer);
  }, []);

  const triggerSimulation = async () => {
    setSimulating(true);
    setSimFeedback(null);
    try {
      const res = await apiRequest<Record<string, unknown>>('/simulator/run?events=15', {
        method: 'POST',
      });
      setSimFeedback(
        `Simulati +${res.passaggiTornelliGenerati} tornelli, +${res.visiteStandGenerate} visite stand e intercettate ${res.anomalieIntercettateELoggate} anomalie.`
      );
      await loadDashboard();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Errore durante la simulazione');
    } finally {
      setSimulating(false);
    }
  };

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-8 bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs p-4 rounded-2xl">
        {error}
      </div>
    );
  }

  if (!dashboard) {
    return <div className="text-center py-10 text-arcade-muted">Caricamento cruscotto direzione...</div>;
  }

  const livePad = (dashboard.presenzeLiveOggi as Array<Record<string, unknown>>) || [];
  const biglietteria = (dashboard.biglietteriaEdizioni as Array<Record<string, unknown>>) || [];
  const anomalie = (dashboard.ultimeAnomalie as Array<Record<string, unknown>>) || [];

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Pannello Simulatore Demo */}
      <div className="bg-gradient-to-r from-arcade-navy to-arcade-deep border border-arcade-primary/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2 text-arcade-accent">
            <Activity className="w-5 h-5" />
            Cruscotto Live & Simulatore Fiera
          </h2>
          <p className="text-xs text-arcade-muted mt-0.5">
            Genera flussi ai tornelli P1/P2/P3, scansioni agli stand e anomalie dati in tempo reale.
          </p>
        </div>
        <button
          onClick={triggerSimulation}
          disabled={simulating}
          className="bg-arcade-primary hover:bg-arcade-primary-hover disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition"
        >
          <Play className="w-4 h-4" />
          {simulating ? 'Simulazione...' : 'Simula +15 Letture Live'}
        </button>
      </div>

      {simFeedback && (
        <div className="bg-arcade-accent/15 border border-arcade-accent/50 text-arcade-text text-xs p-3 rounded-xl">
          {simFeedback}
        </div>
      )}

      {/* Affluenza Live Oggi per Padiglione */}
      <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-arcade-text mb-3">Affluenza Live Odierna per Padiglione</h3>
        {livePad.length === 0 ? (
          <p className="text-xs text-arcade-muted">
            Nessun passaggio registrato oggi. Premi "Simula +15 Letture Live" per avviare il flusso.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {livePad.map((p) => (
              <div key={String(p.padiglione)} className="bg-arcade-deep border border-arcade-border p-3 rounded-xl">
                <p className="text-xs text-arcade-muted">Padiglione {String(p.padiglione)}</p>
                <p className="text-xl font-bold text-arcade-primary mt-1">{String(p.ingressi_live)}</p>
                <p className="text-[11px] text-arcade-muted/75">passaggi validati</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Storico Edizioni da Vista KPI SQL */}
      <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4 overflow-x-auto">
        <h3 className="text-sm font-semibold text-arcade-text mb-3 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-arcade-accent" />
          Confronto Edizioni (Vista SQL vw_kpi_biglietteria_edizione)
        </h3>
        <table className="w-full text-xs text-left">
          <thead className="text-arcade-muted border-b border-arcade-border">
            <tr>
              <th className="py-2">Edizione</th>
              <th className="py-2">Biglietti Venduti</th>
              <th className="py-2">Partecipanti</th>
              <th className="py-2">Ricavi (€)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-arcade-border/60">
            {biglietteria.map((row, idx) => (
              <tr key={idx}>
                <td className="py-2 font-bold text-arcade-text">{String(row.edizione)}</td>
                <td className="py-2 text-arcade-text">{String(row.totale_biglietti ?? '-')}</td>
                <td className="py-2 text-arcade-text">{String(row.totale_persone_coperte ?? '-')}</td>
                <td className="py-2 text-arcade-accent font-semibold">€ {String(row.fatturato_totale_eur ?? '-')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Registro Anomalie Intercettate */}
      <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-amber-400">
          <AlertOctagon className="w-4 h-4" />
          Registro Anomalie Intercettate ({anomalie.length})
        </h3>
        {anomalie.length === 0 ? (
          <p className="text-xs text-arcade-muted">Nessuna anomalia rilevata.</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {anomalie.map((a) => (
              <div key={String(a.id)} className="bg-arcade-deep border border-amber-500/30 p-2.5 rounded-xl text-xs">
                <div className="flex items-center justify-between font-semibold text-amber-300">
                  <span>{String(a.tipoAnomalia)}</span>
                  <span className="font-mono text-[11px] bg-amber-500/15 px-2 py-0.5 rounded">
                    {String(a.azioneIntrapresa)}
                  </span>
                </div>
                <p className="text-arcade-text mt-1">{String(a.descrizione)}</p>
                <p className="text-arcade-muted text-[11px] mt-0.5">
                  Sorgente: {String(a.sorgente)} • Valore: {String(a.valoreRilevato)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};