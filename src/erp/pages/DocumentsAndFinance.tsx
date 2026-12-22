import React, { useState } from 'react';
import {
  ArrowRight,
  Printer,
  Plus,
  AlertTriangle,
  RotateCcw,
  Calculator,
  FileSignature,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../store';
import { BusinessDocument, DocType, ExpenseCategory } from '../types';
import { formatMAD, todayDate } from '../components/Brand';
import { SignaturePad } from '../components/SignaturePad';
import { getDocLangBadge, NAV_LABELS } from '../i18n';

/* ---------------- 10. DOCUMENTS CHAIN ---------------- */
export const DocumentsPage: React.FC = () => {
  const { state, setState, currentUser, setPrintDoc, showToast, ui } = useApp();
  const [filter, setFilter] = useState<'ALL' | DocType>('ALL');
  const [signingDocId, setSigningDocId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newDocType, setNewDocType] = useState<DocType>('Devis');
  const [newClientId, setNewClientId] = useState(state.clients[0]?.id || '');
  const [newProductId, setNewProductId] = useState(state.products[0]?.id || '');
  const [newQty, setNewQty] = useState(2);

  const chain: DocType[] = ['Devis', 'Bon Commande', 'Facture', 'Bon Sortie', 'Bon Livraison'];

  const createDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const client = state.clients.find((c) => c.id === newClientId);
    const prod = state.products.find((p) => p.id === newProductId);
    if (!client || !prod) return;
    const prefix = newDocType === 'Devis' ? 'DEV' : newDocType === 'Bon Commande' ? 'BC' : newDocType === 'Facture' ? 'FAC' : newDocType === 'Bon Sortie' ? 'BS' : 'BL';
    const sub = prod.salePrice * newQty;
    const created: BusinessDocument = {
      id: `doc-${Date.now()}`,
      number: `${prefix}-2026-${String(120 + state.documents.length).padStart(4, '0')}`,
      type: newDocType,
      date: todayDate(),
      partyName: client.name,
      partyType: 'Client',
      city: client.city,
      address: client.address,
      phone: client.phone,
      items: [{ productId: prod.id, name: `${prod.name} (${prod.size})`, qty: newQty, unitPrice: prod.salePrice }],
      subtotal: sub,
      deliveryFee: 0,
      tvaRate: 0,
      tvaAmount: 0,
      total: sub,
      payment: 'Cash',
      driverName: newDocType === 'Bon Livraison' ? 'Hassan Amrani' : undefined,
      deliveryStatus: newDocType === 'Bon Livraison' ? 'Sorti' : undefined,
      createdBy: currentUser?.name || 'Owner',
      lang: state.settings.language,
    };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    setCreating(false);
    showToast(`${created.number} (${newDocType}) créé`, 'success');
  };

  const nextInChain = (type: DocType): DocType | null => {
    const idx = chain.indexOf(type);
    return idx >= 0 && idx < chain.length - 1 ? chain[idx + 1] : null;
  };

  const convertDoc = (doc: BusinessDocument) => {
    const next = nextInChain(doc.type);
    if (!next) return;
    const prefix = next === 'Bon Commande' ? 'BC' : next === 'Facture' ? 'FAC' : next === 'Bon Sortie' ? 'BS' : 'BL';
    const created: BusinessDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      number: `${prefix}-2026-${String(100 + state.documents.length).padStart(4, '0')}`,
      type: next,
      sourceDocNumber: doc.number,
      date: todayDate(),
      driverName: next === 'Bon Livraison' ? 'Hassan Amrani' : undefined,
      deliveryStatus: next === 'Bon Livraison' ? 'Sorti' : undefined,
      createdBy: currentUser?.name || 'Owner',
      lang: doc.lang || state.settings.language,
    };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    showToast(`${doc.number} → ${created.number} (${next}) généré sans ressaisie`, 'success');
  };

  const docs = state.documents.filter((d) => filter === 'ALL' || d.type === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
            {NAV_LABELS.documents[state.settings.language] || NAV_LABELS.documents.fr}
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
            Devis → Bon Commande → Facture → Bon Sortie → Bon Livraison (infos société auto)
          </p>
        </div>
        <button onClick={() => setCreating(!creating)} className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> {ui('newDocument')}
        </button>
      </div>

      {creating && (
        <form onSubmit={createDocument} className="mx-card p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs items-center">
          <select value={newDocType} onChange={(e) => setNewDocType(e.target.value as DocType)} className="mx-input px-3 py-2">
            {chain.map((dt) => <option key={dt}>{dt}</option>)}
          </select>
          <select value={newClientId} onChange={(e) => setNewClientId(e.target.value)} className="mx-input px-3 py-2">
            {state.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={newProductId} onChange={(e) => setNewProductId(e.target.value)} className="mx-input px-3 py-2">
            {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.size})</option>)}
          </select>
          <input type="number" min={1} value={newQty} onChange={(e) => setNewQty(Number(e.target.value))} className="mx-input px-3 py-2 tabular-nums" />
          <button type="submit" className="mx-btn-primary px-4 py-2 font-semibold">{ui('create')}</button>
        </form>
      )}

      {/* Pipeline visual */}
      <div className="mx-card p-4 flex items-center gap-2 overflow-x-auto text-xs">
        {chain.map((step, i) => (
          <React.Fragment key={step}>
            <button
              onClick={() => setFilter(filter === step ? 'ALL' : step)}
              className={`px-3.5 py-2 rounded-full font-semibold whitespace-nowrap ${
                filter === step ? 'mx-btn-primary' : 'bg-[#F8F6F1] text-[#000000]'
              }`}
            >
              {step}
            </button>
            {i < chain.length - 1 && <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" />}
          </React.Fragment>
        ))}
        <button onClick={() => setFilter('ALL')} className="ml-auto text-[#111111] font-semibold whitespace-nowrap px-2">
          {ui('viewAll')}
        </button>
      </div>

      <div className="space-y-3">
        {docs.map((doc) => {
          const next = nextInChain(doc.type);
          return (
            <div key={doc.id} className="mx-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#111111]">
                    <span>
                      {doc.type} · {doc.date}{doc.sourceDocNumber ? ` · Depuis ${doc.sourceDocNumber}` : ''}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFF6E6] border border-[#E8DDC8] text-[#111111] text-[10px] font-bold">
                      {getDocLangBadge(doc.lang)}
                    </span>
                  </div>
                  <div className="font-serif text-lg font-bold text-[#000000] dark:text-white tabular-nums">
                    {doc.number} — {doc.partyName}
                  </div>
                  <div className="text-xs text-[#64748B]">{doc.address}, {doc.city} · Paiement : {doc.payment}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold tabular-nums text-[#000000] dark:text-white">{formatMAD(doc.total)}</div>
                  {doc.deliveryStatus && <div className="text-[11px] font-semibold text-[#8A6D2B]">Statut: {doc.deliveryStatus}</div>}
                </div>
              </div>

              <div className="text-xs text-[#334155] border-t border-[#F4F2EC] pt-2">
                {doc.items.map((it, idx) => (
                  <span key={idx}>{it.qty}× {it.name}{idx < doc.items.length - 1 ? ' · ' : ''}</span>
                ))}
              </div>

              {signingDocId === doc.id && (
                <div className="pt-2">
                  <SignaturePad
                    existing={doc.signatureDataUrl}
                    onSave={(url) => {
                      setState((prev) => ({
                        ...prev,
                        documents: prev.documents.map((d) => (d.id === doc.id ? { ...d, signatureDataUrl: url, deliveryStatus: 'Livré' } : d)),
                      }));
                      setSigningDocId(null);
                      showToast('Signature client enregistrée sur le BL', 'success');
                    }}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button onClick={() => setPrintDoc(doc)} className="mx-btn-outline px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" /> Imprimer / WhatsApp
                </button>
                {doc.type === 'Bon Livraison' && (
                  <button onClick={() => setSigningDocId(signingDocId === doc.id ? null : doc.id)} className="mx-btn-outline px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
                    <FileSignature className="w-3.5 h-3.5 text-[#111111]" /> {doc.signatureDataUrl ? 'Modifier signature' : 'Signer BL'}
                  </button>
                )}
                {next && (
                  <button onClick={() => convertDoc(doc)} className="mx-btn-primary px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ml-auto">
                    Convertir en {next} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- 11. CAISSE ---------------- */
export const CaissePage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();
  const today = todayDate();
  const cashIn = state.sales.filter((s) => s.payment === 'Cash').reduce((a, b) => a + b.total, 0);
  const virementIn = state.sales.filter((s) => s.payment === 'Virement').reduce((a, b) => a + b.total, 0);
  const creditIn = state.sales.filter((s) => s.payment === 'Crédit').reduce((a, b) => a + b.total, 0);
  const expensesOut = state.expenses.filter((e) => e.payment === 'Cash').reduce((a, b) => a + b.amount, 0);
  const expectedCash = Math.max(0, cashIn - expensesOut);

  const [actualCash, setActualCash] = useState<string>(String(expectedCash));
  const [note, setNote] = useState('');

  const actualNum = Number(actualCash || 0);
  const diff = actualNum - expectedCash;
  const status = diff === 0 ? 'Exact' : diff < 0 ? 'Manquant' : 'Surplus';

  const closeCaisse = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      caisseHistory: [
        {
          id: `ca-${Date.now()}`,
          date: today,
          cashIn,
          virementIn,
          creditIn,
          expensesOut,
          expectedCash,
          actualCash: actualNum,
          difference: diff,
          status,
          closedBy: currentUser?.name || 'Owner',
          note,
        },
        ...prev.caisseHistory,
      ],
    }));
    showToast(`Caisse clôturée : ${status} (${diff >= 0 ? '+' : ''}${diff} DH)`, status === 'Manquant' ? 'error' : 'success');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Caisse Journalière', 'الصندوق اليومي')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Cash, virement, crédit, dépenses et clôture avec écart automatique</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Cash entré</div><div className="text-xl font-bold tabular-nums text-[#000000] mt-1">{formatMAD(cashIn)}</div></div>
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Virement</div><div className="text-xl font-bold tabular-nums text-[#111111] mt-1">{formatMAD(virementIn)}</div></div>
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Crédit</div><div className="text-xl font-bold tabular-nums text-[#8A6D2B] mt-1">{formatMAD(creditIn)}</div></div>
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Dépenses Cash</div><div className="text-xl font-bold tabular-nums text-red-600 mt-1">−{formatMAD(expensesOut)}</div></div>
      </div>

      <form onSubmit={closeCaisse} className="mx-card p-5 space-y-4">
        <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#000000] dark:text-white">
          <Calculator className="w-5 h-5 text-[#111111]" /> Fermer la caisse du jour
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#F0EDE6]">
            <div className="text-xs text-[#64748B]">Attendu dans la caisse</div>
            <div className="text-2xl font-bold tabular-nums text-[#000000]">{formatMAD(expectedCash)}</div>
          </div>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-[#000000]">Montant réel compté (DH)</span>
            <input type="number" value={actualCash} onChange={(e) => setActualCash(e.target.value)} className="mx-input w-full px-3 py-2.5 text-lg font-bold tabular-nums" />
          </label>
          <div className={`p-3.5 rounded-2xl border ${diff === 0 ? 'bg-[#F8F6F1] border-[#E5E1D8] text-[#000000]' : diff < 0 ? 'bg-red-50 border-red-200 text-red-800' : 'bg-[#FFF3D6] border-[#EBDAB0] text-[#8A6D2B]'}`}>
            <div className="text-xs font-medium">{status}</div>
            <div className="text-2xl font-bold tabular-nums">{diff > 0 ? '+' : ''}{formatMAD(diff)}</div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Remarque de clôture..." className="mx-input flex-1 px-3 py-2 text-xs" />
          <button type="submit" className="mx-btn-primary px-6 py-2.5 text-xs font-semibold">Clôturer la caisse</button>
        </div>
      </form>

      <div className="mx-card p-5 overflow-x-auto">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-3">Historique des clôtures</h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-2">Date</th>
              <th className="py-2 px-2 text-right">Attendu</th>
              <th className="py-2 px-2 text-right">Trouvé</th>
              <th className="py-2 px-2 text-right">Écart</th>
              <th className="py-2 px-2">État</th>
              <th className="py-2 pl-2">Par</th>
            </tr>
          </thead>
          <tbody>
            {state.caisseHistory.map((c) => (
              <tr key={c.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 tabular-nums">{c.date}</td>
                <td className="py-2.5 px-2 text-right tabular-nums">{formatMAD(c.expectedCash)}</td>
                <td className="py-2.5 px-2 text-right tabular-nums font-bold">{formatMAD(c.actualCash)}</td>
                <td className={`py-2.5 px-2 text-right tabular-nums font-bold ${c.difference < 0 ? 'text-red-600' : 'text-[#000000]'}`}>{c.difference > 0 ? '+' : ''}{formatMAD(c.difference)}</td>
                <td className="py-2.5 px-2 font-semibold">{c.status}</td>
                <td className="py-2.5 pl-2 text-[#64748B]">{c.closedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- 12. RETURNS (Bon de Retour) ---------------- */
export const ReturnsPage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [productId, setProductId] = useState(state.products[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [condition, setCondition] = useState<'Bon état' | 'Endommagé'>('Bon état');
  const [refundMethod, setRefundMethod] = useState<'Cash' | 'Déduit dette' | 'Échange'>('Déduit dette');
  const [reason, setReason] = useState('Erreur taille');

  const submitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    const c = state.clients.find((x) => x.id === clientId);
    const p = state.products.find((x) => x.id === productId);
    if (!c || !p) return;
    const total = p.salePrice * qty;
    setState((prev) => ({
      ...prev,
      returns: [
        {
          id: `ret-${Date.now()}`,
          number: `BR-2026-${String(20 + prev.returns.length).padStart(3, '0')}`,
          date: todayDate(),
          clientId: c.id,
          clientName: c.name,
          productId: p.id,
          productName: `${p.name} (${p.size})`,
          qty,
          unitPrice: p.salePrice,
          totalAmount: total,
          condition,
          reason,
          refundMethod,
          processedBy: currentUser?.name || 'Owner',
        },
        ...prev.returns,
      ],
      products: prev.products.map((prod) =>
        prod.id === p.id
          ? {
              ...prod,
              stockShop: condition === 'Bon état' ? prod.stockShop + qty : prod.stockShop,
              stockDamaged: condition === 'Endommagé' ? prod.stockDamaged + qty : prod.stockDamaged,
            }
          : prod
      ),
      clients: prev.clients.map((cl) =>
        cl.id === c.id && refundMethod === 'Déduit dette' ? { ...cl, debt: Math.max(0, cl.debt - total) } : cl
      ),
    }));
    showToast(`Bon de retour créé (${condition === 'Bon état' ? 'retourné en stock' : 'placé en stock endommagé'})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Retours (Bon de Retour)', 'المرجوعات')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Bon état → stock normal · Endommagé → stock abîmé · Cash / Déduit dette / Échange</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={submitReturn} className="mx-card p-5 space-y-3 text-xs h-fit">
          <label className="block space-y-1"><span className="font-semibold text-[#000000]">Client</span>
            <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="mx-input w-full px-3 py-2">
              {state.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block space-y-1"><span className="font-semibold text-[#000000]">Produit</span>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} className="mx-input w-full px-3 py-2">
              {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.size})</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1"><span className="font-semibold text-[#000000]">Quantité</span>
              <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mx-input w-full px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1"><span className="font-semibold text-[#000000]">État</span>
              <select value={condition} onChange={(e) => setCondition(e.target.value as 'Bon état' | 'Endommagé')} className="mx-input w-full px-3 py-2">
                <option>Bon état</option><option>Endommagé</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1"><span className="font-semibold text-[#000000]">Remboursement</span>
            <select value={refundMethod} onChange={(e) => setRefundMethod(e.target.value as 'Cash' | 'Déduit dette' | 'Échange')} className="mx-input w-full px-3 py-2">
              <option>Déduit dette</option><option>Cash</option><option>Échange</option>
            </select>
          </label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motif du retour" className="mx-input w-full px-3 py-2" />
          <button type="submit" className="mx-btn-primary w-full py-2.5 font-semibold inline-flex items-center justify-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Créer Bon de Retour
          </button>
        </form>

        <div className="mx-card p-5 lg:col-span-2 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#F0EDE6] text-[#777777]">
                <th className="py-2 pr-2">N°</th><th className="py-2 px-2">Client</th><th className="py-2 px-2">Produit</th><th className="py-2 px-2">État</th><th className="py-2 px-2">Règlement</th><th className="py-2 pl-2 text-right">Montant</th>
              </tr>
            </thead>
            <tbody>
              {state.returns.map((r) => (
                <tr key={r.id} className="border-b border-[#F8F6F1] last:border-0">
                  <td className="py-2.5 pr-2 font-semibold text-[#000000] tabular-nums">{r.number}</td>
                  <td className="py-2.5 px-2">{r.clientName}</td>
                  <td className="py-2.5 px-2">{r.qty}× {r.productName}</td>
                  <td className={`py-2.5 px-2 font-semibold ${r.condition === 'Endommagé' ? 'text-red-600' : 'text-[#111111]'}`}>{r.condition}</td>
                  <td className="py-2.5 px-2">{r.refundMethod}</td>
                  <td className="py-2.5 pl-2 text-right tabular-nums font-bold">{formatMAD(r.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 13. EXPENSES ---------------- */
export const ExpensesPage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();
  const [cat, setCat] = useState<ExpenseCategory>('Carburant');
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState(200);
  const [payment, setPayment] = useState<'Cash' | 'Virement'>('Cash');

  const totalSales = state.sales.reduce((a, b) => a + b.total, 0);
  const totalExpenses = state.expenses.reduce((a, b) => a + b.amount, 0);
  const net = totalSales - totalExpenses;

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim() || amount <= 0) return;
    setState((prev) => ({
      ...prev,
      expenses: [{ id: `ex-${Date.now()}`, date: todayDate(), category: cat, description: desc.trim(), amount, payment, by: currentUser?.name || 'Owner' }, ...prev.expenses],
    }));
    setDesc('');
    showToast('Dépense enregistrée', 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Dépenses', 'المصاريف')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Marchandise, loyer, livraison, publicité, voiture (carburant, vidange, réparation)</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Ventes totales</div><div className="text-xl font-bold tabular-nums text-[#000000]">{formatMAD(totalSales)}</div></div>
        <div className="mx-card p-4"><div className="text-xs text-[#64748B]">Total dépenses</div><div className="text-xl font-bold tabular-nums text-red-600">−{formatMAD(totalExpenses)}</div></div>
        <div className="mx-card p-4 bg-gradient-to-br from-[#000000] to-[#111111] text-white"><div className="text-xs text-neutral-300">Net (Ventes − Dépenses)</div><div className="text-xl font-bold tabular-nums">{formatMAD(net)}</div></div>
      </div>

      <form onSubmit={addExpense} className="mx-card p-4 flex flex-wrap items-center gap-2.5 text-xs">
        <select value={cat} onChange={(e) => setCat(e.target.value as ExpenseCategory)} className="mx-input px-3 py-2">
          {(['Marchandise', 'Loyer', 'Livraison', 'Publicité', 'Carburant', 'Vidange', 'Réparation'] as ExpenseCategory[]).map((c) => <option key={c}>{c}</option>)}
        </select>
        <input required value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description de la dépense..." className="mx-input flex-1 min-w-[180px] px-3 py-2" />
        <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mx-input w-28 px-3 py-2 tabular-nums" />
        <select value={payment} onChange={(e) => setPayment(e.target.value as 'Cash' | 'Virement')} className="mx-input px-3 py-2">
          <option>Cash</option><option>Virement</option>
        </select>
        <button type="submit" className="mx-btn-primary px-5 py-2 font-semibold inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Ajouter</button>
      </form>

      <div className="mx-card p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead><tr className="border-b border-[#F0EDE6] text-[#777777]"><th className="py-2 pr-2">Date</th><th className="py-2 px-2">Catégorie</th><th className="py-2 px-2">Description</th><th className="py-2 px-2">Mode</th><th className="py-2 pl-2 text-right">Montant</th></tr></thead>
          <tbody>
            {state.expenses.map((ex) => (
              <tr key={ex.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 tabular-nums text-[#64748B]">{ex.date}</td>
                <td className="py-2.5 px-2 font-semibold text-[#000000]">{ex.category}</td>
                <td className="py-2.5 px-2">{ex.description}</td>
                <td className="py-2.5 px-2">{ex.payment}</td>
                <td className="py-2.5 pl-2 text-right tabular-nums font-bold text-red-600">−{formatMAD(ex.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- 14. DEBTS + CREDIT LIMIT PLAFOND ---------------- */
export const DebtsPage: React.FC = () => {
  const { state, setState, isOwner, showToast, t } = useApp();
  const [simClientId, setSimClientId] = useState(state.clients[0]?.id || '');
  const [simOrderAmount, setSimOrderAmount] = useState(1000);
  const [payAmount, setPayAmount] = useState(500);

  const simClient = state.clients.find((c) => c.id === simClientId);
  const projected = (simClient?.debt || 0) + simOrderAmount;
  const blocked = simClient ? projected > simClient.creditLimit : false;
  const nearLimit = simClient ? !blocked && simClient.creditLimit > 0 && projected >= simClient.creditLimit * 0.8 : false;

  const totalWeAreOwed = state.clients.reduce((a, c) => a + c.debt, 0);
  const totalWeOwe = state.suppliers.reduce((a, s) => a + s.amountWeOwe, 0);

  const payClientDebt = (id: string, amt: number) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, debt: Math.max(0, c.debt - amt) } : c)),
    }));
    showToast(`Paiement partiel de ${formatMAD(amt)} enregistré`, 'success');
  };

  const updateLimit = (id: string, nextLimit: number) => {
    if (!isOwner) return;
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, creditLimit: Math.max(0, nextLimit) } : c)),
    }));
    showToast(`Plafond crédit mis à jour : ${formatMAD(nextLimit)}`, 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Dettes & Plafond Crédit', 'الديون والسقف')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Alerte à 80% · Blocage automatique au-delà du plafond (seul le propriétaire modifie le plafond)</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="mx-card p-5"><div className="text-xs text-[#64748B]">Clients qui nous doivent</div><div className="text-2xl font-bold tabular-nums text-[#8A6D2B] mt-1">{formatMAD(totalWeAreOwed)}</div></div>
        <div className="mx-card p-5"><div className="text-xs text-[#64748B]">Fournisseurs que nous devons</div><div className="text-2xl font-bold tabular-nums text-[#000000] mt-1">{formatMAD(totalWeOwe)}</div></div>
      </div>

      {/* Interactive Plafond Guard Simulator */}
      <div className="mx-card p-5 space-y-3">
        <div className="font-serif font-bold text-lg text-[#000000] dark:text-white">Testeur de blocage plafond</div>
        <div className="flex flex-wrap gap-3 text-xs items-center">
          <select value={simClientId} onChange={(e) => setSimClientId(e.target.value)} className="mx-input px-3 py-2">
            {state.clients.map((c) => <option key={c.id} value={c.id}>{c.name} (dette {c.debt} / plafond {c.creditLimit})</option>)}
          </select>
          <input type="number" value={simOrderAmount} onChange={(e) => setSimOrderAmount(Number(e.target.value))} className="mx-input w-32 px-3 py-2 tabular-nums" />
          <span className="text-[#777777] tabular-nums">Total projeté : <strong>{formatMAD(projected)}</strong></span>
        </div>
        {blocked ? (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold"><AlertTriangle className="w-4 h-4" /> BLOQUÉ : Client dépasse le plafond ({formatMAD(projected)} &gt; {formatMAD(simClient?.creditLimit || 0)}). Il doit payer l’ancien d’abord.</span>
            {isOwner && simClient && (
              <button onClick={() => updateLimit(simClient.id, projected + 1000)} className="px-3 py-1.5 rounded-full bg-[#000000] text-white font-semibold">
                Augmenter plafond
              </button>
            )}
          </div>
        ) : nearLimit ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
            Alerte 80% : Client presque au plafond ({formatMAD((simClient?.creditLimit || 0) - projected)} restants).
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-[#F8F6F1] border border-[#E5E1D8] text-xs text-[#000000] font-semibold inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Autorisé dans le plafond crédit.
          </div>
        )}
      </div>

      {/* Clients Debt Table */}
      <div className="mx-card p-5 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Détail par client</h2>
          <div className="flex items-center gap-2 text-xs">
            <span>Montant encaissé :</span>
            <input type="number" value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="mx-input w-24 px-2.5 py-1 tabular-nums" />
          </div>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-2">Client</th>
              <th className="py-2 px-2">Depuis</th>
              <th className="py-2 px-2 text-right">Dette</th>
              <th className="py-2 px-2 text-right">Plafond</th>
              <th className="py-2 px-2">Utilisation</th>
              <th className="py-2 pl-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.clients.map((c) => {
              const pct = c.creditLimit > 0 ? Math.min(100, Math.round((c.debt / c.creditLimit) * 100)) : c.debt > 0 ? 100 : 0;
              return (
                <tr key={c.id} className="border-b border-[#F8F6F1] last:border-0">
                  <td className="py-3 pr-2 font-semibold text-[#000000] dark:text-white">{c.name}</td>
                  <td className="py-3 px-2 tabular-nums text-[#64748B]">{c.debtSince || '—'}</td>
                  <td className="py-3 px-2 text-right tabular-nums font-bold text-[#8A6D2B]">{formatMAD(c.debt)}</td>
                  <td className="py-3 px-2 text-right tabular-nums">
                    {isOwner ? (
                      <input
                        type="number"
                        value={c.creditLimit}
                        onChange={(e) => updateLimit(c.id, Number(e.target.value))}
                        className="mx-input w-24 px-2 py-1 text-right tabular-nums"
                      />
                    ) : (
                      formatMAD(c.creditLimit)
                    )}
                  </td>
                  <td className="py-3 px-2 w-32">
                    <div className="h-2 bg-[#EDECE8] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-[#8A6D2B]' : 'bg-[#111111]'}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[10px] tabular-nums text-[#64748B] mt-0.5">{pct}%</div>
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <button disabled={c.debt === 0} onClick={() => payClientDebt(c.id, payAmount)} className="mx-btn-outline px-3 py-1 text-[11px] font-semibold disabled:opacity-40">
                      Encaisser
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
