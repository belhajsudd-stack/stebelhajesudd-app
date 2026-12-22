import React, { useMemo, useRef, useState } from 'react';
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
  Plus,
  Search,
  ScanBarcode,
  ShoppingCart,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  Package,
  Printer,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  History,
  Clock,
  EyeOff,
  Eye,
  FileEdit,
  Camera,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../store';
import {
  BusinessDocument,
  PaymentMethod,
  Product,
  ProductSize,
  ProductStatus,
  SaleItem,
  StockLocation,
} from '../types';
import { ProductImage, formatMAD, nowTimestamp, todayDate } from '../components/Brand';
import { AiInsightsPanel } from '../components/AiInsightsPanel';
import { getDocLangBadge } from '../i18n';
import { parseAvailableSizes, processProductPhoto } from '../utils/productPhoto';

/* ---------------- 1. DASHBOARD ---------------- */
export const DashboardPage: React.FC = () => {
  const { state, canSeeFinance, getStockLevel, setActivePage, t } = useApp();

  const today = todayDate();
  const salesToday = state.sales.filter((s) => s.date === today);
  const totalToday = salesToday.reduce((a, b) => a + b.total, 0);
  const totalMonth = state.sales.reduce((a, b) => a + b.total, 0);
  const totalWeek = state.sales.slice(0, 4).reduce((a, b) => a + b.total, 0);
  const totalProfit = state.sales.reduce((a, b) => a + b.profit, 0);
  const totalExpenses = state.expenses.reduce((a, b) => a + b.amount, 0);
  const netProfit = totalProfit - totalExpenses;
  const stockRemaining = state.products.reduce((a, p) => a + p.stockShop + p.stockWarehouse, 0);
  const nearOut = state.products.filter((p) => {
    const lvl = getStockLevel(p);
    return lvl.color === 'yellow' || lvl.color === 'red';
  });
  const newOrders = state.orders.filter((o) => o.status === 'Nouveau');
  const monthlyTarget = state.targets.find((x) => x.period === 'Mensuel');
  const targetPct = monthlyTarget ? Math.min(100, Math.round((monthlyTarget.achieved / monthlyTarget.goal) * 100)) : 0;

  const chartData = [
    { month: 'Juil', ventes: 42000, profit: 11800 },
    { month: 'Août', ventes: 48500, profit: 13900 },
    { month: 'Sept', ventes: 51200, profit: 14700 },
    { month: 'Oct', ventes: 46800, profit: 12900 },
    { month: 'Nov', ventes: 58400, profit: 16800 },
    { month: 'Déc', ventes: Math.max(totalMonth, 62400), profit: Math.max(totalProfit, 18900) },
  ];

  const kpis = [
    { label: t("Ventes aujourd'hui", 'مبيعات اليوم'), value: formatMAD(totalToday), sub: `${salesToday.length} facture(s)` },
    { label: t('Ventes semaine', 'مبيعات الأسبوع'), value: formatMAD(totalWeek), sub: '7 derniers jours' },
    { label: t('Ventes du mois', 'مبيعات الشهر'), value: formatMAD(totalMonth), sub: '+14% vs Novembre' },
    ...(canSeeFinance
      ? [
          { label: t('Profit brut', 'الربح'), value: formatMAD(totalProfit), sub: 'Marge moyenne 29%' },
          { label: t('Dépenses', 'المصاريف'), value: formatMAD(totalExpenses), sub: `${state.expenses.length} écritures` },
          { label: t('Profit net', 'الربح الصافي'), value: formatMAD(netProfit), sub: 'Ventes − Dépenses', accent: true },
        ]
      : []),
    { label: t('Stock restant', 'الستوك الباقي'), value: `${stockRemaining} u.`, sub: `${nearOut.length} produit(s) faibles / rupture` },
    { label: t('Nouvelles commandes', 'كوموندات جداد'), value: `${newOrders.length}`, sub: 'Depuis Site 1', orange: newOrders.length > 0 },
  ];

  const heroProduct = state.products[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-[1.08] text-black dark:text-white">
            {t('Welcome', 'مرحبا بيك')}
            <span className="block italic font-medium text-[#1A1A1A] dark:text-neutral-200 mt-0.5">
              {t('Back, Manager', 'سي المدير')}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300 mt-1.5">
            {t('Vue en temps réel de MOTORXIA OIL — Agadir', 'نظرة مباشرة على مبيعات وستوك موطوركسيا أويل — أكادير')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActivePage('sales')}
            className="mx-btn-primary ps-5 pe-2 py-1.5 text-xs font-semibold inline-flex items-center gap-2.5"
          >
            <span>{t('Vente rapide', 'بيع سريع')}</span>
            <span className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
          <button onClick={() => setActivePage('stock')} className="mx-btn-outline px-4 py-2.5 text-xs font-semibold">
            {t('Stock', 'الستوك')}
          </button>
          <button onClick={() => setActivePage('growth-2027')} className="px-4 py-2.5 rounded-[14px] bg-[#FFF3D6] border border-[#EBDAB0] text-[#9A7B4A] text-xs font-bold hover:brightness-95 transition">
            Pro 2027
          </button>
        </div>
      </div>

      {/* Reference HTML BEST SELLER showcase card */}
      {heroProduct && (
        <div className="mx-card p-5 sm:p-6 flex items-center justify-between gap-4 overflow-hidden">
          <div className="space-y-2.5 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF3D6] text-[#8A6D2B] text-[10px] font-bold tracking-[0.14em] uppercase">
              BEST SELLER
            </span>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black dark:text-white leading-tight">
                {heroProduct.name}
              </h2>
              <p className="text-xs text-[#777777] dark:text-neutral-400 mt-0.5 line-clamp-2 max-w-md">
                {heroProduct.description || t('Huile moteur premium haute protection — Agadir', 'زيت محرك ممتاز بحماية عالية — أكادير')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-lg sm:text-xl font-bold tabular-nums text-black dark:text-white">
                {heroProduct.salePrice > 0 ? formatMAD(heroProduct.salePrice) : t('à compléter', 'خاص يتعمر')}{' '}
                <span className="text-xs font-medium text-[#888888]">/ {heroProduct.size}</span>
              </span>
              <button
                onClick={() => setActivePage('products')}
                className="px-3.5 py-1.5 rounded-full bg-[#F6F4EE] dark:bg-white/10 text-[11px] font-semibold text-black dark:text-white hover:bg-[#EDECE8] transition"
              >
                {t('Voir catalogue', 'شوف المنتجات')}
              </button>
            </div>
          </div>
          <div className="w-24 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-[#FFFDF9] dark:bg-white/5 border border-[#E8DDC8] dark:border-white/10 overflow-hidden flex items-center justify-center p-2">
            <ProductImage src={heroProduct.image} alt={heroProduct.name} className="w-full h-full object-contain rounded-xl" />
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((k, i) => (
          <div
            key={i}
            className={`mx-card p-4 sm:p-5 flex flex-col justify-between ${
              k.accent ? 'bg-gradient-to-br from-[#000000] to-[#1C1C1C] text-white border-black dark:border-white/20' : ''
            }`}
          >
            <div className={`text-xs font-medium ${k.accent ? 'text-neutral-300' : 'text-[#777777] dark:text-neutral-300'}`}>
              {k.label}
            </div>
            <div className={`text-xl sm:text-2xl font-bold tabular-nums mt-2 ${k.accent ? 'text-white' : k.orange ? 'text-[#8A6D2B]' : 'text-[#000000] dark:text-white'}`}>
              {k.value}
            </div>
            <div className={`text-[11px] mt-1 ${k.accent ? 'text-neutral-400' : 'text-[#64748B] dark:text-neutral-400'}`}>
              {k.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Target & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="mx-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">
                {t('Comparaison mensuelle (DH)', 'مقارنة الشهور (درهم)')}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-neutral-400">Ventes & profit sur 6 mois</p>
            </div>
            <button onClick={() => setActivePage('reports')} className="text-xs font-semibold text-[#111111] hover:underline">
              Voir rapports
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#777777', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#777777', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => formatMAD(Number(v))}
                  contentStyle={{ borderRadius: 14, border: '1px solid #EAE7E0', boxShadow: '0 8px 24px -10px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="ventes" name="Ventes" fill="#111111" radius={[8, 8, 0, 0]} />
                {canSeeFinance && <Bar dataKey="profit" name="Profit" fill="#8A6D2B" radius={[8, 8, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className="mx-card p-5">
            <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">
              {t('Objectif du mois', 'الهدف ديال الشهر')}
            </h2>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold tabular-nums text-[#000000] dark:text-white">{targetPct}%</span>
              <span className="text-xs text-[#64748B] tabular-nums">
                {monthlyTarget ? `${formatMAD(monthlyTarget.achieved)} / ${formatMAD(monthlyTarget.goal)}` : '—'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EDECE8] rounded-full overflow-hidden mt-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-[#333333] to-[#000000]" style={{ width: `${targetPct}%` }} />
            </div>
            <button onClick={() => setActivePage('targets')} className="mt-3 text-xs font-semibold text-[#111111] hover:underline">
              Ouvrir les objectifs →
            </button>
          </div>

          <div className="mx-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-base font-bold text-[#000000] dark:text-white">
                {t('Alertes stock', 'تنبيهات الستوك')}
              </h2>
              <span className="text-xs font-semibold text-[#8A6D2B]">{nearOut.length}</span>
            </div>
            <div className="space-y-2.5">
              {nearOut.slice(0, 4).map((p) => {
                const lvl = getStockLevel(p);
                return (
                  <div key={p.id} className="flex items-center justify-between text-xs pb-2 border-b border-[#F4F2EC] last:border-0 last:pb-0">
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-[#0F172A] dark:text-white truncate">{p.name} ({p.size})</div>
                      <div className="text-[#64748B]">{lvl.color === 'red' ? 'Non disponible sur Site 1' : 'Sous le seuil minimal'}</div>
                    </div>
                    <span className={`font-bold tabular-nums shrink-0 ${lvl.color === 'red' ? 'text-red-600' : 'text-amber-600'}`}>
                      {lvl.total} u.
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2027 AI-Powered Insights & Recommendations */}
      <AiInsightsPanel />
    </div>
  );
};

/* ---------------- 2. PRODUCTS ---------------- */
export const ProductsPage: React.FC = () => {
  const { state, setState, canSeeFinance, isOwner, currentUser, showToast, triggerBackup, addSecurityLog, getStockLevel, setActivePage, t, ui } = useApp();
  const [search, setSearch] = useState('');
  const [sizeFilter, setSizeFilter] = useState<'ALL' | ProductSize>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductStatus>('ALL');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [qrProduct, setQrProduct] = useState<Product | null>(null);
  const [detailShowOriginal, setDetailShowOriginal] = useState(false);
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickPrice, setQuickPrice] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);
  const [photoStage, setPhotoStage] = useState('');
  const [editShowOriginal, setEditShowOriginal] = useState(false);
  const quickPhotoInputRef = useRef<HTMLInputElement>(null);
  const modalPhotoInputRef = useRef<HTMLInputElement>(null);

  const handleQuickPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProcessingPhoto(true);
    setPhotoProgress(5);
    setPhotoStage('...');
    try {
      const { processedDataUrl, originalDataUrl, bgRemoved, method } = await processProductPhoto(file, (p) => {
        setPhotoProgress(p.percent);
        setPhotoStage(p.label);
      });
      const parsedPrice = Number(quickPrice.replace(',', '.'));
      const safePrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
      const productName = quickName.trim() || `MOTORXIA OIL - ${nowTimestamp().slice(11, 16)}`;
      const newProduct: Product = {
        id: `p-${Date.now()}`,
        sku: `MX-${Date.now().toString().slice(-4)}`,
        barcode: '',
        name: productName,
        category: 'Huile Moteur',
        size: '5L',
        purchasePrice: 0,
        salePrice: safePrice,
        stockShop: 20,
        stockWarehouse: 0,
        stockDamaged: 0,
        isNew: true,
        status: 'Brouillon',
        description: '',
        image: processedDataUrl,
        originalImage: originalDataUrl,
        lang: state.settings.language,
        soldThisMonth: 0,
        history: [
          {
            id: `ph-${Date.now()}`,
            date: nowTimestamp(),
            by: currentUser?.name || 'Owner',
            action:
              method === 'ai'
                ? 'Photo Studio (IA Locale)'
                : method === 'smart-canvas'
                ? 'Photo Studio (Détourage rapide)'
                : 'Photo Studio',
            details: `Visuel studio 1000x1000 (${getDocLangBadge(state.settings.language)})`,
          },
        ],
      };
      setState((prev) => ({ ...prev, products: [newProduct, ...prev.products] }));
      // Always reveal the newly added product card at the top
      setSearch('');
      setSizeFilter('ALL');
      setStatusFilter('ALL');
      addSecurityLog('Ajout Produit (Photo Studio)', newProduct.name);
      setQuickName('');
      setQuickPrice('');
      showToast(bgRemoved ? ui('photoBgRemoved') : ui('photoAdded'), 'success');
    } catch {
      showToast(ui('photoError'), 'error');
    } finally {
      setProcessingPhoto(false);
      setPhotoProgress(0);
      setPhotoStage('');
    }
  };

  const handleModalPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    setProcessingPhoto(true);
    setPhotoProgress(5);
    setPhotoStage('...');
    try {
      const { processedDataUrl, originalDataUrl, bgRemoved } = await processProductPhoto(file, (p) => {
        setPhotoProgress(p.percent);
        setPhotoStage(p.label);
      });
      setEditShowOriginal(false);
      setEditing((prev) => (prev ? { ...prev, image: processedDataUrl, originalImage: originalDataUrl } : prev));
      showToast(bgRemoved ? ui('photoBgRemoved') : ui('photoAdded'), 'success');
    } catch {
      showToast(ui('photoError'), 'error');
    } finally {
      setProcessingPhoto(false);
      setPhotoProgress(0);
      setPhotoStage('');
    }
  };

  const filtered = state.products.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.sku.toLowerCase().includes(q);
    const matchSize = sizeFilter === 'ALL' || p.size === sizeFilter;
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchQ && matchSize && matchStatus;
  });

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    if (editing.id) {
      triggerBackup('Cloud Auto', 'Avant modification');
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === editing.id
            ? {
                ...p,
                ...editing,
                history: [
                  {
                    id: `ph-${Date.now()}`,
                    date: nowTimestamp(),
                    by: currentUser?.name || 'Système',
                    action: 'Modifié',
                    details: `Statut: ${editing.status || p.status} · Prix: ${editing.salePrice ?? p.salePrice} DH`,
                  },
                  ...p.history,
                ],
              }
            : p
        ),
      }));
      addSecurityLog('Modification Produit', editing.name);
      showToast('Produit mis à jour', 'success');
    } else {
      const size = (editing.size || '5L') as ProductSize;
      const defaultImg =
        size === '200L'
          ? '/assets/catalog/cat7_drum_200l.png'
          : size === '5L'
          ? '/assets/catalog/cat4_10w40.png'
          : size === '4L'
          ? '/assets/catalog/cat4_5w30.png'
          : '/assets/catalog/cat3_sae40_5l.png';
      const newP: Product = {
        id: `p-${Date.now()}`,
        sku: editing.sku || `MX-${Date.now().toString().slice(-4)}`,
        barcode: editing.barcode ?? '',
        name: editing.name,
        category: editing.category || 'Huile Moteur',
        size,
        purchasePrice: Number(editing.purchasePrice) || 0,
        salePrice: Number(editing.salePrice) || 0,
        stockShop: Number(editing.stockShop) || 0,
        stockWarehouse: Number(editing.stockWarehouse) || 0,
        stockDamaged: 0,
        isNew: true,
        status: (editing.status || 'Brouillon') as ProductStatus,
        scheduledAt: editing.scheduledAt,
        description: editing.description || '',
        image: editing.image || defaultImg,
        originalImage: editing.originalImage,
        lang: editing.lang || state.settings.language,
        soldThisMonth: 0,
        history: [{ id: `ph-${Date.now()}`, date: nowTimestamp(), by: currentUser?.name || 'Owner', action: 'Créé', details: `Statut initial: ${editing.status || 'Brouillon'}` }],
      };
      setState((prev) => ({ ...prev, products: [newP, ...prev.products] }));
      showToast('Nouveau produit ajouté', 'success');
    }
    setEditing(null);
  };

  const deleteProduct = (p: Product) => {
    if (!isOwner) {
      showToast('Seul le propriétaire peut supprimer un produit', 'error');
      return;
    }
    triggerBackup('Cloud Auto', 'Avant modification');
    setState((prev) => ({ ...prev, products: prev.products.filter((x) => x.id !== p.id) }));
    addSecurityLog('Suppression Produit', p.name);
    showToast(`${p.name} supprimé (backup sauvegardé)`, 'info');
  };

  const statusIcon = (s: ProductStatus) => {
    if (s === 'Affiché') return <Eye className="w-3.5 h-3.5" />;
    if (s === 'Caché') return <EyeOff className="w-3.5 h-3.5" />;
    if (s === 'Programmé') return <Clock className="w-3.5 h-3.5" />;
    return <FileEdit className="w-3.5 h-3.5" />;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
            {t('Produits', 'المنتجات')}
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
            Brouillon · Caché · Affiché (Site 1) · Programmé (ex. Samedi 10:00)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setScanOpen(true)} className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
            <ScanBarcode className="w-4 h-4 text-[#111111]" /> Scanner
          </button>
          {isOwner && (
            <button
              onClick={() => setEditing({ size: '5L', status: 'Brouillon', category: 'Huile Moteur', purchasePrice: 0, salePrice: 0 })}
              className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Ajouter
            </button>
          )}
        </div>
      </div>

      {/* Quick Photo Studio Capture Bar (Owner) */}
      {isOwner && (
        <div className="mx-card p-4 bg-[#FDFCF8] dark:bg-[#191612] border border-[#EFE7D3] dark:border-[#C9A86A]/25 space-y-2.5">
          <input
            ref={quickPhotoInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleQuickPhotoChange}
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => quickPhotoInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-[#000000] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#222222] transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-[#C9A86A]" />
              {ui('takePhoto')}
            </button>
            <input
              type="text"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder={ui('productNamePlaceholder')}
              className="mx-input flex-1 min-w-[180px] px-3.5 py-2.5 text-xs bg-white dark:bg-white/5 border-[#E8DDC8]"
            />
            <input
              type="text"
              inputMode="decimal"
              value={quickPrice}
              onChange={(e) => setQuickPrice(e.target.value)}
              placeholder={ui('pricePlaceholder')}
              className="mx-input w-32 px-3.5 py-2.5 text-xs tabular-nums bg-white dark:bg-white/5 border-[#E8DDC8]"
            />
            <button
              type="button"
              onClick={() => quickPhotoInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#C69A5B] to-[#9A7B4A] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 transition whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {ui('addProductQuick')}
            </button>
          </div>
          <p className="text-[11px] text-[#7A6B52] dark:text-neutral-400">
            {ui('photoStudioHint')}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="mx-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher nom, SKU ou code-barres..."
            className="mx-input w-full pl-10 pr-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['ALL', '1L', '1.8L', '4L', '5L', '20L', '200L', '500GM', '1KGS', '5KGS', '15KGS', '180KGS'] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => setSizeFilter(sz)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                sizeFilter === sz ? 'bg-[#000000] text-white' : 'bg-[#F8F6F1] text-[#000000] hover:bg-[#F0EDE6]'
              }`}
            >
              {sz === 'ALL' ? 'Toutes tailles' : sz}
            </button>
          ))}
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ProductStatus)}
          className="mx-input px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">Tous statuts</option>
          <option value="Affiché">Affiché (Site 1)</option>
          <option value="Caché">Caché</option>
          <option value="Brouillon">Brouillon</option>
          <option value="Programmé">Programmé</option>
        </select>
      </div>

      {/* Unified Studio Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((p) => {
          const lvl = getStockLevel(p);
          const sizeOptions = parseAvailableSizes(p);
          const activeSize = selectedSizes[p.id] || p.size;
          const badgeTone =
            lvl.color === 'red'
              ? 'text-[#D32F2F] border-red-200'
              : lvl.color === 'yellow'
              ? 'text-[#B7791F] border-amber-200'
              : 'text-[#1A7F37] border-emerald-200';
          return (
            <div
              key={p.id}
              className="bg-white dark:bg-[#1B1814] border border-[#EFE7D3] dark:border-[#C9A86A]/20 rounded-[22px] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.06)] flex flex-col"
            >
              <div className="relative h-64 sm:h-72 bg-[#FDFCF8] dark:from-[#1E1A14] dark:to-[#16130F] p-5 flex items-center justify-center border-b border-[#EFE7D3]/80 dark:border-white/10">
                <span
                  className={`absolute top-3.5 end-3.5 z-10 bg-white/95 dark:bg-[#14120F]/90 border px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums shadow-sm ${badgeTone}`}
                >
                  {lvl.label} · {lvl.total}
                </span>
                <ProductImage
                  key={p.image}
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,0.16)]"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#7A6B52] dark:text-neutral-300">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      {statusIcon(p.status)}
                      {p.status}{p.status === 'Programmé' && p.scheduledAt ? ` (${p.scheduledAt})` : ''}
                    </span>
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FDF6E9] dark:bg-white/10 border border-[#E8DDC8] dark:border-white/10 text-[#111111] dark:text-white whitespace-nowrap">
                      {getDocLangBadge(p.lang || 'fr')}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-[#000000] dark:text-white text-lg sm:text-xl mt-1.5 leading-snug">
                    {p.name}
                  </h3>
                  {p.gradeType && (
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9A7B4A] mt-0.5">
                      {p.gradeType}
                    </div>
                  )}
                  <div className="text-[11px] text-[#6B6253] dark:text-neutral-400 tabular-nums mt-0.5">
                    SKU: {p.sku} · EAN: {p.barcode || 'à compléter'}
                  </div>
                  {p.description && (
                    <p className="mt-1.5 text-xs text-[#6B6253] dark:text-neutral-400 line-clamp-2 leading-relaxed" title={p.description}>
                      {p.description}
                    </p>
                  )}
                  {/* Selectable size chips */}
                  <div className="flex items-center gap-2 flex-wrap mt-3">
                    {sizeOptions.map((sz) => {
                      const isSel = activeSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSizes((prev) => ({ ...prev, [p.id]: sz }))}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                            isSel
                              ? 'bg-[#000000] text-white border-[#000000] dark:bg-[#C9A86A] dark:text-[#111111] dark:border-[#C9A86A]'
                              : 'bg-[#FFFDF8] dark:bg-white/5 text-[#111111] dark:text-neutral-200 border-[#E8DDC8] dark:border-white/15 hover:border-[#9A7B4A]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#F4F2EC] dark:border-white/10 pt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className={`text-xl sm:text-2xl font-extrabold tabular-nums ${p.salePrice > 0 ? 'text-[#000000] dark:text-white' : 'text-[#9A7B4A]'}`}>
                      {p.salePrice > 0 ? formatMAD(p.salePrice) : 'à compléter'}
                    </div>
                    {canSeeFinance && (
                      <div className="text-[11px] text-[#64748B] tabular-nums text-end">
                        Achat: {p.purchasePrice > 0 ? formatMAD(p.purchasePrice) : '—'}
                        {p.salePrice > 0 && p.purchasePrice > 0 ? ` · +${formatMAD(p.salePrice - p.purchasePrice)}` : ''}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePage('sales')}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-b from-[#C69A5B] to-[#9A7B4A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-105 transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      {ui('sell')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailShowOriginal(false);
                        setQrProduct(p);
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-white/5 border border-[#E8DDC8] dark:border-white/15 text-[#000000] dark:text-white text-xs font-semibold hover:bg-[#FAF7F0] dark:hover:bg-white/10 transition"
                    >
                      {ui('details')}
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-0.5">
                    <button
                      onClick={() => setHistoryProduct(p)}
                      aria-label="Historique"
                      className="w-7 h-7 rounded-full border border-[#EAE7E0] dark:border-white/15 flex items-center justify-center text-[#000000] dark:text-white hover:bg-[#F8F6F1] dark:hover:bg-white/10"
                    >
                      <History className="w-3.5 h-3.5" />
                    </button>
                    {isOwner && (
                      <>
                        <button
                          onClick={() => setEditing(p)}
                          aria-label="Modifier"
                          className="w-7 h-7 rounded-full border border-[#EAE7E0] dark:border-white/15 flex items-center justify-center text-[#000000] dark:text-white hover:bg-[#F8F6F1] dark:hover:bg-white/10"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p)}
                          aria-label="Supprimer"
                          className="w-7 h-7 rounded-full border border-red-200 dark:border-red-500/30 flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#000000]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={saveProduct} className="mx-card w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#000000] dark:text-white">
                {editing.id ? 'Modifier le produit' : 'Nouveau produit'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="w-8 h-8 rounded-full bg-[#F8F6F1] flex items-center justify-center">
                <X className="w-4 h-4 text-[#000000]" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2 flex items-center gap-3 p-3 rounded-xl bg-[#FDFCF8] border border-[#EFE7D3]">
                <input
                  ref={modalPhotoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleModalPhotoChange}
                />
                <div className="w-20 h-20 rounded-xl bg-white border border-[#E8DDC8] p-1.5 flex items-center justify-center shrink-0">
                  <ProductImage
                    key={(editShowOriginal && editing.originalImage) ? editing.originalImage : (editing.image || 'empty')}
                    src={(editShowOriginal && editing.originalImage) ? editing.originalImage : (editing.image || '')}
                    alt={editing.name || 'MOTORXIA'}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => modalPhotoInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-[#000000] text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#C9A86A]" />
                      {ui('takePhoto')}
                    </button>
                    {editing.originalImage && (
                      <div className="inline-flex rounded-full border border-[#E8DDC8] p-0.5 bg-white">
                        <button
                          type="button"
                          onClick={() => setEditShowOriginal(false)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${!editShowOriginal ? 'bg-[#000000] text-white' : 'text-[#666666]'}`}
                        >
                          {ui('proPhoto')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditShowOriginal(true)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${editShowOriginal ? 'bg-[#000000] text-white' : 'text-[#666666]'}`}
                        >
                          {ui('originalPhoto')}
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-[10.5px] text-[#7A6B52]">{ui('photoStudioHint')}</p>
                </div>
              </div>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[#000000]">Nom</span>
                <input required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#000000]">Taille</span>
                <select value={editing.size || '5L'} onChange={(e) => setEditing({ ...editing, size: e.target.value as ProductSize })} className="mx-input w-full px-3 py-2">
                  <option>1L</option><option>1.8L</option><option>4L</option><option>5L</option><option>20L</option><option>200L</option><option>500GM</option><option>1KGS</option><option>5KGS</option><option>15KGS</option><option>180KGS</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#000000]">Statut</span>
                <select value={editing.status || 'Brouillon'} onChange={(e) => setEditing({ ...editing, status: e.target.value as ProductStatus })} className="mx-input w-full px-3 py-2">
                  <option value="Brouillon">Brouillon (Site 2 seul)</option>
                  <option value="Caché">Caché (en stock)</option>
                  <option value="Affiché">Affiché (Site 1)</option>
                  <option value="Programmé">Programmé</option>
                </select>
              </label>
              {editing.status === 'Programmé' && (
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-[#000000]">Heure publication auto</span>
                  <input value={editing.scheduledAt || 'Samedi 10:00'} onChange={(e) => setEditing({ ...editing, scheduledAt: e.target.value })} className="mx-input w-full px-3 py-2" />
                </label>
              )}
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Code-barres (EAN)</span>
                <input placeholder="à compléter" value={editing.barcode || ''} onChange={(e) => setEditing({ ...editing, barcode: e.target.value })} className="mx-input w-full px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Type / Grade</span>
                <input placeholder="SYNTHETIC, MINERAL..." value={editing.gradeType || ''} onChange={(e) => setEditing({ ...editing, gradeType: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Packs disponibles</span>
                <input value={editing.availablePacks || ''} onChange={(e) => setEditing({ ...editing, availablePacks: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Grades de viscosité</span>
                <input value={editing.viscosityGrades || ''} onChange={(e) => setEditing({ ...editing, viscosityGrades: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[#111111] dark:text-white">Normes / Spécifications</span>
                <input value={editing.specs || ''} onChange={(e) => setEditing({ ...editing, specs: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Prix d’achat (DH)</span>
                <input type="number" min={0} value={editing.purchasePrice ?? 0} onChange={(e) => setEditing({ ...editing, purchasePrice: Number(e.target.value) })} className="mx-input w-full px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#111111] dark:text-white">Prix de vente (DH)</span>
                <input type="number" min={0} value={editing.salePrice ?? 0} onChange={(e) => setEditing({ ...editing, salePrice: Number(e.target.value) })} className="mx-input w-full px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[#111111] dark:text-white">Description</span>
                <textarea rows={3} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mx-input w-full px-3 py-2" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="mx-btn-outline px-4 py-2 text-xs font-semibold">Annuler</button>
              <button type="submit" className="mx-btn-primary px-5 py-2 text-xs font-semibold">Enregistrer</button>
            </div>
          </form>
        </div>
      )}

      {/* Details / QR / Original Photo Modal */}
      {qrProduct && (
        <div className="fixed inset-0 z-50 bg-[#000000]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="mx-card w-full max-w-sm p-6 text-center space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FDF6E9] border border-[#E8DDC8] text-[#111111]">
                {getDocLangBadge(qrProduct.lang || 'fr')}
              </span>
              <button onClick={() => setQrProduct(null)} className="w-7 h-7 rounded-full bg-[#F8F6F1] flex items-center justify-center">
                <X className="w-4 h-4 text-[#000000]" />
              </button>
            </div>
            <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">{qrProduct.name} ({qrProduct.size})</h3>
            <div className="h-44 rounded-2xl bg-[#FDFCF8] border border-[#EFE7D3] p-3 flex items-center justify-center">
              <ProductImage
                key={detailShowOriginal && qrProduct.originalImage ? qrProduct.originalImage : qrProduct.image}
                src={detailShowOriginal && qrProduct.originalImage ? qrProduct.originalImage : qrProduct.image}
                alt={qrProduct.name}
                className="h-full w-full object-contain drop-shadow-[0_12px_12px_rgba(0,0,0,0.14)]"
              />
            </div>
            {qrProduct.originalImage && (
              <div className="inline-flex rounded-full border border-[#E8DDC8] p-0.5 bg-[#FDFCF8]">
                <button
                  type="button"
                  onClick={() => setDetailShowOriginal(false)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${!detailShowOriginal ? 'bg-[#000000] text-white' : 'text-[#666666]'}`}
                >
                  {ui('proPhoto')}
                </button>
                <button
                  type="button"
                  onClick={() => setDetailShowOriginal(true)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${detailShowOriginal ? 'bg-[#000000] text-white' : 'text-[#666666]'}`}
                >
                  {ui('originalPhoto')}
                </button>
              </div>
            )}
            {(qrProduct.availablePacks || qrProduct.viscosityGrades || qrProduct.specs) && (
              <div className="text-start space-y-1 text-xs text-[#444444] dark:text-neutral-300 bg-[#FAF9F6] dark:bg-white/5 rounded-xl p-3 border border-[#EFE7D3]/70 dark:border-white/10">
                {qrProduct.availablePacks && <div><strong className="text-[#111111] dark:text-white">Packs :</strong> {qrProduct.availablePacks}</div>}
                {qrProduct.viscosityGrades && <div><strong className="text-[#111111] dark:text-white">Grades :</strong> {qrProduct.viscosityGrades}</div>}
                {qrProduct.specs && <div><strong className="text-[#111111] dark:text-white">Normes :</strong> {qrProduct.specs}</div>}
              </div>
            )}
            <div className="mx-auto w-fit p-3 bg-white border border-[#EAE7E0] rounded-2xl">
              <QRCodeSVG value={qrProduct.barcode || qrProduct.sku} size={120} fgColor="#000000" />
            </div>
            <div className="text-xs font-mono tabular-nums text-[#777777]">
              {qrProduct.barcode || 'EAN à compléter'} · {qrProduct.salePrice > 0 ? formatMAD(qrProduct.salePrice) : 'Prix à compléter'}
            </div>
            <button onClick={() => setQrProduct(null)} className="mx-btn-primary w-full py-2 text-xs font-semibold">Fermer</button>
          </div>
        </div>
      )}

      {/* Photo Studio Processing Overlay */}
      {processingPhoto && (
        <div className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1B1814] border border-[#EFE7D3] dark:border-[#C9A86A]/30 rounded-[22px] p-6 max-w-xs w-full text-center space-y-3 shadow-2xl">
            <Sparkles className="w-9 h-9 text-[#9A7B4A] mx-auto animate-pulse" />
            <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">{ui('processingPhoto')}</h3>
            <p className="text-xs text-[#7A6B52] dark:text-neutral-300 leading-relaxed">{ui('processingHint')}</p>
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-[#F4EFE3] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C69A5B] to-[#9A7B4A] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(5, photoProgress))}%` }}
                />
              </div>
              <div className="text-[11px] font-bold tabular-nums text-[#9A7B4A]">
                {photoStage ? `${photoStage} · ` : ''}{Math.min(100, Math.max(5, photoProgress))}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyProduct && (
        <div className="fixed inset-0 z-50 bg-[#000000]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="mx-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#000000]">Historique · {historyProduct.name}</h3>
              <button onClick={() => setHistoryProduct(null)} className="w-8 h-8 rounded-full bg-[#F8F6F1] flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {historyProduct.history.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6] text-xs">
                  <div className="flex justify-between font-semibold text-[#000000]">
                    <span>{h.action}</span>
                    <span className="tabular-nums text-[11px] font-normal text-[#64748B]">{h.date}</span>
                  </div>
                  <div className="text-[#334155] mt-0.5">{h.details} — <span className="text-[#111111]">{h.by}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Simulated Barcode Scanner Modal */}
      {scanOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="mx-card w-full max-w-sm p-6 text-center space-y-4">
            <ScanBarcode className="w-10 h-10 text-[#111111] mx-auto" />
            <h3 className="font-serif text-lg font-bold text-[#000000]">Scanner code-barres / QR</h3>
            <p className="text-xs text-[#64748B]">Sélectionnez un produit pour simuler la lecture caméra :</p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto text-left">
              {state.products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSearch(p.barcode || p.sku);
                    setScanOpen(false);
                    showToast(`Code scanné : ${p.name}`, 'success');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#F0EDE6] border border-[#EAE7E0] text-xs flex justify-between"
                >
                  <span className="font-medium text-[#000000] truncate">{p.name} ({p.size})</span>
                  <span className="tabular-nums text-[#64748B]">{p.barcode ? p.barcode.slice(-5) : 'à compléter'}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setScanOpen(false)} className="mx-btn-outline w-full py-2 text-xs font-semibold">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- 3. STOCK ---------------- */
export const StockPage: React.FC = () => {
  const { state, setState, currentUser, canSeeFinance, getStockLevel, showToast, triggerBackup, t } = useApp();
  const [moveType, setMoveType] = useState<'IN' | 'OUT'>('IN');
  const [productId, setProductId] = useState(state.products[0]?.id || '');
  const [qty, setQty] = useState(5);
  const [location, setLocation] = useState<StockLocation>('Dépôt');
  const [party, setParty] = useState('Maghreb Lubrifiants SA');
  const [note, setNote] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'IN' | 'OUT' | 'DAMAGED' | 'RETURN'>('ALL');

  const isWarehouse = currentUser?.role === 'warehouse';

  const submitMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const product = state.products.find((p) => p.id === productId);
    if (!product || qty <= 0) return;

    const unitPrice = moveType === 'IN' ? product.purchasePrice : product.salePrice;
    const ts = nowTimestamp();

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== product.id) return p;
        const delta = moveType === 'IN' ? qty : -qty;
        return {
          ...p,
          stockShop: location === 'Magasin' ? Math.max(0, p.stockShop + delta) : p.stockShop,
          stockWarehouse: location === 'Dépôt' ? Math.max(0, p.stockWarehouse + delta) : p.stockWarehouse,
        };
      }),
      stockMovements: [
        {
          id: `sm-${Date.now()}`,
          type: moveType,
          productId: product.id,
          productName: `${product.name} (${product.size})`,
          qty,
          unitPrice,
          totalPrice: unitPrice * qty,
          who: currentUser?.name || 'Magasinier',
          party: party || (moveType === 'IN' ? 'Fournisseur' : 'Client'),
          location,
          timestamp: ts,
          note: note || (moveType === 'IN' ? 'Entrée stock' : 'Sortie stock'),
        },
        ...prev.stockMovements,
      ],
    }));
    triggerBackup('Cloud Auto', 'Vente / Stock');
    showToast(`${moveType === 'IN' ? 'Entrée' : 'Sortie'} enregistrée : ${qty}× ${product.name}`, 'success');
    setNote('');
  };

  const levelStyles: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    yellow: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    blue: 'bg-[#EAF2FF] text-[#1E5AA8] border-[#CFE0F5]',
  };

  const movements = state.stockMovements.filter((m) => filterType === 'ALL' || m.type === filterType);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
          {t('Stock & Mouvements', 'الستوك والدخول / الخروج')}
        </h1>
        <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
          Vert = bon · Jaune = faible (&lt;{state.settings.stockLowThreshold}) · Rouge = 0 (Non disponible Site 1) · Bleu = nouveau
        </p>
      </div>

      {/* Summary Colors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { key: 'green', label: 'Bon stock', count: state.products.filter((p) => getStockLevel(p).color === 'green').length, cls: 'text-emerald-700' },
          { key: 'yellow', label: `Faible (<${state.settings.stockLowThreshold})`, count: state.products.filter((p) => getStockLevel(p).color === 'yellow').length, cls: 'text-amber-700' },
          { key: 'red', label: 'Rupture (0)', count: state.products.filter((p) => getStockLevel(p).color === 'red').length, cls: 'text-red-600' },
          { key: 'blue', label: 'Nouveaux', count: state.products.filter((p) => getStockLevel(p).color === 'blue').length, cls: 'text-[#111111]' },
        ].map((c) => (
          <div key={c.key} className="mx-card p-4">
            <div className="text-xs text-[#64748B]">{c.label}</div>
            <div className={`text-2xl font-bold tabular-nums mt-1 ${c.cls}`}>{c.count}</div>
          </div>
        ))}
      </div>

      {/* Stock Movement Form + Inventory Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={submitMovement} className="mx-card p-5 space-y-3.5 h-fit">
          <div className="flex items-center gap-1.5 p-1 bg-[#F8F6F1] rounded-full">
            <button
              type="button"
              onClick={() => { setMoveType('IN'); setParty('Maghreb Lubrifiants SA'); }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 ${moveType === 'IN' ? 'mx-btn-primary' : 'text-[#000000]'}`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" /> Entrée (IN)
            </button>
            <button
              type="button"
              onClick={() => { setMoveType('OUT'); setParty('Garage Atlas Marrakech'); }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 ${moveType === 'OUT' ? 'mx-btn-primary' : 'text-[#000000]'}`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" /> Sortie (OUT)
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#000000]">Produit</span>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} className="mx-input w-full px-3 py-2">
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.size}) — Dispo: {p.stockShop + p.stockWarehouse}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-[#000000]">Quantité</span>
              <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mx-input w-full px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-[#000000]">Lieu</span>
              <select value={location} onChange={(e) => setLocation(e.target.value as StockLocation)} className="mx-input w-full px-3 py-2">
                <option value="Dépôt">Dépôt</option>
                <option value="Magasin">Magasin</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#000000]">{moveType === 'IN' ? 'Fournisseur' : 'Destination / Qui a pris'}</span>
            <input value={party} onChange={(e) => setParty(e.target.value)} className="mx-input w-full px-3 py-2" />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#000000]">Note</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Bon # / motif" className="mx-input w-full px-3 py-2" />
          </label>
          <button type="submit" className="mx-btn-primary w-full py-2.5 text-xs font-semibold">
            Valider {moveType === 'IN' ? 'Entrée' : 'Sortie'} Stock
          </button>
        </form>

        <div className="mx-card p-5 lg:col-span-2 overflow-x-auto">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-3">Inventaire Magasin & Dépôt</h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#F0EDE6] text-[#777777]">
                <th className="py-2 pr-3">Produit</th>
                <th className="py-2 px-2 text-right">Magasin</th>
                <th className="py-2 px-2 text-right">Dépôt</th>
                <th className="py-2 px-2 text-right">Abîmé</th>
                <th className="py-2 px-2 text-right">Total</th>
                <th className="py-2 pl-2">État</th>
              </tr>
            </thead>
            <tbody>
              {state.products.map((p) => {
                const lvl = getStockLevel(p);
                return (
                  <tr key={p.id} className="border-b border-[#F8F6F1] last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-[#0F172A] dark:text-white">
                      {p.name} <span className="text-[#64748B]">({p.size})</span>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums">{p.stockShop}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums">{p.stockWarehouse}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-red-600">{p.stockDamaged}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums font-bold text-[#000000] dark:text-white">{lvl.total}</td>
                    <td className="py-2.5 pl-2">
                      <span className={`inline-block px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${levelStyles[lvl.color]}`}>
                        {lvl.label}{lvl.color === 'red' ? ' · Site 1 off' : ''}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exact Movements Log */}
      <div className="mx-card p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">
            Journal détaillé (à la seconde)
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['ALL', 'IN', 'OUT', 'DAMAGED', 'RETURN'] as const).map((ft) => (
              <button
                key={ft}
                onClick={() => setFilterType(ft)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium ${filterType === ft ? 'bg-[#000000] text-white' : 'bg-[#F8F6F1] text-[#000000]'}`}
              >
                {ft === 'ALL' ? 'Tous' : ft}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-2">Date & Heure</th>
              <th className="py-2 px-2">Type</th>
              <th className="py-2 px-2">Produit</th>
              <th className="py-2 px-2 text-right">Qté</th>
              {!isWarehouse && canSeeFinance && <th className="py-2 px-2 text-right">Prix</th>}
              <th className="py-2 px-2">Qui</th>
              <th className="py-2 px-2">Tiers / Lieu</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 tabular-nums text-[#777777] whitespace-nowrap">{m.timestamp}</td>
                <td className="py-2.5 px-2 font-semibold text-[#000000]">{m.type}</td>
                <td className="py-2.5 px-2 font-medium">{m.productName}</td>
                <td className="py-2.5 px-2 text-right tabular-nums font-bold">{m.type === 'IN' || m.type === 'RETURN' ? `+${m.qty}` : `-${m.qty}`}</td>
                {!isWarehouse && canSeeFinance && (
                  <td className="py-2.5 px-2 text-right tabular-nums">{formatMAD(m.unitPrice)}</td>
                )}
                <td className="py-2.5 px-2">{m.who}</td>
                <td className="py-2.5 px-2 text-[#64748B]">{m.party} · {m.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- 4. SALES + QUICK SALE ---------------- */
export const SalesPage: React.FC = () => {
  const { state, setState, currentUser, canSeeFinance, showToast, setPrintDoc, triggerBackup, t } = useApp();
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [clientId, setClientId] = useState<string>(state.clients[0]?.id || '');
  const [payment, setPayment] = useState<PaymentMethod>('Cash');
  const [city, setCity] = useState('Marrakech Centre');
  const [scanCode, setScanCode] = useState('');
  const [plafondBlock, setPlafondBlock] = useState<string | null>(null);

  const selectedClient = state.clients.find((c) => c.id === clientId);
  const subtotal = useMemo(() => cart.reduce((a, it) => a + it.qty * it.unitSalePrice, 0), [cart]);
  const costTotal = useMemo(() => cart.reduce((a, it) => a + it.qty * it.unitPurchasePrice, 0), [cart]);
  const zone = state.settings.deliveryZones.find((z) => z.city === city);
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= state.settings.freeDeliveryThreshold ? 0 : zone?.price || 0;
  const tva = state.settings.tvaEnabled ? Math.round(subtotal * (state.settings.tvaRate / 100)) : 0;
  const total = subtotal + deliveryFee + tva;
  const profit = subtotal - costTotal;

  const addProductToCart = (p: Product) => {
    if (p.stockShop + p.stockWarehouse <= 0) {
      showToast(`${p.name} est en rupture de stock`, 'error');
      return;
    }
    setPlafondBlock(null);
    setCart((prev) => {
      const ex = prev.find((i) => i.productId === p.id);
      if (ex) {
        return prev.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { productId: p.id, name: p.name, size: p.size, qty: 1, unitSalePrice: p.salePrice, unitPurchasePrice: p.purchasePrice }];
    });
  };

  const handleScanEnter = (e: React.FormEvent) => {
    e.preventDefault();
    const p = state.products.find((x) => x.barcode === scanCode.trim() || x.sku.toLowerCase() === scanCode.trim().toLowerCase());
    if (p) {
      addProductToCart(p);
      setScanCode('');
      showToast(`Ajouté : ${p.name}`, 'success');
    } else {
      showToast('Code-barres introuvable', 'error');
    }
  };

  const finalizeSale = (overridePayment?: PaymentMethod) => {
    if (cart.length === 0) return;
    const pay = overridePayment || payment;

    if (pay === 'Crédit' && selectedClient) {
      const nextDebt = selectedClient.debt + total;
      if (nextDebt > selectedClient.creditLimit) {
        setPlafondBlock(
          `Client dépasse le plafond (${formatMAD(nextDebt)} > ${formatMAD(selectedClient.creditLimit)}). Il doit payer l'ancien d'abord.`
        );
        return;
      }
      if (nextDebt >= selectedClient.creditLimit * 0.8) {
        showToast(`Alerte 80% : ${selectedClient.name} proche du plafond (${formatMAD(selectedClient.creditLimit - nextDebt)} restants)`, 'info');
      }
    }

    const invNum = `FAC-2026-${String(149 + state.sales.length).padStart(4, '0')}`;
    const ts = nowTimestamp();
    const saleObj = {
      id: `s-${Date.now()}`,
      invoiceNumber: invNum,
      date: todayDate(),
      clientId: selectedClient?.id,
      clientName: selectedClient?.name || 'Client Passage',
      commercialId: currentUser?.id || 'u-owner',
      commercialName: currentUser?.name || 'Propriétaire',
      items: cart,
      subtotal,
      deliveryFee,
      tva,
      total,
      costTotal,
      profit,
      payment: pay,
      city,
    };

    const doc: BusinessDocument = {
      id: `doc-${Date.now()}`,
      number: invNum,
      type: 'Facture',
      date: todayDate(),
      partyName: selectedClient?.name || 'Client Passage',
      partyType: 'Client',
      city,
      address: selectedClient?.address || 'Comptoir Magasin',
      phone: selectedClient?.phone || state.settings.phone,
      items: cart.map((it) => ({ productId: it.productId, name: `${it.name} (${it.size})`, qty: it.qty, unitPrice: it.unitSalePrice })),
      subtotal,
      deliveryFee,
      tvaRate: state.settings.tvaEnabled ? state.settings.tvaRate : 0,
      tvaAmount: tva,
      total,
      payment: pay,
      createdBy: currentUser?.name || 'Propriétaire',
      lang: state.settings.language,
    };

    setState((prev) => ({
      ...prev,
      sales: [saleObj, ...prev.sales],
      documents: [doc, ...prev.documents],
      products: prev.products.map((p) => {
        const it = cart.find((c) => c.productId === p.id);
        if (!it) return p;
        const fromShop = Math.min(p.stockShop, it.qty);
        const rem = it.qty - fromShop;
        return {
          ...p,
          stockShop: p.stockShop - fromShop,
          stockWarehouse: Math.max(0, p.stockWarehouse - rem),
          soldThisMonth: p.soldThisMonth + it.qty,
        };
      }),
      clients: prev.clients.map((c) =>
        c.id === selectedClient?.id
          ? {
              ...c,
              debt: pay === 'Crédit' ? c.debt + total : c.debt,
              debtSince: pay === 'Crédit' && !c.debtSince ? todayDate() : c.debtSince,
              purchasesCount: c.purchasesCount + 1,
              totalSpent: c.totalSpent + total,
              loyaltyPoints: c.loyaltyPoints + Math.floor(total / 100),
              lastPurchase: todayDate(),
            }
          : c
      ),
      stockMovements: [
        ...cart.map((it) => ({
          id: `sm-${Date.now()}-${it.productId}`,
          type: 'OUT' as const,
          productId: it.productId,
          productName: `${it.name} (${it.size})`,
          qty: it.qty,
          unitPrice: it.unitSalePrice,
          totalPrice: it.qty * it.unitSalePrice,
          who: currentUser?.name || 'Propriétaire',
          party: selectedClient?.name || 'Client Passage',
          location: 'Magasin' as StockLocation,
          timestamp: ts,
          note: `Vente rapide ${invNum}`,
        })),
        ...prev.stockMovements,
      ],
    }));

    triggerBackup('Cloud Auto', 'Vente / Stock');
    setCart([]);
    setPlafondBlock(null);
    showToast(`Vente validée · Facture ${invNum} créée & stock mis à jour`, 'success');
    if (state.settings.autoPrintOnSale) {
      setPrintDoc(doc);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
          {t('Ventes & Vente Rapide', 'المبيعات والبيع السريع')}
        </h1>
        <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
          Scanner → Vendre → Facture auto · Stock déduit · Contrôle plafond crédit
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Product Quick Pick */}
        <div className="lg:col-span-2 space-y-4">
          <form onSubmit={handleScanEnter} className="mx-card p-3 flex items-center gap-2">
            <ScanBarcode className="w-5 h-5 text-[#111111] ml-1 shrink-0" />
            <input
              value={scanCode}
              onChange={(e) => setScanCode(e.target.value)}
              placeholder="Scanner code-barres ou taper SKU (ex: MX-SAE40-1L)..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button type="submit" className="mx-btn-primary px-4 py-1.5 text-xs font-semibold">Ajouter</button>
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {state.products.map((p) => {
              const totalStock = p.stockShop + p.stockWarehouse;
              return (
                <button
                  key={p.id}
                  onClick={() => addProductToCart(p)}
                  disabled={totalStock <= 0}
                  className="mx-card p-3 text-left hover:border-[#111111] disabled:opacity-50 transition-all flex flex-col justify-between"
                >
                  <div className="h-24 bg-[#FAF9F6] rounded-xl p-1.5 mb-2 flex items-center justify-center">
                    <ProductImage src={p.image} alt={p.name} className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-[#000000] dark:text-white line-clamp-1">{p.name}</div>
                    <div className="flex justify-between items-baseline mt-1">
                      <span className={`text-sm font-bold tabular-nums ${p.salePrice > 0 ? 'text-[#111111]' : 'text-[#9A7B4A]'}`}>
                        {p.salePrice > 0 ? formatMAD(p.salePrice) : 'à compléter'}
                      </span>
                      <span className="text-[10px] text-[#64748B] tabular-nums">{p.size} · {totalStock} u.</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart & Checkout */}
        <div className="mx-card p-5 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Panier rapide</h2>
            <span className="text-xs font-semibold text-[#111111] tabular-nums">{cart.reduce((a, b) => a + b.qty, 0)} art.</span>
          </div>

          {cart.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#64748B] border border-dashed border-[#EAE7E0] rounded-2xl">
              Cliquez sur un produit ou scannez un code-barres
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {cart.map((it) => (
                <div key={it.productId} className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-[#F4F2EC]">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#000000] truncate">{it.name} ({it.size})</div>
                    <div className="text-[#64748B] tabular-nums">{formatMAD(it.unitSalePrice)} / u.</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => setCart((prev) => prev.map((x) => x.productId === it.productId ? { ...x, qty: Math.max(0, x.qty - 1) } : x).filter((x) => x.qty > 0))} className="w-6 h-6 rounded-full bg-[#F8F6F1] text-[#000000] font-bold">−</button>
                    <span className="w-5 text-center font-bold tabular-nums">{it.qty}</span>
                    <button onClick={() => setCart((prev) => prev.map((x) => x.productId === it.productId ? { ...x, qty: x.qty + 1 } : x))} className="w-6 h-6 rounded-full bg-[#F8F6F1] text-[#000000] font-bold">+</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <span className="font-semibold text-[#000000]">Client</span>
              <select value={clientId} onChange={(e) => { setClientId(e.target.value); setPlafondBlock(null); }} className="mx-input w-full px-3 py-2">
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} (Dette: {c.debt}/{c.creditLimit} DH)</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="font-semibold text-[#000000]">Paiement</span>
                <select value={payment} onChange={(e) => { setPayment(e.target.value as PaymentMethod); setPlafondBlock(null); }} className="mx-input w-full px-3 py-2">
                  <option value="Cash">Cash</option>
                  <option value="Virement">Virement</option>
                  <option value="Crédit">Crédit</option>
                  {state.settings.gatewayCmi && <option value="CMI">CMI (Carte Marocaine)</option>}
                  {state.settings.gatewayCashPlus && <option value="CashPlus">CashPlus / WafaCash</option>}
                  <option value="Carte">Apple / Google Pay</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#000000]">Livraison</span>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="mx-input w-full px-3 py-2">
                  {state.settings.deliveryZones.map((z) => (
                    <option key={z.id} value={z.city}>{z.city} ({z.price} DH)</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {plafondBlock && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" /> Crédit bloqué
              </div>
              <p>{plafondBlock}</p>
              <button onClick={() => finalizeSale('Cash')} className="px-3 py-1.5 rounded-full bg-[#000000] text-white font-semibold">
                Vendre Cash à la place
              </button>
            </div>
          )}

          <div className="border-t border-[#F0EDE6] pt-3 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between"><span>Sous-total</span><span>{formatMAD(subtotal)}</span></div>
            <div className="flex justify-between"><span>Livraison {subtotal >= state.settings.freeDeliveryThreshold && subtotal > 0 ? '(offerte)' : ''}</span><span>{formatMAD(deliveryFee)}</span></div>
            {tva > 0 && <div className="flex justify-between"><span>TVA ({state.settings.tvaRate}%)</span><span>{formatMAD(tva)}</span></div>}
            <div className="flex justify-between text-base font-bold text-[#000000] pt-1">
              <span>TOTAL</span><span>{formatMAD(total)}</span>
            </div>
            {canSeeFinance && cart.length > 0 && (
              <div className="flex justify-between text-[11px] text-[#8A6D2B] pt-1">
                <span>Profit estimé (Achat {formatMAD(costTotal)})</span>
                <span className="font-bold">+{formatMAD(profit)}</span>
              </div>
            )}
          </div>

          <button disabled={cart.length === 0} onClick={() => finalizeSale()} className="mx-btn-primary w-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Vendre & Créer Facture
          </button>
        </div>
      </div>

      {/* Recent Sales Table */}
      <div className="mx-card p-5 overflow-x-auto">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-3">Dernières ventes</h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-2">Facture</th>
              <th className="py-2 px-2">Date</th>
              <th className="py-2 px-2">Client</th>
              <th className="py-2 px-2">Paiement</th>
              <th className="py-2 px-2 text-right">Total</th>
              {canSeeFinance && <th className="py-2 px-2 text-right">Profit</th>}
              <th className="py-2 pl-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.sales.map((s) => (
              <tr key={s.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 font-semibold text-[#000000] tabular-nums">{s.invoiceNumber}</td>
                <td className="py-2.5 px-2 tabular-nums text-[#64748B]">{s.date}</td>
                <td className="py-2.5 px-2">{s.clientName}</td>
                <td className="py-2.5 px-2">{s.payment}</td>
                <td className="py-2.5 px-2 text-right tabular-nums font-bold">{formatMAD(s.total)}</td>
                {canSeeFinance && <td className="py-2.5 px-2 text-right tabular-nums text-[#8A6D2B] font-semibold">+{formatMAD(s.profit)}</td>}
                <td className="py-2.5 pl-2 text-right">
                  <button
                    onClick={() =>
                      setPrintDoc({
                        id: s.id,
                        number: s.invoiceNumber,
                        type: 'Facture',
                        date: s.date,
                        partyName: s.clientName,
                        partyType: 'Client',
                        city: s.city,
                        address: s.city,
                        phone: state.settings.phone,
                        items: s.items.map((i) => ({ productId: i.productId, name: `${i.name} (${i.size})`, qty: i.qty, unitPrice: i.unitSalePrice })),
                        subtotal: s.subtotal,
                        deliveryFee: s.deliveryFee,
                        tvaRate: 0,
                        tvaAmount: s.tva,
                        total: s.total,
                        payment: s.payment,
                        createdBy: s.commercialName,
                        lang: state.settings.language,
                      })
                    }
                    className="inline-flex items-center gap-1 text-[#111111] font-semibold hover:underline"
                  >
                    <Printer className="w-3.5 h-3.5" /> Imprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
