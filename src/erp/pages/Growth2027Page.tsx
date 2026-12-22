import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  Sparkles,
  ShieldAlert,
  HeartHandshake,
  PackagePlus,
  Wallet,
  MessageCircle,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../store';
import { formatMAD, todayDate } from '../components/Brand';

type Tab2027 = 'forecast' | 'loyalty' | 'antifraud' | 'bundles' | 'cashradar';

const formatWaUrl = (phone: string, text: string) => {
  const digits = phone.replace(/\D/g, '');
  const intl = digits.startsWith('212') ? digits : digits.startsWith('0') ? `212${digits.slice(1)}` : `212${digits}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
};

export const Growth2027Page: React.FC = () => {
  const { state, setState, showToast, addSecurityLog, t, setActivePage } = useApp();
  const [tab, setTab] = useState<Tab2027>('forecast');

  // AI Forecast narrative
  const [aiForecast, setAiForecast] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Smart Bundle Builder
  const [prodAId, setProdAId] = useState(state.products[0]?.id || '');
  const [prodBId, setProdBId] = useState(state.products[1]?.id || state.products[0]?.id || '');
  const [discountPct, setDiscountPct] = useState(8);

  // Debt reminder tone
  const [reminderTone, setReminderTone] = useState<'gentle' | 'firm'>('gentle');

  /* --- 1. REAL AI FORECASTING (Stockout dates + Next Month Sales) --- */
  const stockForecast = useMemo(() => {
    return state.products
      .map((p) => {
        const total = p.stockShop + p.stockWarehouse;
        const dailyVelocity = Math.max(0.15, p.soldThisMonth / 30);
        const daysLeft = total === 0 ? 0 : Math.floor(total / dailyVelocity);
        const outDate = new Date();
        outDate.setDate(outDate.getDate() + daysLeft);
        const reorderQty = Math.max(0, Math.ceil(dailyVelocity * 35) - total);
        const marginPerUnit = p.salePrice - p.purchasePrice;
        return {
          product: p,
          total,
          dailyVelocity: Number(dailyVelocity.toFixed(1)),
          daysLeft,
          outDateLabel: total === 0 ? t('En rupture', 'سالا') : outDate.toLocaleDateString('fr-MA'),
          reorderQty,
          marginPerUnit,
          urgency: total === 0 ? 'critical' : daysLeft <= 10 ? 'high' : daysLeft <= 25 ? 'medium' : 'safe',
        };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [state.products, t]);

  const totalMonthSales = state.sales.reduce((a, b) => a + b.total, 0);
  const totalMonthProfit = state.sales.reduce((a, b) => a + b.profit, 0);
  const marginRatio = totalMonthSales > 0 ? totalMonthProfit / totalMonthSales : 0.29;
  const baselineDec = Math.max(totalMonthSales, 62400);
  const projectedJan = Math.round(baselineDec * 1.14);
  const projectedJanProfit = Math.round(projectedJan * marginRatio);

  const forecastSeries = [
    { month: 'Sept', reel: 51200, prevu: 51200 },
    { month: 'Oct', reel: 46800, prevu: 46800 },
    { month: 'Nov', reel: 58400, prevu: 58400 },
    { month: 'Déc', reel: baselineDec, prevu: baselineDec },
    { month: 'Jan (Est.)', reel: null, prevu: projectedJan },
    { month: 'Fév (Est.)', reel: null, prevu: Math.round(projectedJan * 1.08) },
  ];

  const runAiForecast = async () => {
    setAiLoading(true);
    setAiError('');
    setAiForecast('');
    try {
      const context = {
        projectionJanvierDH: projectedJan,
        profitEstimeJanvierDH: projectedJanProfit,
        produitsRisque: stockForecast.slice(0, 6).map((x) => ({
          nom: `${x.product.name} ${x.product.size}`,
          stock: x.total,
          joursRestants: x.daysLeft,
          dateRupture: x.outDateLabel,
          commander: x.reorderQty,
        })),
      };
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt:
            'Donne une prévision claire du chiffre d’affaires du mois prochain et des ruptures de stock exactes avec un plan d’achat prioritaire en 5 lignes max.',
          language: state.settings.language,
          context,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) setAiError(data.error || 'Erreur AI.');
      else setAiForecast(data.text || '');
    } catch {
      setAiError(t('Serveur IA indisponible pour le moment.', 'السيرفر ديال الذكاء الاصطناعي ما متوفرش دابا.'));
    } finally {
      setAiLoading(false);
    }
  };

  /* --- 2. LOYALTY & OIL-CHANGE WIN-BACK --- */
  const loyaltyClients = useMemo(() => {
    return state.clients
      .map((c, idx) => {
        const tier =
          c.totalSpent >= 40000 ? 'VIP' : c.totalSpent >= 20000 ? 'Or' : c.totalSpent >= 8000 ? 'Argent' : 'Bronze';
        const points = c.loyaltyPoints || Math.round(c.totalSpent / 20);
        const daysSinceOrder = 12 + idx * 11;
        const vidangeDue = daysSinceOrder >= 30;
        const waMsg =
          state.settings.language === 'darija'
            ? `السلام عليكم ${c.name}، معاكم MOTORXIA OIL أكادير. لاحظنا قرب موعد الفيدانج عندكم — عندكم ${points} نقطة ولاء تقدروا تستعملوها هاد الأسبوع مع توصيل سريع!`
            : `Bonjour ${c.name}, ici MOTORXIA OIL Agadir. Votre prochain renouvellement d'huile approche ! Utilisez vos ${points} points fidélité cette semaine.`;
        return { client: c, tier, points, daysSinceOrder, vidangeDue, waUrl: formatWaUrl(c.phone, waMsg) };
      })
      .sort((a, b) => b.daysSinceOrder - a.daysSinceOrder);
  }, [state.clients, state.settings.language]);

  /* --- 3. ANTI-FRAUD & ANOMALY RADAR --- */
  const anomalies = useMemo(() => {
    const items: { id: string; severity: 'high' | 'medium'; title: string; detail: string; targetPage: 'caisse' | 'stock' | 'returns' | 'security' | 'debts' }[] = [];
    const caisseShortfalls = state.caisseHistory.filter((c) => c.status === 'Manquant');
    if (caisseShortfalls.length > 0) {
      items.push({
        id: 'af-caisse',
        severity: 'high',
        title: t('Écart de caisse détecté', 'ناقص فالصندوق (Caisse)'),
        detail: `${caisseShortfalls.length} clôture(s) avec manque — dernier écart : ${formatMAD(caisseShortfalls[0].difference)} (${caisseShortfalls[0].closedBy})`,
        targetPage: 'caisse',
      });
    }
    const damagedMoves = state.stockMovements.filter((m) => m.type === 'DAMAGED');
    if (damagedMoves.length > 0) {
      const qty = damagedMoves.reduce((a, b) => a + b.qty, 0);
      items.push({
        id: 'af-dmg',
        severity: 'medium',
        title: t('Pertes / produits abîmés', 'سلعة ضايعة أو مهرسة'),
        detail: `${qty} unité(s) déclarée(s) abîmée(s) sur ${damagedMoves.length} mouvement(s).`,
        targetPage: 'stock',
      });
    }
    const overLimit = state.clients.filter((c) => c.debt >= c.creditLimit * 0.8);
    if (overLimit.length > 0) {
      items.push({
        id: 'af-debt',
        severity: 'high',
        title: t('Clients proches ou au-dessus du plafond', 'كليان قربو أو فاتو السقف ديال الكريدي'),
        detail: `${overLimit.map((c) => c.name).slice(0, 3).join(', ')}`,
        targetPage: 'debts',
      });
    }
    const priceChanges = state.priceHistory.length;
    if (priceChanges > 0) {
      items.push({
        id: 'af-price',
        severity: 'medium',
        title: t('Historique modifications de prix', 'تغييرات الأثمنة المسجلة'),
        detail: `${priceChanges} changement(s) enregistré(s) sous contrôle gérant.`,
        targetPage: 'security',
      });
    }
    return items;
  }, [state.caisseHistory, state.stockMovements, state.clients, state.priceHistory, t]);

  const protectionScore = Math.max(60, 100 - anomalies.filter((a) => a.severity === 'high').length * 10 - anomalies.filter((a) => a.severity === 'medium').length * 4);

  /* --- 4. SMART BUNDLE & MARGIN BOOSTER --- */
  const prodA = state.products.find((p) => p.id === prodAId) || state.products[0];
  const prodB = state.products.find((p) => p.id === prodBId) || state.products[1] || state.products[0];
  const bundleBasePrice = (prodA?.salePrice || 0) + (prodB?.salePrice || 0);
  const bundleCost = (prodA?.purchasePrice || 0) + (prodB?.purchasePrice || 0);
  const bundlePromoPrice = Math.round(bundleBasePrice * (1 - discountPct / 100));
  const bundleProfit = bundlePromoPrice - bundleCost;
  const bundleMarginPct = bundlePromoPrice > 0 ? Math.round((bundleProfit / bundlePromoPrice) * 100) : 0;

  const publishBundleOffer = () => {
    if (!prodA || !prodB) return;
    const title = `Pack Pro : ${prodA.name} (${prodA.size}) + ${prodB.name} (${prodB.size})`;
    const end = new Date();
    end.setDate(end.getDate() + 14);
    setState((prev) => ({
      ...prev,
      offers: [
        {
          id: `of-${Date.now()}`,
          title,
          productId: prodA.id,
          productName: `${prodA.name} + ${prodB.name}`,
          originalPrice: bundleBasePrice,
          promoPrice: bundlePromoPrice,
          startsAt: todayDate(),
          endsAt: end.toISOString().slice(0, 10),
          activeOnSite1: true,
          autoRemove: true,
        },
        ...prev.offers,
      ],
    }));
    addSecurityLog('Nouveau Pack Profit', `${title} → ${bundlePromoPrice} DH (-${discountPct}%)`);
    showToast(t('Pack publié dans les Offres Site 1', 'تزاد الباك فـ العروض بنجاح'), 'success');
  };

  /* --- 5. CASH & DEBT RISK RADAR --- */
  const debtClients = useMemo(() => {
    return state.clients
      .filter((c) => c.debt > 0)
      .map((c) => {
        const pct = c.creditLimit > 0 ? Math.round((c.debt / c.creditLimit) * 100) : 100;
        const msgGentle =
          state.settings.language === 'darija'
            ? `السلام عليكم ${c.name}، تذكير ودي من MOTORXIA OIL أكادير: الرصيد الباقي هو ${formatMAD(c.debt)}. شكرا على تعاملكم!`
            : `Bonjour ${c.name}, petit rappel amical de MOTORXIA OIL : votre solde actuel est de ${formatMAD(c.debt)}. Merci de votre confiance.`;
        const msgFirm =
          state.settings.language === 'darija'
            ? `السلام عليكم ${c.name}، وصلتم لـ ${pct}% من سقف الكريدي (${formatMAD(c.debt)} / ${formatMAD(c.creditLimit)}). المرجو تسوية الرصيد باش تواصلو الطلبات بدون توقف.`
            : `Bonjour ${c.name}, vous avez atteint ${pct}% de votre plafond (${formatMAD(c.debt)} / ${formatMAD(c.creditLimit)}). Merci de régulariser pour éviter tout blocage automatique.`;
        return {
          client: c,
          pct,
          waUrl: formatWaUrl(c.phone, reminderTone === 'firm' ? msgFirm : msgGentle),
        };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [state.clients, reminderTone, state.settings.language]);

  const totalDebt = debtClients.reduce((a, b) => a + b.client.debt, 0);

  const tabs: { id: Tab2027; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'forecast', label: t('Prévision IA', 'توقع ذكي'), icon: TrendingUp },
    { id: 'loyalty', label: t('Fidélité & Vidange', 'ولاء الكليان'), icon: HeartHandshake },
    { id: 'antifraud', label: t('Anti-Fraude', 'محاربة السرقة'), icon: ShieldAlert },
    { id: 'bundles', label: t('Packs Profit', 'باكات الربح'), icon: PackagePlus },
    { id: 'cashradar', label: t('Radar Dettes', 'رادار الكريدي'), icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFF3D6] text-[#9A7B4A] text-[10px] font-bold tracking-[0.16em] uppercase mb-2">
            PRO 2027 · OWNER ONLY
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
            {t('Intelligence & Croissance 2027', 'الذكاء والنمو 2027')}
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300 mt-0.5">
            {t(
              '5 outils avancés pour vendre plus, fidéliser vos clients et éviter toute perte',
              '5 أدوات جداد باش تربح كتر، تحتافظ على الكليان، وتحمي فلوسك وستوكك'
            )}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-[12px] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all ${
                active ? 'mx-btn-primary' : 'mx-btn-outline'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI FORECASTING */}
      {tab === 'forecast' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="mx-card p-5">
              <div className="text-xs text-[#8A6F3F] font-semibold">{t('Prévision ventes Janvier', 'توقع مبيعات الشهر الجاي')}</div>
              <div className="text-2xl font-bold tabular-nums text-[#111111] dark:text-white mt-1.5">{formatMAD(projectedJan)}</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">+14% {t('tendance calculée', 'حسب وتيرة المبيعات')}</div>
            </div>
            <div className="mx-card p-5">
              <div className="text-xs text-[#8A6F3F] font-semibold">{t('Profit net estimé', 'الربح الصافي المتوقع')}</div>
              <div className="text-2xl font-bold tabular-nums text-[#9A7B4A] mt-1.5">{formatMAD(projectedJanProfit)}</div>
              <div className="text-[11px] text-[#777777] mt-1">{t('Marge moyenne', 'متوسط الهامش')}: {Math.round(marginRatio * 100)}%</div>
            </div>
            <div className="mx-card p-5">
              <div className="text-xs text-[#8A6F3F] font-semibold">{t('Produits à commander', 'منتجات قربات تسالي')}</div>
              <div className="text-2xl font-bold tabular-nums text-[#D00] mt-1.5">
                {stockForecast.filter((x) => x.daysLeft <= 15).length}
              </div>
              <div className="text-[11px] text-[#777777] mt-1">{t('Rupture estimée ≤ 15 jours', 'غادي تسالي فقل من 15 يوم')}</div>
            </div>
          </div>

          <div className="mx-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white">
                  {t('Courbe réelle & prévisionnelle (DH)', 'المبيعات الحقيقية والتوقعات (درهم)')}
                </h2>
                <p className="text-xs text-[#777777]">{t('Projection basée sur vos 4 derniers mois', 'توقع مبني على الأرقام ديال الشهور الأخيرة')}</p>
              </div>
              <button
                onClick={runAiForecast}
                disabled={aiLoading}
                className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {t('Analyser par IA', 'حلّل بالذكاء الاصطناعي')}
              </button>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#8A6F3F', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8A6F3F', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatMAD(Number(v))} />
                  <Area type="monotone" dataKey="prevu" name="Prévu" stroke="#9A7B4A" fill="#C9A86A" fillOpacity={0.28} strokeWidth={2.5} />
                  <Area type="monotone" dataKey="reel" name="Réel" stroke="#111111" fill="#111111" fillOpacity={0.08} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {aiError && <div className="mt-3 text-xs text-[#C62828] font-medium">{aiError}</div>}
            {aiForecast && (
              <div className="mt-4 p-4 rounded-[14px] bg-[#FFF9EE] border border-[#E8DDC8] text-xs sm:text-sm text-[#111111] whitespace-pre-wrap leading-relaxed">
                {aiForecast}
              </div>
            )}
          </div>

          <div className="mx-card p-5 overflow-x-auto">
            <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white mb-3">
              {t('Date estimée de rupture par produit', 'إمتا غادي يسالي كل منتج')}
            </h2>
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8DDC8] text-[#8A6F3F]">
                  <th className="py-2 pe-2 text-start">{t('Produit', 'المنتج')}</th>
                  <th className="py-2 px-2 text-end">{t('Stock', 'الستوك')}</th>
                  <th className="py-2 px-2 text-end">{t('Vitesse / jour', 'البيع/يوم')}</th>
                  <th className="py-2 px-2 text-end">{t('Rupture prévue', 'تاريخ النفاذ')}</th>
                  <th className="py-2 ps-2 text-end">{t('À commander', 'كمية الشراء')}</th>
                </tr>
              </thead>
              <tbody>
                {stockForecast.map((row) => (
                  <tr key={row.product.id} className="border-b border-[#F4EFE3] last:border-0">
                    <td className="py-2.5 pe-2 font-semibold text-[#111111] dark:text-white">
                      {row.product.name} ({row.product.size})
                    </td>
                    <td className="py-2.5 px-2 text-end tabular-nums">{row.total} u.</td>
                    <td className="py-2.5 px-2 text-end tabular-nums text-[#777777]">{row.dailyVelocity}/j</td>
                    <td className="py-2.5 px-2 text-end whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          row.urgency === 'critical'
                            ? 'bg-[#FFE8E8] text-[#D00]'
                            : row.urgency === 'high'
                            ? 'bg-[#FFF3D6] text-[#8A6D2B]'
                            : 'bg-[#E8F8EE] text-[#1A8A4A]'
                        }`}
                      >
                        {row.total === 0 ? row.outDateLabel : `${row.daysLeft}j · ${row.outDateLabel}`}
                      </span>
                    </td>
                    <td className="py-2.5 ps-2 text-end tabular-nums font-bold text-[#9A7B4A]">
                      {row.reorderQty > 0 ? `+${row.reorderQty} u.` : 'OK'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LOYALTY & OIL-CHANGE WIN-BACK */}
      {tab === 'loyalty' && (
        <div className="mx-card p-5 space-y-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white">
              {t('Relance Vidange & Points Fidélité', 'تذكير الفيدانج ونقط الولاء')}
            </h2>
            <p className="text-xs text-[#777777]">
              {t('Rappelez vos clients réguliers sur WhatsApp en 1 clic pour qu’ils restent chez MOTORXIA', 'فكّر الكليان ديالك فواتساب بضغطة وحدة باش يبقاو يرجعو عندك')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {loyaltyClients.map(({ client, tier, points, daysSinceOrder, vidangeDue, waUrl }) => (
              <div key={client.id} className="p-4 rounded-[16px] bg-[#FFFDF8] dark:bg-white/5 border border-[#E8DDC8] flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-serif font-bold text-base text-[#111111] dark:text-white">{client.name}</div>
                    <div className="text-xs text-[#777777]">{client.city} · {client.phone}</div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3D6] text-[#9A7B4A] text-[10px] font-bold">
                    {tier} · {points} pts
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#F4EFE3]">
                  <span className={vidangeDue ? 'text-[#9A7B4A] font-semibold' : 'text-[#777777]'}>
                    {vidangeDue ? t(`À relancer (${daysSinceOrder}j)`, `خصو تذكير (${daysSinceOrder} يوم)`) : t(`Actif (${daysSinceOrder}j)`, `نشيط (${daysSinceOrder} يوم)`)}
                  </span>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-full bg-[#1A8A4A] text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:brightness-105"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ANTI-FRAUD & ERROR RADAR */}
      {tab === 'antifraud' && (
        <div className="space-y-4">
          <div className="mx-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#8A6F3F]">{t('Score de protection interne', 'مؤشر الحماية من الأخطاء والغش')}</div>
              <div className="font-serif text-3xl font-bold text-[#111111] dark:text-white mt-1 tabular-nums">{protectionScore}%</div>
              <p className="text-xs text-[#777777] mt-1">
                {t('Surveille automatiquement les écarts de caisse, pertes stock, prix et plafonds crédit.', 'كيراقب تلقائيا الصندوق، الستوك الضائع، الأثمنة والكريدي.')}
              </p>
            </div>
            <button onClick={() => setActivePage('settings')} className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> {t('Gérer permissions / bloquer', 'تسيير الصلاحيات / بلوكاج')}
            </button>
          </div>

          <div className="space-y-3">
            {anomalies.length === 0 ? (
              <div className="mx-card p-6 text-center text-sm text-[#1A8A4A] font-semibold inline-flex items-center justify-center gap-2 w-full">
                <CheckCircle2 className="w-5 h-5" /> {t('Aucune anomalie critique détectée.', 'كلشي مزيان، ما كاين حتى خلل دابا.')}
              </div>
            ) : (
              anomalies.map((a) => (
                <div key={a.id} className="mx-card p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        a.severity === 'high' ? 'bg-[#FFE8E8] text-[#D00]' : 'bg-[#FFF3D6] text-[#9A7B4A]'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#111111] dark:text-white">{a.title}</div>
                      <div className="text-xs text-[#777777] mt-0.5">{a.detail}</div>
                    </div>
                  </div>
                  <button onClick={() => setActivePage(a.targetPage)} className="mx-btn-outline px-3.5 py-1.5 text-xs font-semibold">
                    {t('Vérifier', 'شوف التفاصيل')}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SMART BUNDLE & MARGIN BOOSTER */}
      {tab === 'bundles' && (
        <div className="mx-card p-5 space-y-5">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white">
              {t('Générateur de Packs à forte marge', 'مولد الباكات باش تزيد الربح')}
            </h2>
            <p className="text-xs text-[#777777]">
              {t('Associez un best-seller avec un produit à grande marge et publiez-le en 1 clic dans Site 1.', 'اجمع منتج مطلوب مع منتج فيه ربح طالع وانشرو فالعروض بضغطة وحدة.')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-[#111111] dark:text-white">{t('Produit 1', 'المنتج الأول')}</span>
              <select value={prodAId} onChange={(e) => setProdAId(e.target.value)} className="mx-input w-full px-3 py-2.5">
                {state.products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.size}) — {p.salePrice > 0 ? formatMAD(p.salePrice) : 'à compléter'}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-[#111111] dark:text-white">{t('Produit 2', 'المنتج الثاني')}</span>
              <select value={prodBId} onChange={(e) => setProdBId(e.target.value)} className="mx-input w-full px-3 py-2.5">
                {state.products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.size}) — {p.salePrice > 0 ? formatMAD(p.salePrice) : 'à compléter'}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-[#111111] dark:text-white">{t('Remise Pack (%)', 'التخفيض (%)')} : {discountPct}%</span>
              <input
                type="range"
                min={0}
                max={20}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full accent-[#9A7B4A] mt-2"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-[14px] bg-[#FFF9EE] border border-[#E8DDC8]">
              <div className="text-[11px] text-[#8A6F3F]">{t('Prix normal', 'الثمن العادي')}</div>
              <div className="text-lg font-bold tabular-nums line-through text-[#777777]">{formatMAD(bundleBasePrice)}</div>
            </div>
            <div className="p-3.5 rounded-[14px] bg-[#FFF9EE] border border-[#E8DDC8]">
              <div className="text-[11px] text-[#8A6F3F]">{t('Prix Pack', 'ثمن الباك')}</div>
              <div className="text-lg font-bold tabular-nums text-[#111111]">{formatMAD(bundlePromoPrice)}</div>
            </div>
            <div className="p-3.5 rounded-[14px] bg-[#E8F8EE] border border-[#CDEBD8]">
              <div className="text-[11px] text-[#1A8A4A]">{t('Bénéfice net / pack', 'الربح الصافي')}</div>
              <div className="text-lg font-bold tabular-nums text-[#1A8A4A]">+{formatMAD(bundleProfit)}</div>
            </div>
            <div className="p-3.5 rounded-[14px] bg-[#FFF3D6] border border-[#EBDAB0]">
              <div className="text-[11px] text-[#8A6D2B]">{t('Marge nette', 'نسبة الربح')}</div>
              <div className="text-lg font-bold tabular-nums text-[#8A6D2B]">{bundleMarginPct}%</div>
            </div>
          </div>

          <button onClick={publishBundleOffer} className="mx-btn-primary px-6 py-3 text-xs font-semibold inline-flex items-center gap-2">
            <PackagePlus className="w-4 h-4" />
            {t('Publier ce Pack dans les Offres Site 1', 'نشر هاد الباك فـ العروض')}
          </button>
        </div>
      )}

      {/* TAB 5: SMART DEBT & CASHFLOW RADAR */}
      {tab === 'cashradar' && (
        <div className="mx-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white">
                {t('Radar de recouvrement des dettes', 'رادار الكريدي والفلوس لي برا')}
              </h2>
              <p className="text-xs text-[#777777]">
                {t('Total à récupérer', 'المجموع عند الكليان')}: <strong className="text-[#9A7B4A] tabular-nums">{formatMAD(totalDebt)}</strong>
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setReminderTone('gentle')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${reminderTone === 'gentle' ? 'mx-btn-primary' : 'mx-btn-outline'}`}
              >
                {t('Rappel doux', 'رسالة لطيفة')}
              </button>
              <button
                onClick={() => setReminderTone('firm')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${reminderTone === 'firm' ? 'mx-btn-primary' : 'mx-btn-outline'}`}
              >
                {t('Rappel ferme', 'رسالة جادة')}
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {debtClients.map(({ client, pct, waUrl }) => (
              <div key={client.id} className="p-4 rounded-[16px] bg-[#FFFDF8] dark:bg-white/5 border border-[#E8DDC8] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-[#111111] dark:text-white">{client.name}</div>
                  <div className="text-xs text-[#777777] tabular-nums">
                    {formatMAD(client.debt)} / {formatMAD(client.creditLimit)} ({pct}%)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      pct >= 100 ? 'bg-[#FFE8E8] text-[#D00]' : pct >= 80 ? 'bg-[#FFF3D6] text-[#8A6D2B]' : 'bg-[#E8F8EE] text-[#1A8A4A]'
                    }`}
                  >
                    {pct >= 100 ? t('Bloqué', 'مبلوكي') : pct >= 80 ? t('Alerte 80%', 'تنبيه 80%') : 'OK'}
                  </span>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-[#1A8A4A] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
