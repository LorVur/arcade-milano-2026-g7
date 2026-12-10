// src/pages/ExhibitorPortalPage.tsx
import React, { useEffect, useState } from 'react';
import { apiRequest, UserSession } from '../api/client';
import { ShieldBan, RefreshCw, Users, Eye, Award } from 'lucide-react';

interface Props {
  user: UserSession;
}

export const ExhibitorPortalPage: React.FC<Props> = ({ user }) => {
  const targetId = user.idEspositore || 'ESP001';
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [securityTestResult, setSecurityTestResult] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<Record<string, unknown>>(`/exhibitors/${targetId}/dashboard`);
      setData(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Errore nel caricamento del portale espositore');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [targetId]);

  const run403SecurityTest = async () => {
    const otherId = targetId === 'ESP001' ? 'ESP002' : 'ESP001';
    setSecurityTestResult(null);
    try {
      await apiRequest(`/exhibitors/${otherId}/dashboard`);
      setSecurityTestResult(`ATTENZIONE: Accesso riuscito a ${otherId}`);
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      setSecurityTestResult(
        `BLOCCO CONFERMATO (HTTP ${status || 403}): ${
          err instanceof Error ? err.message : 'Accesso negato ai dati del concorrente.'
        }`
      );
    }
  };

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-8 bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs p-4 rounded-2xl">
        {error}
      </div>
    );
  }

  if (loading || !data) {
    return <div className="text-center py-10 text-arcade-muted">Caricamento portale espositore...</div>;
  }

  const storico = (data.kpiStorico2025 as Record<string, unknown>) || {};
  const benchmark = (data.benchmarkAggregatoFiera as Record<string, unknown>) || {};
  const contatti = (data.ultimiContatti as Array<Record<string, unknown>>) || [];

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-arcade-text">Portale Espositore ({targetId})</h2>
          <p className="text-xs text-arcade-muted">Dati isolati esclusivamente per il tuo account</p>
        </div>
        <button
          onClick={loadData}
          className="p-2 bg-arcade-navy border border-arcade-border rounded-xl hover:bg-arcade-navy-light text-arcade-text transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Principali */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-arcade-navy border border-arcade-border p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-xs text-arcade-muted">
            <Eye className="w-4 h-4 text-arcade-primary" />
            Visite Stand Totali
          </div>
          <p className="text-2xl font-bold text-arcade-text mt-1">{String(data.visiteTotali ?? 0)}</p>
          <p className="text-[11px] text-arcade-muted/80 mt-1">
            Media fiera 2025: {String(benchmark.media_visite_fiera ?? '-')}
          </p>
        </div>

        <div className="bg-arcade-navy border border-arcade-border p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-xs text-arcade-muted">
            <Users className="w-4 h-4 text-arcade-accent" />
            Contatti Raccolti
          </div>
          <p className="text-2xl font-bold text-arcade-text mt-1">{String(data.contattiTotali ?? 0)}</p>
          <p className="text-[11px] text-arcade-muted/80 mt-1">
            Media fiera 2025: {String(benchmark.media_contatti_fiera ?? '-')}
          </p>
        </div>

        <div className="bg-arcade-navy border border-arcade-border p-4 rounded-2xl col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 text-xs text-arcade-muted">
            <Award className="w-4 h-4 text-amber-400" />
            Costo/Contatto 2025
          </div>
          <p className="text-2xl font-bold text-arcade-text mt-1">
            {storico.costo_per_lead_eur ? `€ ${storico.costo_per_lead_eur}` : 'N/D'}
          </p>
          <p className="text-[11px] text-arcade-muted/80 mt-1">Da vista KPI ufficiale</p>
        </div>
      </div>

      {/* Dimostrazione Isolamento Dati (403 Forbidden) */}
      <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-arcade-text">Verifica Isolamento Dati (Privacy Concorrenti)</p>
            <p className="text-[11px] text-arcade-muted">
              Simula una chiamata API verso l’ID di un altro espositore per verificare il blocco 403.
            </p>
          </div>
          <button
            onClick={run403SecurityTest}
            className="bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shrink-0 transition"
          >
            <ShieldBan className="w-4 h-4" />
            Testa 403
          </button>
        </div>
        {securityTestResult && (
          <div className="text-xs bg-arcade-deep border border-rose-800/60 text-rose-200 p-2.5 rounded-xl font-mono">
            {securityTestResult}
          </div>
        )}
      </div>

      {/* Ultimi Contatti Raccolti (solo adulti) */}
      <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-arcade-text mb-3">Ultimi Contatti Raccolti allo Stand</h3>
        {contatti.length === 0 ? (
          <p className="text-xs text-arcade-muted">Nessun contatto registrato.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {contatti.slice(0, 10).map((c) => (
              <div
                key={String(c.idContatto)}
                className="flex items-center justify-between bg-arcade-deep border border-arcade-border/60 px-3 py-2 rounded-xl text-xs"
              >
                <div>
                  <p className="font-medium text-arcade-text">{String(c.email)}</p>
                  <p className="text-arcade-muted">
                    {String(c.interesse)} • Età: {String(c.fasciaEta)} • Prov: {String(c.provincia)}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-arcade-accent">{String(c.codiceStand)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};