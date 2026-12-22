import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Inbox,
  Users,
  UserCheck,
  Building2,
  Truck,
  FileText,
  Wallet,
  RotateCcw,
  Receipt,
  CreditCard,
  MapPin,
  FileSignature,
  Tag,
  Trophy,
  BarChart3,
  RefreshCw,
  Bell,
  StickyNote,
  Cloud,
  Printer,
  Shield,
  Settings,
  Lightbulb,
  Menu,
  X,
  LogOut,
  Search,
  Sparkles,
} from 'lucide-react';
import { AppProvider, useApp } from './erp/store';
import { PageId } from './erp/types';
import { GROUP_LABELS, NAV_LABELS } from './erp/i18n';
import { LoginScreen } from './erp/components/LoginScreen';
import { LanguageSwitcher } from './erp/components/LanguageSwitcher';
import { MoroccanSidePattern, MotorxiaLogo } from './erp/components/Brand';
import { PrintModal } from './erp/components/PrintModal';
import { DashboardPage, ProductsPage, StockPage, SalesPage } from './erp/pages/DashboardAndOps';
import { OrdersPage, ClientsPage, WorkersPage, SuppliersPage, DistributorsPage } from './erp/pages/OrdersClientsPeople';
import { DocumentsPage, CaissePage, ReturnsPage, ExpensesPage, DebtsPage } from './erp/pages/DocumentsAndFinance';
import { DeliveryPage, ContractsPage, OffersPage, TargetsPage, ReportsPage, PriceReviewPage } from './erp/pages/CommercialAndGrowth';
import { NotificationsPage, NotesPage, BackupPage, PrintingPage, SecurityPage, SettingsPage, AdvicePage } from './erp/pages/SystemAndSettings';
import { Growth2027Page } from './erp/pages/Growth2027Page';

interface NavEntry {
  id: PageId;
  fr: string;
  darija: string;
  icon: React.FC<{ className?: string }>;
  group: string;
}

const ALL_NAV_ITEMS: NavEntry[] = [
  { id: 'dashboard', fr: 'Tableau de bord', darija: 'لوحة القيادة', icon: LayoutDashboard, group: 'Opérations' },
  { id: 'sales', fr: 'Ventes / Rapide', darija: 'المبيعات', icon: ShoppingCart, group: 'Opérations' },
  { id: 'orders', fr: 'Commandes Site 1', darija: 'الكوموندات', icon: Inbox, group: 'Opérations' },
  { id: 'products', fr: 'Produits', darija: 'المنتجات', icon: Package, group: 'Opérations' },
  { id: 'stock', fr: 'Stock (IN / OUT)', darija: 'الستوك', icon: Boxes, group: 'Opérations' },

  { id: 'clients', fr: 'Clients', darija: 'الزبناء', icon: Users, group: 'Relations' },
  { id: 'workers', fr: 'Employés / Paie', darija: 'الخدامة', icon: UserCheck, group: 'Relations' },
  { id: 'suppliers', fr: 'Fournisseurs', darija: 'الموردين', icon: Building2, group: 'Relations' },
  { id: 'distributors', fr: 'Distributeurs', darija: 'الموزعين', icon: Truck, group: 'Relations' },

  { id: 'documents', fr: 'Documents', darija: 'الوثائق', icon: FileText, group: 'Finance' },
  { id: 'caisse', fr: 'Caisse', darija: 'الصندوق', icon: Wallet, group: 'Finance' },
  { id: 'returns', fr: 'Retours', darija: 'المرجوعات', icon: RotateCcw, group: 'Finance' },
  { id: 'expenses', fr: 'Dépenses', darija: 'المصاريف', icon: Receipt, group: 'Finance' },
  { id: 'debts', fr: 'Dettes & Plafond', darija: 'الديون والسقف', icon: CreditCard, group: 'Finance' },

  { id: 'delivery', fr: 'Livraisons', darija: 'التوصيل', icon: MapPin, group: 'Croissance' },
  { id: 'contracts', fr: 'Contrats', darija: 'العقود', icon: FileSignature, group: 'Croissance' },
  { id: 'offers', fr: 'Offres Site 1', darija: 'العروض', icon: Tag, group: 'Croissance' },
  { id: 'targets', fr: 'Objectifs', darija: 'الأهداف', icon: Trophy, group: 'Croissance' },
  { id: 'reports', fr: 'Rapports', darija: 'التقارير', icon: BarChart3, group: 'Croissance' },
  { id: 'price-review', fr: 'Révision Prix', darija: 'الأثمنة', icon: RefreshCw, group: 'Croissance' },
  { id: 'growth-2027', fr: 'Pro 2027 (IA)', darija: 'ذكاء ونمو 2027', icon: Sparkles, group: 'Croissance' },

  { id: 'notifications', fr: 'Notifications', darija: 'الإشعارات', icon: Bell, group: 'Système' },
  { id: 'notes', fr: 'Mes Notes', darija: 'ملاحظاتي', icon: StickyNote, group: 'Système' },
  { id: 'backup', fr: 'Backup Auto', darija: 'النسخ الاحتياطي', icon: Cloud, group: 'Système' },
  { id: 'printing', fr: 'Impression', darija: 'الطباعة', icon: Printer, group: 'Système' },
  { id: 'security', fr: 'Sécurité', darija: 'الأمان', icon: Shield, group: 'Système' },
  { id: 'settings', fr: 'Paramètres', darija: 'الإعدادات', icon: Settings, group: 'Système' },
  { id: 'advice', fr: 'Conseils Société', darija: 'نصائح الشركة', icon: Lightbulb, group: 'Système' },
];

const PageRenderer: React.FC<{ page: PageId }> = ({ page }) => {
  switch (page) {
    case 'dashboard': return <DashboardPage />;
    case 'products': return <ProductsPage />;
    case 'stock': return <StockPage />;
    case 'sales': return <SalesPage />;
    case 'orders': return <OrdersPage />;
    case 'clients': return <ClientsPage />;
    case 'workers': return <WorkersPage />;
    case 'suppliers': return <SuppliersPage />;
    case 'distributors': return <DistributorsPage />;
    case 'documents': return <DocumentsPage />;
    case 'caisse': return <CaissePage />;
    case 'returns': return <ReturnsPage />;
    case 'expenses': return <ExpensesPage />;
    case 'debts': return <DebtsPage />;
    case 'delivery': return <DeliveryPage />;
    case 'contracts': return <ContractsPage />;
    case 'offers': return <OffersPage />;
    case 'targets': return <TargetsPage />;
    case 'reports': return <ReportsPage />;
    case 'price-review': return <PriceReviewPage />;
    case 'notifications': return <NotificationsPage />;
    case 'notes': return <NotesPage />;
    case 'backup': return <BackupPage />;
    case 'printing': return <PrintingPage />;
    case 'security': return <SecurityPage />;
    case 'settings': return <SettingsPage />;
    case 'advice': return <AdvicePage />;
    case 'growth-2027': return <Growth2027Page />;
  }
};

const ErpShell: React.FC = () => {
  const {
    currentUser,
    activePage,
    setActivePage,
    canAccessPage,
    logout,
    state,
    toast,
    ui,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  if (!currentUser) {
    return (
      <>
        <LoginScreen />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-black text-white text-xs font-semibold shadow-lg whitespace-nowrap">
            {toast.message}
          </div>
        )}
      </>
    );
  }

  const activeLang = state.settings.language;
  const getNavLabel = (id: PageId) => NAV_LABELS[id]?.[activeLang] || NAV_LABELS[id]?.fr || id;
  const getGroupLabel = (grp: string) => GROUP_LABELS[grp]?.[activeLang] || grp;

  const allowedItems = ALL_NAV_ITEMS.filter((item) => canAccessPage(item.id));
  const filteredNav = allowedItems.filter((item) => {
    const q = navSearch.toLowerCase();
    return (
      !q ||
      item.fr.toLowerCase().includes(q) ||
      item.darija.includes(navSearch) ||
      getNavLabel(item.id).toLowerCase().includes(q)
    );
  });
  const groups = Array.from(new Set(filteredNav.map((i) => i.group)));

  const unreadCount = state.notifications.filter(
    (n) => !n.read && (currentUser.role === 'owner' || n.roles.includes(currentUser.role))
  ).length;

  const mobileTabs = allowedItems.slice(0, 4);

  const navigate = (id: PageId) => {
    setActivePage(id);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-[#E8DDC8] dark:border-[#C9A86A]/20 flex items-center justify-between">
        <MotorxiaLogo compact />
        <button
          onClick={() => setDrawerOpen(false)}
          aria-label="Fermer menu"
          className="lg:hidden w-8 h-8 rounded-full bg-[#FFF9EE] border border-[#E8DDC8] text-[#111111] flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role summary */}
      <div className="px-4 py-3 border-b border-[#E8DDC8] dark:border-[#C9A86A]/20 bg-[#FFF9EE] dark:bg-white/5">
        <div className="text-xs font-bold text-[#111111] dark:text-white truncate">{currentUser.name}</div>
        <div className="text-[11px] text-[#9A7B4A] dark:text-[#E8C88A] font-medium">{currentUser.roleLabel}</div>
      </div>

      {/* Sidebar search */}
      <div className="px-3 pt-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8A6F3F] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder={ui('searchPage')}
            className="mx-input w-full ps-8 pe-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {groups.map((grp) => (
          <div key={grp}>
            <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#8A6F3F]">
              {getGroupLabel(grp)}
            </div>
            <div className="space-y-0.5">
              {filteredNav
                .filter((i) => i.group === grp)
                .map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                        active
                          ? 'bg-[#111111] text-[#FFF9EE] shadow-sm'
                          : 'text-[#333333] dark:text-slate-200 hover:bg-[#FFF6E6] dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C9A86A]' : 'text-[#8A6F3F]'}`} />
                        <span className="truncate">{getNavLabel(item.id)}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#C9A86A] text-[#111111] text-[10px] font-bold tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-[#E8DDC8] dark:border-[#C9A86A]/20 space-y-1.5">
        <div className="flex justify-center">
          <LanguageSwitcher />
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#C62828] hover:bg-[#FFF5F5] dark:hover:bg-rose-950/30"
        >
          <LogOut className="w-3.5 h-3.5" />
          {ui('logout')}
        </button>
      </div>
    </div>
  );

  const activeMeta = ALL_NAV_ITEMS.find((i) => i.id === activePage);

  return (
    <div className="relative min-h-screen flex mx-canvas text-[#111111] dark:text-[#FAF6EE]">
      <MoroccanSidePattern />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen bg-[#FFFDF9]/95 dark:bg-[#161411]/95 backdrop-blur border-e border-[#E8DDC8] dark:border-[#C9A86A]/20 z-20 no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/50 backdrop-blur-sm no-print" onClick={() => setDrawerOpen(false)}>
          <aside
            className="w-[272px] max-w-[85vw] h-full bg-[#FFFDF9] dark:bg-[#161411] border-e border-[#E8DDC8] dark:border-[#C9A86A]/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[#FFFDF9]/92 dark:bg-[#161411]/92 backdrop-blur border-b border-[#E8DDC8] dark:border-[#C9A86A]/20 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu"
              className="lg:hidden w-9 h-9 rounded-xl bg-white dark:bg-white/5 border border-[#E8DDC8] dark:border-[#C9A86A]/25 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-bold truncate">
              {activeMeta ? getNavLabel(activeMeta.id) : 'MOTORXIA'}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('notifications')}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl bg-white dark:bg-white/5 border border-[#E8DDC8] dark:border-[#C9A86A]/25 flex items-center justify-center"
            >
              <Bell className="w-4 h-4 text-[#9A7B4A]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C62828] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            <LanguageSwitcher />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-5 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          <PageRenderer page={activePage} />
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF9]/95 dark:bg-[#161411]/95 backdrop-blur border-t border-[#E8DDC8] dark:border-[#C9A86A]/20 px-2 pt-1.5 safe-pb flex items-center justify-around no-print">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold ${
                  active ? 'text-[#9A7B4A]' : 'text-[#666666] dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-[68px]">
                  {getNavLabel(item.id).split(' ')[0]}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold text-[#666666] dark:text-slate-400"
          >
            <Menu className="w-4 h-4" />
            <span>{ui('more')}</span>
          </button>
        </nav>
      </div>

      <PrintModal />

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-black text-white text-xs font-semibold shadow-lg whitespace-nowrap no-print"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <ErpShell />
    </AppProvider>
  );
}
