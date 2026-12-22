import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice, LangCode, LANGUAGES, tr } from './i18n';
import { FREE_DELIVERY_THRESHOLD, ShopProduct } from './products';

export interface CartItem {
  product: ShopProduct;
  qty: number;
}

export function CartDrawer({
  open,
  lang,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: {
  open: boolean;
  lang: LangCode;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}) {
  if (!open) return null;
  const isRtl = LANGUAGES.find((l) => l.code === lang)?.dir === 'rtl';
  const subtotal = items.reduce((s, it) => s + it.product.price * it.qty, 0);
  const remainingFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm"
      style={{ justifyContent: isRtl ? 'flex-start' : 'flex-end' }}
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-[#0D131F] border-slate-200 dark:border-white/10 shadow-2xl flex flex-col text-[#0A0A0A] dark:text-white"
        style={{
          borderInlineStartWidth: '1px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C9A227]" />
            <h3 className="font-bold text-lg">
              {tr('cartTitle', lang)} ({items.reduce((s, i) => s + i.qty, 0)})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-[#0B1D33]/45 border-b border-slate-200 dark:border-white/10 space-y-2">
          <div className="text-xs font-medium flex justify-between">
            <span className={remainingFree === 0 ? 'text-emerald-500 font-semibold' : 'text-slate-600 dark:text-slate-300'}>
              {remainingFree === 0 ? tr('free', lang) + '!' : `${tr('freeOverHint', lang)}`}
            </span>
            {remainingFree > 0 && (
              <span className="text-[#C9A227] font-semibold tabular-nums">
                -{formatPrice(remainingFree)}
              </span>
            )}
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#FF6B00] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-slate-200 dark:divide-white/10">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-white/20" />
              <p className="text-sm text-slate-500 dark:text-slate-400">{tr('emptyCart', lang)}</p>
            </div>
          ) : (
            items.map(({ product, qty }) => (
              <div key={product.id} className="py-4 flex gap-3.5 items-center">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-18 h-16 rounded-xl object-cover bg-[#0A0A0A] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{product.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {product.size} · {formatPrice(product.price)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      className="w-7 h-7 rounded-full border border-slate-300 dark:border-white/20 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold tabular-nums w-5 text-center">{qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      className="w-7 h-7 rounded-full border border-slate-300 dark:border-white/20 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="font-bold text-sm text-[#C9A227] tabular-nums">
                    {formatPrice(product.price * qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label="Remove"
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-slate-500 dark:text-slate-400">{tr('subtotal', lang)}</span>
            <span className="text-2xl font-bold text-[#C9A227] tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onCheckout}
            className="w-full h-13 rounded-2xl gold-btn font-bold text-sm disabled:opacity-40 transition-all"
          >
            {tr('confirmOrder', lang)}
          </button>
        </div>
      </aside>
    </div>
  );
}
