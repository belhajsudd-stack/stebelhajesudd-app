import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Star,
  Plus,
  Phone,
  CheckCircle2,
  XCircle,
  FileText,
  Truck,
  Building2,
} from 'lucide-react';
import { useApp } from '../store';
import { Order, OrderStatus, Worker } from '../types';
import { formatMAD, nowTimestamp, todayDate } from '../components/Brand';

/* ---------------- 5. ORDERS (Site 1 + Chat) ---------------- */
export const OrdersPage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [activeOrderId, setActiveOrderId] = useState<string>(state.orders[0]?.id || '');
  const [msgText, setMsgText] = useState('');

  const statuses: OrderStatus[] = ['Nouveau', 'Appelé', 'Vendu', 'Livré', 'Annulé'];
  const filtered = state.orders.filter((o) => statusFilter === 'ALL' || o.status === statusFilter);
  const activeOrder = state.orders.find((o) => o.id === activeOrderId) || filtered[0];

  const updateStatus = (o: Order, next: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((x) => (x.id === o.id ? { ...x, status: next } : x)),
    }));
    showToast(`Commande ${o.id} → ${next}`, 'success');
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || !msgText.trim()) return;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === activeOrder.id
          ? {
              ...o,
              messages: [
                ...o.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'team',
                  author: currentUser?.name || 'MOTORXIA',
                  text: msgText.trim(),
                  time: nowTimestamp().slice(11, 16),
                },
              ],
            }
          : o
      ),
    }));
    setMsgText('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
          {t('Commandes Site 1', 'كوموندات الموقع 1')}
        </h1>
        <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
          Nouveau → Appelé → Vendu → Livré → Annulé · Chat client intégré
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {(['ALL', ...statuses] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${statusFilter === s ? 'mx-btn-primary' : 'bg-white border border-[#EAE7E0] text-[#000000]'}`}
          >
            {s === 'ALL' ? `Toutes (${state.orders.length})` : s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 space-y-3">
          {filtered.map((o) => (
            <div
              key={o.id}
              onClick={() => setActiveOrderId(o.id)}
              className={`mx-card p-4 cursor-pointer transition-all ${activeOrder?.id === o.id ? 'border-2 border-[#111111]' : 'hover:border-[#9EC5F2]'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[#64748B] tabular-nums">{o.id} · {o.source} · {o.createdAt}</div>
                  <div className="font-serif font-bold text-base text-[#000000] dark:text-white mt-0.5">{o.clientName}</div>
                  <div className="text-xs text-[#777777]">{o.city} — {o.address} · {o.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold tabular-nums text-[#000000] dark:text-white">{formatMAD(o.total)}</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">Livraison: {formatMAD(o.deliveryFee)}</div>
                </div>
              </div>
              <div className="mt-2.5 text-xs text-[#334155] dark:text-neutral-200">
                {o.items.map((it, idx) => (
                  <span key={idx}>{it.qty}× {it.name}{idx < o.items.length - 1 ? ' · ' : ''}</span>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#F4F2EC] flex items-center gap-1.5 flex-wrap">
                {statuses.map((st) => (
                  <button
                    key={st}
                    onClick={(e) => { e.stopPropagation(); updateStatus(o, st); }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      o.status === st ? 'bg-[#000000] text-white' : 'bg-[#F8F6F1] text-[#777777] hover:bg-[#F0EDE6]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Chat panel */}
        <div className="mx-card p-5 lg:col-span-2 flex flex-col h-[460px]">
          <div className="flex items-center gap-2 pb-3 border-b border-[#F0EDE6]">
            <MessageSquare className="w-4 h-4 text-[#111111]" />
            <div className="min-w-0">
              <div className="font-serif font-bold text-sm text-[#000000] dark:text-white truncate">
                Chat · {activeOrder?.clientName || 'Sélectionner'}
              </div>
              <div className="text-[11px] text-[#64748B]">{activeOrder?.phone}</div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
            {activeOrder?.messages.length === 0 ? (
              <div className="text-center text-xs text-[#64748B] py-10">Aucun message pour cette commande</div>
            ) : (
              activeOrder?.messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs ${
                    m.sender === 'team'
                      ? 'ml-auto bg-gradient-to-br from-[#111111] to-[#000000] text-white'
                      : 'bg-[#F8F6F1] text-[#0F172A] border border-[#F0EDE6]'
                  }`}
                >
                  <div className="font-medium leading-snug">{m.text}</div>
                  <div className={`text-[10px] mt-1 ${m.sender === 'team' ? 'text-neutral-400' : 'text-[#64748B]'}`}>
                    {m.author} · {m.time}
                  </div>
                </div>
              ))
            )}
          </div>
          <form onSubmit={sendMessage} className="pt-2 border-t border-[#F0EDE6] flex gap-2">
            <input
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder="Écrire au client..."
              className="mx-input flex-1 px-3 py-2 text-xs"
            />
            <button type="submit" aria-label="Envoyer" className="mx-btn-primary w-9 h-9 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 6. CLIENTS ---------------- */
export const ClientsPage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', city: 'Agadir', address: '', type: 'Garage' as const, creditLimit: 2000, notes: '' });

  const visibleClients = state.clients.filter((c) => {
    const allowed = currentUser?.role === 'commercial' ? c.commercialId === currentUser.id : true;
    const match = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.city.toLowerCase().includes(search.toLowerCase());
    return allowed && match;
  });

  const addClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    setState((prev) => ({
      ...prev,
      clients: [
        {
          id: `c-${Date.now()}`,
          ...form,
          debt: 0,
          purchasesCount: 0,
          totalSpent: 0,
          loyaltyPoints: 0,
          rating: 5,
          commercialId: currentUser?.id || 'u-owner',
          lastPurchase: todayDate(),
          history: [],
        },
        ...prev.clients,
      ],
    }));
    setAdding(false);
    setForm({ name: '', phone: '', city: 'Agadir', address: '', type: 'Garage', creditLimit: 2000, notes: '' });
    showToast('Client ajouté', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Clients', 'الزبناء')}</h1>
          <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">Historique, points fidélité, notes et note client</p>
        </div>
        <button onClick={() => setAdding(!adding)} className="mx-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Nouveau client
        </button>
      </div>

      {adding && (
        <form onSubmit={addClient} className="mx-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input required placeholder="Nom client / Garage" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mx-input px-3 py-2" />
          <input placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mx-input px-3 py-2" />
          <input placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="mx-input px-3 py-2" />
          <input placeholder="Adresse" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mx-input px-3 py-2 sm:col-span-2" />
          <button type="submit" className="mx-btn-primary px-4 py-2 font-semibold">Enregistrer</button>
        </form>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher par nom ou ville..."
        className="mx-input w-full max-w-md px-4 py-2.5 text-sm"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleClients.map((c) => (
          <div key={c.id} className="mx-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#111111]">{c.type} · {c.city}</div>
                <h3 className="font-serif font-bold text-lg text-[#000000] dark:text-white">{c.name}</h3>
                <div className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" /> {c.phone} · {c.address}</div>
              </div>
              <div className="flex items-center gap-0.5 text-[#8A6D2B]" aria-label={`${c.rating} étoiles`}>
                {Array.from({ length: c.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F4F2EC] text-xs tabular-nums">
              <div>
                <div className="text-[#64748B]">Achats ({c.purchasesCount})</div>
                <div className="font-bold text-[#000000] dark:text-white">{formatMAD(c.totalSpent)}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Fidélité</div>
                <div className="font-bold text-[#111111]">{c.loyaltyPoints} pts</div>
              </div>
              <div>
                <div className="text-[#64748B]">Dette / Plafond</div>
                <div className={`font-bold ${c.debt > 0 ? 'text-[#8A6D2B]' : 'text-[#111111]'}`}>{formatMAD(c.debt)}</div>
              </div>
            </div>
            {c.notes && <div className="text-xs text-[#777777] bg-[#FAF9F6] rounded-xl px-3 py-2">{c.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 7. WORKERS (HR + Self-Sheet for Worker/Guard) ---------------- */
export const WorkersPage: React.FC = () => {
  const { state, setState, currentUser, isOwner, showToast, t } = useApp();
  const [advanceModal, setAdvanceModal] = useState<Worker | null>(null);
  const [advAmount, setAdvAmount] = useState(200);
  const [advReason, setAdvReason] = useState('Avance salaire');

  const isWorkerRole = currentUser?.role === 'worker';
  const workersToShow = isWorkerRole
    ? state.workers.filter((w) => w.id === currentUser.workerId)
    : state.workers;

  const calcNet = (w: Worker) => {
    const gross = w.salaryMode === 'Mensuel' ? w.baseRate : w.baseRate * w.daysWorked;
    return gross + w.deplacement + w.primes - w.advances;
  };

  const togglePresence = (id: string) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === id ? { ...w, presentToday: !w.presentToday, daysWorked: w.presentToday ? Math.max(0, w.daysWorked - 1) : w.daysWorked + 1 } : w
      ),
    }));
  };

  const addAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advanceModal || advAmount <= 0) return;
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === advanceModal.id
          ? {
              ...w,
              advances: w.advances + advAmount,
              advanceHistory: [{ date: todayDate(), amount: advAmount, reason: advReason }, ...w.advanceHistory],
            }
          : w
      ),
    }));
    showToast(`Avance de ${formatMAD(advAmount)} déduite automatiquement`, 'success');
    setAdvanceModal(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">
          {isWorkerRole ? t('Ma Fiche Employé', 'الورقة ديالي') : t('Employés & Paie', 'الخدامة والخلاص')}
        </h1>
        <p className="text-xs sm:text-sm text-[#777777] dark:text-neutral-300">
          {isWorkerRole
            ? 'Jours travaillés, avances, reste à payer et congés'
            : 'Ouvrier / Employé / Chauffeur / Gardien · Calcul salaire auto, avances, CNSS, CDD/CDI'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {workersToShow.map((w) => {
          const gross = w.salaryMode === 'Mensuel' ? w.baseRate : w.baseRate * w.daysWorked;
          const net = calcNet(w);
          const expiringSoon = w.contractType === 'CDD' && w.contractEnd;
          return (
            <div key={w.id} className="mx-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#111111]">
                    {w.type} · {w.contractType}{w.contractEnd ? ` (fin ${w.contractEnd})` : ''} · {w.cnss ? 'CNSS Oui' : 'Sans CNSS'}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#000000] dark:text-white">{w.name}</h3>
                  <div className="text-xs text-[#64748B]">{w.phone}</div>
                </div>
                {isOwner && (
                  <button
                    onClick={() => togglePresence(w.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                      w.presentToday ? 'bg-[#F8F6F1] text-[#000000] border border-[#E5E1D8]' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {w.presentToday ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {w.presentToday ? 'Présent' : 'Absent'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs tabular-nums bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-2xl p-3">
                <div>
                  <div className="text-[#64748B]">Jours</div>
                  <div className="font-bold text-[#000000] dark:text-white">{w.daysWorked} j</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Brut ({w.salaryMode})</div>
                  <div className="font-bold text-[#000000] dark:text-white">{formatMAD(gross)}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Congé restant</div>
                  <div className="font-bold text-[#111111]">{w.leaveDaysLeft} j</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Déplacement</div>
                  <div className="font-semibold">+{formatMAD(w.deplacement)}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Primes</div>
                  <div className="font-semibold">+{formatMAD(w.primes)}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Avances</div>
                  <div className="font-semibold text-red-600">−{formatMAD(w.advances)}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="text-[11px] text-[#64748B]">Reste à payer net</div>
                  <div className="text-xl font-bold tabular-nums text-[#000000] dark:text-white">{formatMAD(net)}</div>
                </div>
                <div className="flex gap-2">
                  {isWorkerRole && (
                    <button
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          workers: prev.workers.map((x) => (x.id === w.id ? { ...x, leaveRequest: `Demande envoyée le ${todayDate()}` } : x)),
                        }));
                        showToast('Demande de congé envoyée au Propriétaire', 'success');
                      }}
                      className="mx-btn-primary px-4 py-1.5 text-xs font-semibold"
                    >
                      Demander congé
                    </button>
                  )}
                  {isOwner && (
                    <>
                      <button onClick={() => setAdvanceModal(w)} className="mx-btn-outline px-3 py-1.5 text-xs font-semibold">
                        + Avance
                      </button>
                      <button onClick={() => showToast(`Contrat ${w.contractType} PDF prêt pour ${w.name}`, 'info')} className="mx-btn-primary px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> Contrat
                      </button>
                    </>
                  )}
                </div>
              </div>

              {(expiringSoon || w.leaveRequest) && (
                <div className="text-[11px] text-[#8A6D2B] bg-[#FFF3D6] border border-[#EBDAB0] rounded-xl px-3 py-2">
                  {expiringSoon && <div>Alerte fin CDD : {w.contractEnd}</div>}
                  {w.leaveRequest && <div>Congé : {w.leaveRequest}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {advanceModal && (
        <div className="fixed inset-0 z-50 bg-[#000000]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={addAdvance} className="mx-card w-full max-w-sm p-5 space-y-3 text-xs">
            <h3 className="font-serif text-lg font-bold text-[#000000]">Nouvelle avance · {advanceModal.name}</h3>
            <input type="number" min={1} value={advAmount} onChange={(e) => setAdvAmount(Number(e.target.value))} className="mx-input w-full px-3 py-2 tabular-nums" />
            <input value={advReason} onChange={(e) => setAdvReason(e.target.value)} className="mx-input w-full px-3 py-2" placeholder="Motif" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAdvanceModal(null)} className="mx-btn-outline px-4 py-2 font-semibold">Annuler</button>
              <button type="submit" className="mx-btn-primary px-4 py-2 font-semibold">Déduire du salaire</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ---------------- 8. SUPPLIERS ---------------- */
export const SuppliersPage: React.FC = () => {
  const { state, setState, currentUser, showToast, t } = useApp();

  const orderDirect = (supName: string, prodName: string, price: number, moq: number) => {
    setState((prev) => ({
      ...prev,
      documents: [
        {
          id: `doc-${Date.now()}`,
          number: `BC-F-${Date.now().toString().slice(-4)}`,
          type: 'Bon Commande',
          date: todayDate(),
          partyName: supName,
          partyType: 'Fournisseur',
          city: 'Maroc',
          address: 'Livraison Dépôt Sidi Ghanem',
          phone: state.settings.phone,
          items: [{ productId: 'sup', name: prodName, qty: moq, unitPrice: price }],
          subtotal: price * moq,
          deliveryFee: 0,
          tvaRate: 0,
          tvaAmount: 0,
          total: price * moq,
          payment: 'Virement',
          createdBy: currentUser?.name || 'Owner',
          lang: state.settings.language,
        },
        ...prev.documents,
      ],
    }));
    showToast(`Bon de commande envoyé à ${supName} (${moq}× ${prodName})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Fournisseurs', 'الموردين')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Comparaison des prix et commande directe</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {state.suppliers.map((s) => (
          <div key={s.id} className="mx-card p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#111111] inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {s.city}</div>
                <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">{s.name}</h3>
                <div className="text-xs text-[#64748B]">{s.phone}</div>
              </div>
              <div className="text-right text-xs">
                <div className="text-[#64748B]">À payer</div>
                <div className={`font-bold tabular-nums ${s.amountWeOwe > 0 ? 'text-[#8A6D2B]' : 'text-[#111111]'}`}>{formatMAD(s.amountWeOwe)}</div>
              </div>
            </div>
            <div className="space-y-2 border-t border-[#F4F2EC] pt-3">
              {s.products.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-[#FAF9F6] rounded-xl px-3 py-2">
                  <div>
                    <div className="font-semibold text-[#000000]">{p.name}</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums">MOQ: {p.moq} · {formatMAD(p.unitPrice)}/u.</div>
                  </div>
                  <button onClick={() => orderDirect(s.name, p.name, p.unitPrice, p.moq)} className="mx-btn-primary px-3 py-1 text-[11px] font-semibold">
                    Commander
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 9. DISTRIBUTORS ---------------- */
export const DistributorsPage: React.FC = () => {
  const { state, t } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Distributeurs', 'الموزعين')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Tarifs spéciaux, quantités et ventes mensuelles par distributeur</p>
      </div>
      <div className="mx-card p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-3">Distributeur</th>
              <th className="py-2 px-2">Ville</th>
              <th className="py-2 px-2">Remise spéciale</th>
              <th className="py-2 px-2 text-right">Volume / mois</th>
              <th className="py-2 px-2 text-right">CA mensuel</th>
              <th className="py-2 pl-2 text-right">Fin contrat</th>
            </tr>
          </thead>
          <tbody>
            {state.distributors.map((d) => (
              <tr key={d.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-3 pr-3 font-semibold text-[#000000] dark:text-white inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#111111]" /> {d.name}
                </td>
                <td className="py-3 px-2">{d.city}</td>
                <td className="py-3 px-2 font-bold text-[#8A6D2B] tabular-nums">−{d.specialDiscountPct}%</td>
                <td className="py-3 px-2 text-right tabular-nums">{d.qtyMonthly} u.</td>
                <td className="py-3 px-2 text-right tabular-nums font-bold text-[#000000]">{formatMAD(d.salesMonthly)}</td>
                <td className="py-3 pl-2 text-right tabular-nums text-[#64748B]">{d.contractEnd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
