import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Truck,
  MapPin,
  Clock,
  Tag,
  Trophy,
  Download,
  Printer,
  RefreshCw,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useApp } from '../store';
import { DeliveryStatus } from '../types';
import { formatMAD, nowTimestamp } from '../components/Brand';

/* ---------------- 15. DELIVERY & ZONES (Driver = Today Only, Zero Prices) ---------------- */
export const DeliveryPage: React.FC = () => {
  const { state, setState, currentUser, isOwner, showToast, t } = useApp();
  const isDriver = currentUser?.role === 'driver';
  const deliveries = isDriver
    ? state.deliveries.filter((d) => d.date === 'today')
    : state.deliveries;

  const setStatus = (id: string, status: DeliveryStatus) => {
    setState((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d) => (d.id === id ? { ...d, status } : d)),
    }));
    showToast(`Statut livraison mis à jour : ${status}`, 'success');
  };

  const updateZonePrice = (id: string, price: number) => {
    if (!isOwner) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        deliveryZones: prev.settings.deliveryZones.map((z) => (z.id === id ? { ...z, price: Math.max(0, price) } : z)),
      },
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
          {isDriver ? t("Livraisons d'aujourd'hui", 'توصيلات اليوم') : t('Livraisons & Zones Maroc', 'التوصيل والمدن')}
        </h1>
        <p className="text-xs sm:text-sm text-[#777777]">
          {isDriver
            ? 'Uniquement vos livraisons du jour (sans prix ni livraisons de demain)'
            : `Tarifs auto ajoutés à la facture · Livraison gratuite dès ${formatMAD(state.settings.freeDeliveryThreshold)}`}
        </p>
      </div>

      {/* Deliveries list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deliveries.map((d) => (
          <div key={d.id} className="mx-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold text-[#111111] inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> {d.bonNumber} · {d.date === 'today' ? "Aujourd'hui" : 'Demain'} · <Clock className="w-3 h-3" /> {d.scheduledTime}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white mt-0.5">{d.clientName}</h3>
                <div className="text-xs text-[#777777] flex items-center gap-1"><MapPin className="w-3.5 h-3.5 shrink-0" /> {d.city} — {d.address}</div>
                <div className="text-xs text-[#64748B] mt-1">{d.itemsSummary}</div>
              </div>
              {!isDriver && (
                <div className="text-right">
                  <div className="text-base font-bold tabular-nums text-[#000000]">{formatMAD(d.priceTotal)}</div>
                  <div className="text-[11px] text-[#64748B]">{d.driverName}</div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[#F4F2EC]">
              {(['Sorti', 'En Route', 'Livré'] as DeliveryStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatus(d.id, st)}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all ${
                    d.status === st ? 'mx-btn-primary' : 'bg-[#F8F6F1] text-[#000000] hover:bg-[#F0EDE6]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Zones pricing (hidden from driver) */}
      {!isDriver && (
        <div className="mx-card p-5 overflow-x-auto">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-3">Tarifs livraison par ville</h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#F0EDE6] text-[#777777]">
                <th className="py-2 pr-2">Ville / Zone</th><th className="py-2 px-2">Délai</th><th className="py-2 px-2">Option</th><th className="py-2 pl-2 text-right">Tarif (DH)</th>
              </tr>
            </thead>
            <tbody>
              {state.settings.deliveryZones.map((z) => (
                <tr key={z.id} className="border-b border-[#F8F6F1] last:border-0">
                  <td className="py-2.5 pr-2 font-semibold text-[#000000]">{z.city}</td>
                  <td className="py-2.5 px-2 text-[#64748B]">{z.eta}</td>
                  <td className="py-2.5 px-2 text-[#111111]">{z.freeOptionLabel || '—'}</td>
                  <td className="py-2.5 pl-2 text-right">
                    {isOwner ? (
                      <input type="number" value={z.price} onChange={(e) => updateZonePrice(z.id, Number(e.target.value))} className="mx-input w-20 px-2 py-1 text-right tabular-nums" />
                    ) : (
                      <span className="font-bold tabular-nums">{formatMAD(z.price)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* ---------------- 16. CONTRACTS ---------------- */
export const ContractsPage: React.FC = () => {
  const { state, showToast, t } = useApp();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Contrats', 'العقود')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Distributeurs et grands clients · Tarifs spéciaux & alertes d’échéance</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.contracts.map((c) => (
          <div key={c.id} className="mx-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold text-[#111111]">{c.partyType} · {c.status}</div>
                <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">{c.title}</h3>
                <div className="text-sm font-medium text-[#334155]">{c.partyName}</div>
              </div>
              {c.status === 'Bientôt expiré' && <AlertTriangle className="w-5 h-5 text-[#8A6D2B] shrink-0" />}
            </div>
            <div className="text-xs bg-[#FAF9F6] rounded-xl p-3 text-[#000000]">{c.specialPriceNote}</div>
            <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums pt-1">
              <span>{c.startDate} → {c.endDate}</span>
              <span className="font-bold text-[#000000]">Engagement: {formatMAD(c.monthlyCommitment)}/mois</span>
            </div>
            <button onClick={() => showToast(`PDF contrat ${c.partyName} prêt`, 'info')} className="mx-btn-outline px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Télécharger PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 17. OFFERS ---------------- */
export const OffersPage: React.FC = () => {
  const { state, setState, showToast, t } = useApp();
  const toggleOffer = (id: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === id ? { ...o, activeOnSite1: !o.activeOnSite1 } : o)),
    }));
    showToast('Statut promotion synchronisé avec Site 1', 'success');
  };
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Offres & Promotions', 'العروض والتخفيضات')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Publication automatique sur Site 1 et retrait automatique à la fin</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.offers.map((o) => (
          <div key={o.id} className="mx-card p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#111111] inline-flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> {o.activeOnSite1 ? 'Actif sur Site 1' : 'Désactivé'}</div>
                <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white mt-0.5">{o.title}</h3>
                <div className="text-xs text-[#64748B]">{o.productName}</div>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-xs line-through text-[#64748B]">{formatMAD(o.originalPrice)}</div>
                <div className="text-xl font-bold text-[#8A6D2B]">{formatMAD(o.promoPrice)}</div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-[#64748B] border-t border-[#F4F2EC] pt-3">
              <span className="tabular-nums">{o.startsAt} → {o.endsAt} {o.autoRemove ? '· Retrait auto' : ''}</span>
              <button onClick={() => toggleOffer(o.id)} className={o.activeOnSite1 ? 'mx-btn-outline px-3 py-1 text-[11px] font-semibold' : 'mx-btn-primary px-3 py-1 text-[11px] font-semibold'}>
                {o.activeOnSite1 ? 'Désactiver' : 'Activer'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 18. TARGETS ---------------- */
export const TargetsPage: React.FC = () => {
  const { state, currentUser, t } = useApp();
  const visible = currentUser?.role === 'commercial'
    ? state.targets.filter((x) => x.commercialId === currentUser.id)
    : state.targets;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Objectifs (Targets)', 'الأهداف')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Hebdomadaire, mensuel, annuel · Chaque commercial voit uniquement son objectif</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visible.map((tg) => {
          const pct = Math.min(100, Math.round((tg.achieved / tg.goal) * 100));
          const left = Math.max(0, tg.goal - tg.achieved);
          const done = tg.achieved >= tg.goal;
          return (
            <div key={tg.id} className="mx-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-[#111111]">{tg.period} · {tg.daysLeft} j restants</div>
                  <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">{tg.commercialName}</h3>
                </div>
                <Trophy className={`w-5 h-5 ${done ? 'text-[#8A6D2B]' : 'text-[#111111]/50'}`} />
              </div>
              <div className="flex items-baseline justify-between tabular-nums">
                <span className="text-2xl font-bold text-[#000000] dark:text-white">{pct}%</span>
                <span className="text-xs text-[#64748B]">
                  {tg.achieved} / {tg.goal} {tg.metric}
                </span>
              </div>
              <div className="h-2.5 bg-[#EDECE8] rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${done ? 'bg-[#8A6D2B]' : 'bg-gradient-to-r from-[#333333] to-[#000000]'}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="text-xs font-medium text-[#777777]">
                {done ? 'Bravo, objectif atteint !' : `Reste ${left} ${tg.metric} pour atteindre l'objectif.`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- 19. REPORTS ---------------- */
export const ReportsPage: React.FC = () => {
  const { state, exportReportExcel, t } = useApp();
  const [period, setPeriod] = useState<'Semaine' | 'Mois' | 'Année'>('Mois');

  const bestSellers = [...state.products].sort((a, b) => b.soldThisMonth - a.soldThisMonth).slice(0, 6);
  const chartData = bestSellers.map((p) => ({ name: p.name.replace('MOTORXIA ', ''), vendus: p.soldThisMonth }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Rapports & Export', 'التقارير')}</h1>
          <p className="text-xs sm:text-sm text-[#777777]">Semaine / Mois / Année · Meilleures ventes · Export Excel & PDF</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              exportReportExcel(
                bestSellers.map((p) => ({ Produit: p.name, Taille: p.size, Vendus: p.soldThisMonth, CA_Estime_DH: p.soldThisMonth * p.salePrice })),
                `Rapport_${period}`
              )
            }
            className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button onClick={() => window.print()} className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
            <Printer className="w-3.5 h-3.5" /> PDF / Imprimer
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {(['Semaine', 'Mois', 'Année'] as const).map((p) => (
          <button key={p} onClick={() => setPeriod(p)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${period === p ? 'mx-btn-primary' : 'bg-white border border-[#EAE7E0] text-[#000000]'}`}>
            {p}
          </button>
        ))}
      </div>

      <div className="mx-card p-5">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-4">Meilleures ventes ({period})</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#777777', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#777777', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE7E0' }} />
              <Bar dataKey="vendus" name="Unités vendues" fill="#111111" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 20. PRICE REVIEW ---------------- */
export const PriceReviewPage: React.FC = () => {
  const { state, setState, isOwner, currentUser, triggerBackup, addSecurityLog, showToast, t } = useApp();
  const [draftSale, setDraftSale] = useState<Record<string, number>>({});

  const applyPrice = (id: string) => {
    if (!isOwner) {
      showToast('Seul le propriétaire peut modifier les prix', 'error');
      return;
    }
    const p = state.products.find((x) => x.id === id);
    const nextSale = draftSale[id];
    if (!p || nextSale === undefined || nextSale === p.salePrice) return;
    const ts = nowTimestamp();
    triggerBackup('Cloud Auto', 'Avant modification');
    setState((prev) => ({
      ...prev,
      products: prev.products.map((x) => (x.id === id ? { ...x, salePrice: nextSale } : x)),
      priceHistory: [
        {
          id: `pr-${Date.now()}`,
          date: ts,
          productId: p.id,
          productName: `${p.name} (${p.size})`,
          oldPurchase: p.purchasePrice,
          newPurchase: p.purchasePrice,
          oldSale: p.salePrice,
          newSale: nextSale,
          changedBy: currentUser?.name || 'Owner',
          syncedSite1: true,
        },
        ...prev.priceHistory,
      ],
      settings: { ...prev.settings, site1SyncedAt: ts },
    }));
    addSecurityLog('Changement Prix', `${p.name} : ${p.salePrice} → ${nextSale} DH`);
    showToast(`Prix mis à jour & synchronisé avec Site 1 (${formatMAD(nextSale)})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Révision des Prix', 'مراجعة الأثمنة')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Modifiez une fois → mise à jour auto sur Site 1 · Dernière sync : {state.settings.site1SyncedAt}</p>
      </div>

      <div className="mx-card p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-2">Produit</th><th className="py-2 px-2 text-right">Achat</th><th className="py-2 px-2 text-right">Prix vente actuel</th><th className="py-2 px-2 text-right">Nouveau prix</th><th className="py-2 pl-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.products.map((p) => (
              <tr key={p.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 font-semibold text-[#000000] dark:text-white">{p.name} ({p.size})</td>
                <td className={`py-2.5 px-2 text-right tabular-nums ${p.purchasePrice > 0 ? 'text-[#64748B]' : 'text-[#9A7B4A] font-medium'}`}>
                  {p.purchasePrice > 0 ? formatMAD(p.purchasePrice) : 'à compléter'}
                </td>
                <td className={`py-2.5 px-2 text-right tabular-nums font-bold ${p.salePrice > 0 ? 'text-[#111111] dark:text-white' : 'text-[#9A7B4A]'}`}>
                  {p.salePrice > 0 ? formatMAD(p.salePrice) : 'à compléter'}
                </td>
                <td className="py-2.5 px-2 text-right">
                  <input
                    type="number"
                    defaultValue={p.salePrice}
                    onChange={(e) => setDraftSale({ ...draftSale, [p.id]: Number(e.target.value) })}
                    className="mx-input w-24 px-2 py-1 text-right tabular-nums"
                  />
                </td>
                <td className="py-2.5 pl-2 text-right">
                  <button onClick={() => applyPrice(p.id)} className="mx-btn-primary px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Sync Site 1
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mx-card p-5 space-y-2.5">
        <h2 className="font-serif text-lg font-bold text-[#000000]">Historique des changements</h2>
        {state.priceHistory.map((h) => (
          <div key={h.id} className="flex flex-wrap justify-between gap-2 text-xs p-3 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6]">
            <div><strong>{h.productName}</strong> : {formatMAD(h.oldSale)} → <strong className="text-[#111111]">{formatMAD(h.newSale)}</strong></div>
            <div className="text-[#64748B] tabular-nums">{h.changedBy} · {h.date} · Sync Site 1 OK</div>
          </div>
        ))}
      </div>
    </div>
  );
};
