import React, { createContext, useContext, useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AppState,
  BackupEntry,
  BusinessDocument,
  Language,
  PageId,
  PermissionMatrix,
  Product,
  UserAccount,
  UserRole,
} from './types';
import { INITIAL_STATE } from './seedData';
import { nowTimestamp } from './components/Brand';
import { getLangMeta, UI_LABELS, UiLabelKey } from './i18n';

const STORAGE_KEY = 'motorxia_erp_site2_v2_catalog';

interface AppContextValue {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  currentUser: UserAccount | null;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  loginWithPin: (pin: string, method?: 'PIN' | 'Empreinte') => { ok: boolean; error?: string };
  logout: () => void;
  canAccessPage: (page: PageId, user?: UserAccount | null) => boolean;
  canSeeFinance: boolean; // Profit, purchase prices, expenses, net profit
  canSeeSalaries: boolean;
  isOwner: boolean;
  toast: { message: string; type: 'info' | 'success' | 'error' } | null;
  showToast: (message: string, type?: 'info' | 'success' | 'error') => void;
  printDoc: BusinessDocument | null;
  setPrintDoc: (doc: BusinessDocument | null) => void;
  addSecurityLog: (action: string, details: string) => void;
  triggerBackup: (destination: BackupEntry['destination'], trigger: BackupEntry['trigger']) => void;
  exportFullExcel: () => void;
  exportReportExcel: (rows: Record<string, string | number>[], sheetName: string) => void;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  toggleDarkMode: () => void;
  t: (fr: string, darija: string) => string;
  ui: (key: UiLabelKey) => string;
  getStockLevel: (p: Product) => { label: string; color: 'green' | 'yellow' | 'red' | 'blue'; total: number };
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const canUserAccessPage = (user: UserAccount | null, page: PageId): boolean => {
  if (!user) return false;
  if (user.role === 'owner') return true;
  if (page === 'settings') return user.permissions.settings;
  if (page === 'advice' || page === 'growth-2027') return false;

  switch (user.role) {
    case 'driver':
      return ['delivery', 'notifications', 'notes', 'security'].includes(page);
    case 'warehouse':
      return ['stock', 'notifications', 'notes', 'security'].includes(page);
    case 'worker':
      return ['workers', 'notifications', 'notes', 'security'].includes(page);
    case 'commercial':
      return ['products', 'stock', 'sales', 'clients', 'targets', 'delivery', 'notifications', 'notes', 'security'].includes(page)
        && (page === 'products' ? user.permissions.products
          : page === 'stock' ? user.permissions.stock
          : page === 'clients' ? user.permissions.clients
          : true);
    case 'secretary':
      return [
        'orders',
        'clients',
        'products',
        'stock',
        'sales',
        'documents',
        'caisse',
        'returns',
        'delivery',
        'debts',
        'printing',
        'notifications',
        'notes',
        'security',
      ].includes(page)
        && (page === 'products' ? user.permissions.products
          : page === 'stock' ? user.permissions.stock
          : page === 'orders' ? user.permissions.orders
          : page === 'clients' ? user.permissions.clients
          : true);
    default:
      return false;
  }
};

export const defaultLandingPage = (role: UserRole): PageId => {
  switch (role) {
    case 'owner': return 'dashboard';
    case 'secretary': return 'orders';
    case 'commercial': return 'targets';
    case 'driver': return 'delivery';
    case 'warehouse': return 'stock';
    case 'worker': return 'workers';
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to initial demo state
    }
    return INITIAL_STATE;
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activePage, setActivePageRaw] = useState<PageId>('dashboard');
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(null);
  const [printDoc, setPrintDoc] = useState<BusinessDocument | null>(null);

  const currentUser = state.users.find((u) => u.id === currentUserId) || null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Keep dark mode synced cleanly with Tailwind v4 @custom-variant dark
  useEffect(() => {
    const html = document.documentElement;
    if (state.settings.darkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [state.settings.darkMode]);

  // Keep document direction and lang synced for all 9 languages
  useEffect(() => {
    const meta = getLangMeta(state.settings.language);
    document.documentElement.dir = meta.dir;
    document.documentElement.lang = meta.htmlLang;
  }, [state.settings.language]);

  const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const setActivePage = (page: PageId) => {
    if (currentUser && !canUserAccessPage(currentUser, page)) {
      showToast('Accès refusé pour ce rôle / ما عندكش الصلاحية', 'error');
      return;
    }
    setActivePageRaw(page);
  };

  const loginWithPin = (pin: string, method: 'PIN' | 'Empreinte' = 'PIN') => {
    const user = state.users.find((u) => u.pin === pin);
    if (!user) {
      return { ok: false, error: 'Code PIN incorrect / الكود غالط' };
    }
    if (user.blocked) {
      return { ok: false, error: 'Compte bloqué — contactez le propriétaire' };
    }
    const ts = nowTimestamp();
    setCurrentUserId(user.id);
    setActivePageRaw(defaultLandingPage(user.role));
    setState((prev) => ({
      ...prev,
      settings: user.preferredLanguage
        ? { ...prev.settings, language: user.preferredLanguage }
        : prev.settings,
      users: prev.users.map((u) => (u.id === user.id ? { ...u, lastLogin: ts } : u)),
      securityLogs: [
        {
          id: `sl-${Date.now()}`,
          timestamp: ts,
          user: user.name,
          role: user.role,
          action: `Connexion ${method}`,
          details: `Accès ${user.roleLabel}`,
        },
        ...prev.securityLogs.slice(0, 99),
      ],
    }));
    showToast(`Marhba ${user.name} (${user.roleLabel})`, 'success');
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    setPrintDoc(null);
  };

  const addSecurityLog = (action: string, details: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      securityLogs: [
        {
          id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: nowTimestamp(),
          user: currentUser.name,
          role: currentUser.role,
          action,
          details,
        },
        ...prev.securityLogs.slice(0, 99),
      ],
    }));
  };

  const triggerBackup = (destination: BackupEntry['destination'], trigger: BackupEntry['trigger']) => {
    const ts = nowTimestamp();
    const d = ts.slice(0, 10).split('-').reverse().join('-');
    const timeShort = ts.slice(11, 16);
    const sizeKb = Math.max(120, Math.round(JSON.stringify(state).length / 1024));
    const entry: BackupEntry = {
      id: `bk-${Date.now()}`,
      label: `Backup ${d} (${timeShort})`,
      date: ts,
      destination,
      trigger,
      sizeKb,
    };
    setState((prev) => ({
      ...prev,
      backups: [entry, ...prev.backups].slice(0, 30),
      settings: {
        ...prev.settings,
        lastBackupLabel: `Aujourd'hui ${timeShort}, sauvegardé (${destination})`,
      },
    }));
    showToast(`Backup enregistré → ${destination}`, 'success');
  };

  const exportFullExcel = () => {
    const wb = XLSX.utils.book_new();
    const prodRows = state.products.map((p) => ({
      SKU: p.sku,
      Produit: p.name,
      Taille: p.size,
      Achat_DH: p.purchasePrice,
      Vente_DH: p.salePrice,
      Magasin: p.stockShop,
      Depot: p.stockWarehouse,
      Statut: p.status,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(prodRows), 'Produits');

    const salesRows = state.sales.map((s) => ({
      Facture: s.invoiceNumber,
      Date: s.date,
      Client: s.clientName,
      Ville: s.city,
      Paiement: s.payment,
      Total_DH: s.total,
      Profit_DH: s.profit,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(salesRows), 'Ventes');

    const clientRows = state.clients.map((c) => ({
      Client: c.name,
      Ville: c.city,
      Telephone: c.phone,
      Plafond_DH: c.creditLimit,
      Dette_DH: c.debt,
      Total_Achats_DH: c.totalSpent,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(clientRows), 'Clients_Dettes');

    const stockRows = state.stockMovements.map((m) => ({
      DateHeure: m.timestamp,
      Type: m.type,
      Produit: m.productName,
      Qte: m.qty,
      Prix_DH: m.unitPrice,
      Qui: m.who,
      Tiers: m.party,
      Lieu: m.location,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockRows), 'Mouvements_Stock');

    XLSX.writeFile(wb, `MOTORXIA-Backup-${nowTimestamp().slice(0, 10)}.xlsx`);
    showToast('Export Excel complet téléchargé', 'success');
  };

  const exportReportExcel = (rows: Record<string, string | number>[], sheetName: string) => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheetName.slice(0, 30));
    XLSX.writeFile(wb, `MOTORXIA-${sheetName}-${nowTimestamp().slice(0, 10)}.xlsx`);
    showToast(`Fichier Excel "${sheetName}" exporté`, 'success');
  };

  const setLanguage = (lang: Language) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        language: lang,
      },
      users: currentUserId
        ? prev.users.map((u) =>
            u.id === currentUserId ? { ...u, preferredLanguage: lang } : u
          )
        : prev.users,
    }));
  };

  const toggleLanguage = () => {
    setLanguage(state.settings.language === 'fr' ? 'darija' : 'fr');
  };

  const toggleDarkMode = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        darkMode: !prev.settings.darkMode,
      },
    }));
  };

  const t = (fr: string, darija: string) =>
    state.settings.language === 'darija' ? darija : fr;

  const ui = (key: UiLabelKey) =>
    UI_LABELS[key][state.settings.language] || UI_LABELS[key].fr;

  const getStockLevel = (p: Product) => {
    const total = p.stockShop + p.stockWarehouse;
    if (p.isNew && total > 0 && p.soldThisMonth === 0) {
      return { label: 'Nouveau', color: 'blue' as const, total };
    }
    if (total === 0) return { label: 'Rupture', color: 'red' as const, total };
    if (total < state.settings.stockLowThreshold) return { label: 'Faible', color: 'yellow' as const, total };
    return { label: 'Bon', color: 'green' as const, total };
  };

  const resetDemoData = () => {
    setState(INITIAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Données de démonstration réinitialisées', 'info');
  };

  const isOwner = currentUser?.role === 'owner';
  const canSeeFinance = Boolean(isOwner || currentUser?.permissions.money);
  const canSeeSalaries = Boolean(isOwner || currentUser?.permissions.salary);

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        currentUser,
        activePage,
        setActivePage,
        loginWithPin,
        logout,
        canAccessPage: (page, u = currentUser) => canUserAccessPage(u, page),
        canSeeFinance,
        canSeeSalaries,
        isOwner,
        toast,
        showToast,
        printDoc,
        setPrintDoc,
        addSecurityLog,
        triggerBackup,
        exportFullExcel,
        exportReportExcel,
        toggleLanguage,
        setLanguage,
        toggleDarkMode,
        t,
        ui,
        getStockLevel,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
