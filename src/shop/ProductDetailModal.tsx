import React, { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { formatPrice, LangCode, tr } from './i18n';
import {
  FREE_DELIVERY_THRESHOLD,
  MOROCCO_CITIES,
  ShopProduct,
} from './products';

export function ProductDetailModal({
  product,
  lang,
  onClose,
  onAddToCart,
  onQuickOrder,
}: {
  product: ShopProduct | null;
  lang: LangCode;
  onClose: () => void;
  onAddToCart: (p: ShopProduct, qty: number) => void;
  onQuickOrder: (p: ShopProduct, qty: number, city: string) => void;
}) {
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [city, setCity] = useState(MOROCCO_CITIES[0].name);

  useEffect(() => {
    setActiveImg(0);
    setQty(1);
  }, [product]);

  if (!product) return null;

  const selectedCity = MOROCCO_CITIES.find((c) => c.name === city) || MOROCCO_CITIES[0];
  const subtotal = product.price * qty;
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : selectedCity.fee;
  const total = subtotal + deliveryFee;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0D131F] border border-slate-200 dark:border-[#C9A227]/25 shadow-2xl text-[#0A0A0A] dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-7 py-4 bg-white/95 dark:bg-[#0D131F]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
          <div className="text-xs font-medium tracking-wider text-[#C9A227] uppercase">
            {product.brand} · {product.size}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8 grid lg:grid-cols-2 gap-8">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0A0A0A] border border-slate-200 dark:border-white/10">
              <img
                src={product.gallery[activeImg] || product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-3">
              {product.gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImg === idx
                      ? 'border-[#C9A227] scale-[1.03]'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Client Reviews */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm">{tr('reviewsTitle', lang)}</h4>
                <span className="text-xs text-[#C9A227] flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#C9A227]" />
                  {product.rating.toFixed(1)} ({product.reviewsCount})
                </span>
              </div>
              {product.reviews.map((rv, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0B1D33] text-[#C9A227] font-bold text-xs flex items-center justify-center shrink-0">
                    {rv.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold">{rv.name}</span>
                      <span className="text-slate-400">· {rv.city}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{rv.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Purchase Module & Specs */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">{product.name}</h2>
              <div className="flex items-center gap-3 mt-2 text-sm">
                <div className="flex items-center gap-0.5 text-[#C9A227]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#C9A227]" />
                  ))}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {product.reviewsCount} avis vérifiés
                </span>
              </div>
              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-bold text-[#C9A227] tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {product.oldPrice && (
                  <span className="text-base line-through text-slate-400 tabular-nums">
                    {formatPrice(product.oldPrice)}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                {product.description[lang]}
              </p>
            </div>

            {/* Technical Specs Table */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-white/[0.04] text-xs font-semibold tracking-wide text-[#C9A227]">
                {tr('specs', lang)}
              </div>
              <div className="divide-y divide-slate-200 dark:divide-white/10 text-xs">
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Viscosité</span>
                  <span className="font-semibold text-end">{product.viscosity}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Type</span>
                  <span className="font-semibold text-end">{product.oilType}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Usage</span>
                  <span className="font-semibold text-end">{product.usage}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Véhicules compatibles</span>
                  <span className="font-medium text-end">{product.compatibleCars}</span>
                </div>
              </div>
            </div>

            {/* Quantity & Delivery Calculator */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0B1D33]/50 border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Quantité</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-9 h-9 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
                  <Truck className="w-3.5 h-3.5 text-[#C9A227]" />
                  {tr('deliveryCalc', lang)}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#0A0A0A] border border-slate-300 dark:border-white/15 text-sm"
                >
                  {MOROCCO_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} — {c.fee === 0 ? tr('free', lang) : formatPrice(c.fee)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{tr('subtotal', lang)}</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{tr('delivery', lang)}</span>
                  <span className={deliveryFee === 0 ? 'text-emerald-500 font-semibold' : 'tabular-nums'}>
                    {deliveryFee === 0 ? tr('free', lang) : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold">
                  <span>{tr('total', lang)}</span>
                  <span className="text-[#C9A227] tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, qty);
                  onClose();
                }}
                className="h-13 rounded-2xl border border-[#C9A227]/60 hover:bg-[#C9A227]/10 text-[#C9A227] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {tr('addToCart', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  onQuickOrder(product, qty, city);
                  onClose();
                }}
                className="h-13 rounded-2xl gold-btn font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Check className="w-4 h-4" />
                {tr('navOrder', lang)}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-[#C9A227] shrink-0" />
              <span>{tr('trustOriginal', lang)} · {tr('freeOverHint', lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
