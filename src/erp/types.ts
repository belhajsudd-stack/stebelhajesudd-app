export type UserRole =
  | 'owner'
  | 'secretary'
  | 'commercial'
  | 'driver'
  | 'warehouse'
  | 'worker';

export type Language =
  | 'darija'
  | 'fr'
  | 'en'
  | 'es'
  | 'de'
  | 'it'
  | 'pt'
  | 'tr'
  | 'zh';

export type PageId =
  | 'dashboard'
  | 'products'
  | 'stock'
  | 'sales'
  | 'orders'
  | 'clients'
  | 'workers'
  | 'suppliers'
  | 'distributors'
  | 'documents'
  | 'caisse'
  | 'returns'
  | 'expenses'
  | 'debts'
  | 'delivery'
  | 'contracts'
  | 'offers'
  | 'targets'
  | 'reports'
  | 'price-review'
  | 'notifications'
  | 'notes'
  | 'backup'
  | 'printing'
  | 'security'
  | 'settings'
  | 'advice'
  | 'growth-2027';

export interface PermissionMatrix {
  dashboard: boolean;
  products: boolean;
  stock: boolean;
  orders: boolean;
  clients: boolean;
  money: boolean;
  salary: boolean;
  settings: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  pin: string;
  phone: string;
  city: string;
  blocked: boolean;
  fingerprintEnabled: boolean;
  lastLogin: string;
  permissions: PermissionMatrix;
  workerId?: string;
  preferredLanguage?: Language;
}

export type ProductStatus = 'Brouillon' | 'Caché' | 'Affiché' | 'Programmé';
export type ProductSize =
  | '1L'
  | '1.8L'
  | '4L'
  | '5L'
  | '20L'
  | '200L'
  | '500GM'
  | '1KGS'
  | '5KGS'
  | '15KGS'
  | '180KGS';

export interface ProductHistoryEntry {
  id: string;
  date: string;
  by: string;
  action: string;
  details: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  size: ProductSize;
  gradeType?: string;
  viscosityGrades?: string;
  availablePacks?: string;
  specs?: string;
  purchasePrice: number;
  salePrice: number;
  stockShop: number;
  stockWarehouse: number;
  stockDamaged: number;
  isNew: boolean;
  status: ProductStatus;
  scheduledAt?: string;
  description: string;
  image: string;
  originalImage?: string;
  lang?: Language;
  soldThisMonth: number;
  history: ProductHistoryEntry[];
}

export type StockLocation = 'Magasin' | 'Dépôt';

export interface StockMovement {
  id: string;
  type: 'IN' | 'OUT' | 'DAMAGED' | 'RETURN';
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  who: string;
  party: string; // Supplier or Client/Receiver
  location: StockLocation;
  timestamp: string; // YYYY-MM-DD HH:mm:ss
  note: string;
}

export type PaymentMethod = 'Cash' | 'Virement' | 'Crédit' | 'CMI' | 'CashPlus' | 'Carte';

export interface SaleItem {
  productId: string;
  name: string;
  size: ProductSize;
  qty: number;
  unitSalePrice: number;
  unitPurchasePrice: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string;
  clientId?: string;
  clientName: string;
  commercialId: string;
  commercialName: string;
  items: SaleItem[];
  subtotal: number;
  deliveryFee: number;
  tva: number;
  total: number;
  costTotal: number;
  profit: number;
  payment: PaymentMethod;
  city: string;
}

export type OrderStatus = 'Nouveau' | 'Appelé' | 'Vendu' | 'Livré' | 'Annulé';

export interface OrderMessage {
  id: string;
  sender: 'client' | 'team';
  author: string;
  text: string;
  time: string;
}

export interface Order {
  id: string;
  source: 'Site 1' | 'Téléphone' | 'WhatsApp';
  clientId?: string;
  clientName: string;
  phone: string;
  city: string;
  address: string;
  items: { productId: string; name: string; qty: number; unitPrice: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  assignedTo: string;
  messages: OrderMessage[];
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  type: 'Particulier' | 'Garage' | 'Distributeur' | 'Entreprise';
  creditLimit: number;
  debt: number;
  debtSince?: string;
  purchasesCount: number;
  totalSpent: number;
  loyaltyPoints: number;
  rating: number;
  notes: string;
  commercialId: string;
  lastPurchase: string;
  history: { date: string; summary: string; amount: number }[];
}

export type WorkerType = 'Ouvrier' | 'Employé' | 'Chauffeur' | 'Gardien';

export interface Worker {
  id: string;
  name: string;
  type: WorkerType;
  phone: string;
  salaryMode: 'Mensuel' | 'Journalier';
  baseRate: number; // Monthly DH or Daily DH
  daysWorked: number;
  advances: number;
  deplacement: number;
  primes: number;
  cnss: boolean;
  contractType: 'CDI' | 'CDD';
  contractEnd?: string;
  leaveDaysLeft: number;
  presentToday: boolean;
  leaveRequest?: string;
  advanceHistory: { date: string; amount: number; reason: string }[];
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  city: string;
  products: { name: string; unitPrice: number; moq: number }[];
  amountWeOwe: number;
  lastOrderDate: string;
  rating: number;
}

export interface Distributor {
  id: string;
  name: string;
  city: string;
  phone: string;
  specialDiscountPct: number;
  qtyMonthly: number;
  salesMonthly: number;
  contractEnd: string;
}

export type DocType =
  | 'Devis'
  | 'Bon Commande'
  | 'Facture'
  | 'Bon Sortie'
  | 'Bon Livraison'
  | 'Bon Retour';

export type DeliveryStatus = 'Sorti' | 'En Route' | 'Arrivé' | 'Livré';

export interface BusinessDocument {
  id: string;
  number: string;
  type: DocType;
  sourceDocNumber?: string;
  date: string;
  partyName: string;
  partyType: 'Client' | 'Fournisseur';
  city: string;
  address: string;
  phone: string;
  items: { productId: string; name: string; qty: number; unitPrice: number }[];
  subtotal: number;
  deliveryFee: number;
  tvaRate: number;
  tvaAmount: number;
  total: number;
  payment: PaymentMethod;
  driverName?: string;
  deliveryStatus?: DeliveryStatus;
  whoTook?: string;
  whereTo?: string;
  signatureDataUrl?: string;
  notes?: string;
  createdBy: string;
  lang?: Language;
}

export interface CaisseCloseRecord {
  id: string;
  date: string;
  cashIn: number;
  virementIn: number;
  creditIn: number;
  expensesOut: number;
  expectedCash: number;
  actualCash: number;
  difference: number; // actual - expected
  status: 'Exact' | 'Manquant' | 'Surplus';
  closedBy: string;
  note: string;
}

export interface ReturnRecord {
  id: string;
  number: string;
  date: string;
  clientId?: string;
  clientName: string;
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  totalAmount: number;
  condition: 'Bon état' | 'Endommagé';
  reason: string;
  refundMethod: 'Cash' | 'Déduit dette' | 'Échange';
  processedBy: string;
}

export type ExpenseCategory =
  | 'Marchandise'
  | 'Loyer'
  | 'Livraison'
  | 'Publicité'
  | 'Carburant'
  | 'Vidange'
  | 'Réparation';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  payment: 'Cash' | 'Virement';
  by: string;
}

export interface DeliveryZone {
  id: string;
  city: string;
  price: number;
  freeOptionLabel?: string;
  eta: string;
}

export interface DeliveryTask {
  id: string;
  bonNumber: string;
  clientName: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  scheduledTime: string;
  date: 'today' | 'tomorrow';
  driverId: string;
  driverName: string;
  status: DeliveryStatus;
  signatureDataUrl?: string;
  priceTotal: number; // Hidden from driver!
}

export interface ContractRecord {
  id: string;
  title: string;
  partyName: string;
  partyType: 'Distributeur' | 'Grand Client';
  specialPriceNote: string;
  startDate: string;
  endDate: string;
  monthlyCommitment: number;
  status: 'Actif' | 'Bientôt expiré' | 'Expiré';
}

export interface OfferRecord {
  id: string;
  title: string;
  productId: string;
  productName: string;
  originalPrice: number;
  promoPrice: number;
  startsAt: string;
  endsAt: string;
  activeOnSite1: boolean;
  autoRemove: boolean;
}

export interface TargetRecord {
  id: string;
  commercialId: string;
  commercialName: string;
  period: 'Hebdomadaire' | 'Mensuel' | 'Annuel';
  metric: 'Unités' | 'Profit DH';
  goal: number;
  achieved: number;
  daysLeft: number;
}

export interface PriceChangeEntry {
  id: string;
  date: string;
  productId: string;
  productName: string;
  oldPurchase: number;
  newPurchase: number;
  oldSale: number;
  newSale: number;
  changedBy: string;
  syncedSite1: boolean;
}

export type NotificationCategory =
  | 'Stock'
  | 'Commande'
  | 'Objectif'
  | 'Dette'
  | 'Employé'
  | 'Livraison'
  | 'Fournisseur'
  | 'Produit'
  | 'Système'
  | 'Retour';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  time: string;
  severity: 'info' | 'warning' | 'alert';
  read: boolean;
  roles: UserRole[];
}

export interface NoteItem {
  id: string;
  text: string;
  reminderDate: string;
  done: boolean;
  ownerId: string;
  createdAt: string;
}

export interface BackupEntry {
  id: string;
  label: string;
  date: string;
  destination: 'Google Drive' | 'Email Entreprise' | 'Cloud Auto';
  trigger: 'Auto 02:00' | 'Dimanche 08:00' | 'Avant modification' | 'Vente / Stock' | 'Manuel';
  sizeKb: number;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  details: string;
}

export interface CompanySettings {
  name: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  driveFolder: string;
  alertPhone: string;
  ice: string;
  rc: string;
  ifNumber: string;
  rib: string;
  currency: 'DH';
  tvaEnabled: boolean;
  tvaRate: number;
  stockLowThreshold: number;
  freeDeliveryThreshold: number;
  deliveryZones: DeliveryZone[];
  language: Language;
  darkMode: boolean;
  printerType: 'Thermal 58mm' | 'Thermal 80mm' | 'A4';
  printCopies: 1 | 2;
  autoPrintOnSale: boolean;
  printerName: string;
  notifyStock: boolean;
  notifyDebts: boolean;
  notifyOrders: boolean;
  notifySystem: boolean;
  twoFactorEnabled: boolean;
  encryptionEnabled: boolean;
  gatewayCmi: boolean;
  gatewayCashPlus: boolean;
  gatewayWafacash: boolean;
  lastBackupLabel: string;
  site1SyncedAt: string;
}

export interface AppState {
  users: UserAccount[];
  products: Product[];
  stockMovements: StockMovement[];
  sales: Sale[];
  orders: Order[];
  clients: Client[];
  workers: Worker[];
  suppliers: Supplier[];
  distributors: Distributor[];
  documents: BusinessDocument[];
  caisseHistory: CaisseCloseRecord[];
  returns: ReturnRecord[];
  expenses: Expense[];
  deliveries: DeliveryTask[];
  contracts: ContractRecord[];
  offers: OfferRecord[];
  targets: TargetRecord[];
  priceHistory: PriceChangeEntry[];
  notifications: NotificationItem[];
  notes: NoteItem[];
  backups: BackupEntry[];
  securityLogs: SecurityLog[];
  settings: CompanySettings;
}
