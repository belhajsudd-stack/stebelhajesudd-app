import React, { useState } from 'react';
import { Sparkles, Send, RefreshCw, AlertCircle } from 'lucide-react';
import { useApp } from '../store';

export const AiInsightsPanel: React.FC = () => {
  const { state, t } = useApp();
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const quickPrompts = [
    {
      label: t('Prévoir ruptures', 'توقع نفاذ الستوك'),
      query: 'Analyse le stock actuel magasin + dépôt et prédis quelles huiles risquent la rupture cette semaine.',
    },
    {
      label: t('Clients à relancer', 'الزبناء لي خصهم اتصال'),
      query: 'Liste les clients proches du plafond de crédit ou avec dettes anciennes à relancer en priorité.',
    },
    {
      label: t('Optimiser marges', 'تحسين الأرباح'),
      query: 'Suggère les meilleurs ajustements de prix et packs promotionnels pour protéger la marge.',
    },
    {
      label: t('Résumé du jour', 'ملخص اليوم'),
      query: 'Fais un résumé exécutif rapide des ventes, profit net, commandes et actions urgentes du jour.',
    },
  ];

  const askAi = async (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q || loading) return;
    setLoading(true);
    setError('');
    setReply('');
    try {
      const context = {
        produits: state.products.map((p) => ({
          nom: `${p.name} ${p.size}`,
          achat: p.purchasePrice,
          vente: p.salePrice,
          stock: p.stockShop + p.stockWarehouse,
          vendusCeMois: p.soldThisMonth,
        })),
        ventesTotalDH: state.sales.reduce((a, b) => a + b.total, 0),
        profitBrutDH: state.sales.reduce((a, b) => a + b.profit, 0),
        depensesDH: state.expenses.reduce((a, b) => a + b.amount, 0),
        commandesNouvelles: state.orders.filter((o) => o.status === 'Nouveau').length,
        dettesClients: state.clients
          .filter((c) => c.debt > 0)
          .map((c) => ({ client: c.name, dette: c.debt, plafond: c.creditLimit })),
      };

      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          language: state.settings.language,
          context,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la génération des recommandations.');
      } else {
        setReply(data.text || '');
      }
    } catch {
      setError('Serveur indisponible pour le moment. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#F8F6F1] border border-[#EAE7E0] flex items-center justify-center text-[#111111]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white leading-tight">
              {t('Recommandations & Insights IA', 'توصيات وتحليلات ذكية')}
            </h2>
            <p className="text-[11px] text-[#64748B] dark:text-neutral-400">
              {t('Analyse en temps réel des ventes, stocks, marges et dettes', 'تحليل مباشر للمبيعات، الستوك، الأرباح والديون')}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-medium text-[#111111]">
          {state.settings.language === 'darija' ? 'الدارجة / FR' : 'FR / دارجة'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={loading}
            onClick={() => {
              setPrompt(qp.query);
              askAi(qp.query);
            }}
            className="mx-btn-outline px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
          >
            {qp.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askAi();
        }}
        className="flex gap-2"
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={t('Posez une question sur votre activité...', 'سول على الستوك، الأرباح أو الزبناء...')}
          className="mx-input flex-1 px-3.5 py-2 text-xs sm:text-sm"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          {t('Analyser', 'تحليل')}
        </button>
      </form>

      {error && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {reply && (
        <div className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#F0EDE6] text-xs sm:text-sm text-[#0F172A] dark:text-neutral-100 whitespace-pre-wrap leading-relaxed">
          {reply}
        </div>
      )}
    </div>
  );
};
