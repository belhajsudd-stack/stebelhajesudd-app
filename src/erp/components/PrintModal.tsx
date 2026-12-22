import React, { useState } from 'react';
import { Printer, X, MessageCircle, FileText, Receipt } from 'lucide-react';
import { useApp } from '../store';
import { OFFICIAL_LOGO_URL, formatMAD } from './Brand';
import { DOC_TYPE_LABELS, getDocLangBadge, getLangMeta, PRINT_LABELS } from '../i18n';

export const PrintModal: React.FC = () => {
  const { printDoc, setPrintDoc, state } = useApp();
  const [paper, setPaper] = useState<'Thermal 58mm' | 'Thermal 80mm' | 'A4'>(state.settings.printerType);
  const [copies, setCopies] = useState<1 | 2>(state.settings.printCopies);

  if (!printDoc) return null;

  // GOLDEN RULE: Documents ALWAYS render, print, and share in their OWN saved language (printDoc.lang),
  // never changing when the user switches the interface language.
  const docLang = printDoc.lang || 'fr';
  const docMeta = getLangMeta(docLang);
  const isDocRtl = docMeta.dir === 'rtl';
  const docBadge = getDocLangBadge(docLang);
  const docTypeLabel = DOC_TYPE_LABELS[printDoc.type]?.[docLang] || printDoc.type;
  const pl = (k: keyof typeof PRINT_LABELS) => PRINT_LABELS[k][docLang] || PRINT_LABELS[k].fr;

  const s = state.settings;
  const formattedAddress = s.address.toLowerCase().includes(s.city.toLowerCase())
    ? s.address
    : `${s.address}, ${s.city}`;
  const displayWa =
    s.alertPhone.startsWith('212') && s.alertPhone.length === 12
      ? `0${s.alertPhone.slice(3).replace(/(\d)(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5')}`
      : s.alertPhone;

  const whatsappText = encodeURIComponent(
    `MOTORXIA OIL - ${docTypeLabel} ${printDoc.number}\n` +
      `${printDoc.partyType}: ${printDoc.partyName}\n` +
      `${printDoc.city}\n` +
      printDoc.items
        .map((it) => `- ${it.name} ×${it.qty} : ${it.unitPrice > 0 ? formatMAD(it.qty * it.unitPrice) : pl('toComplete')}`)
        .join('\n') +
      `\n${pl('delivery')}: ${formatMAD(printDoc.deliveryFee)}\n` +
      `${pl('total')}: ${formatMAD(printDoc.total)}\n` +
      `${pl('payment')}: ${printDoc.payment}\n` +
      `Tel: ${s.phone} | WhatsApp: ${displayWa}\n${formattedAddress}`
  );

  const isTicket = paper !== 'A4';
  const sheetWidth = paper === 'Thermal 58mm' ? 'max-w-[270px]' : paper === 'Thermal 80mm' ? 'max-w-[340px]' : 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 bg-[#000000]/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white dark:bg-[#1B1B1B] rounded-[24px] border border-[#EAE7E0] shadow-2xl overflow-hidden my-auto">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#F0EDE6] dark:border-white/10 bg-[#FAF9F6] dark:bg-[#161616]">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-[#000000] dark:text-neutral-300" />
            <h3 className="font-serif text-lg font-bold text-[#000000] dark:text-white">
              {pl('previewTitle')} · {printDoc.number}
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF6E6] border border-[#E8DDC8] text-[#111111]">
              {docBadge}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(['Thermal 58mm', 'Thermal 80mm', 'A4'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setPaper(mode)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  paper === mode
                    ? 'bg-[#000000] text-white'
                    : 'bg-white border border-[#EAE7E0] text-[#000000]'
                }`}
              >
                {mode === 'A4' ? <FileText className="w-3.5 h-3.5" /> : <Receipt className="w-3.5 h-3.5" />}
                {mode}
              </button>
            ))}
            <button
              onClick={() => setCopies(copies === 1 ? 2 : 1)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-[#EAE7E0] text-[#000000] whitespace-nowrap"
            >
              {copies} copie{copies === 2 ? 's' : ''}
            </button>
            <button
              onClick={() => setPrintDoc(null)}
              aria-label="Fermer"
              className="w-9 h-9 rounded-full bg-white border border-[#EAE7E0] text-[#000000] flex items-center justify-center hover:bg-[#F8F6F1]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className="p-5 bg-[#F4F2EC] dark:bg-[#14120F] max-h-[65vh] overflow-y-auto space-y-5"
          dir={docMeta.dir}
        >
          {Array.from({ length: copies }).map((_, copyIdx) => (
            <div
              key={copyIdx}
              dir={docMeta.dir}
              className={`print-only-sheet mx-auto bg-white text-[#0F172A] border border-[#EAE7E0] rounded-2xl shadow-sm p-5 ${sheetWidth} ${
                isTicket ? 'text-[11px] font-mono' : 'text-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#CBD5E1] pb-3 mb-3">
                <div className="logo flex items-center gap-3">
                  <img
                    src={OFFICIAL_LOGO_URL}
                    alt="MOTORXIA OIL"
                    className={`mx-logo-img block h-auto object-contain shrink-0 ${isTicket ? 'w-[108px]' : 'w-[168px]'}`}
                  />
                </div>
                <div className={isDocRtl ? 'text-left' : 'text-right'}>
                  <div className="font-bold text-[#000000] uppercase text-xs">{docTypeLabel}</div>
                  <div className="tabular-nums font-semibold">{printDoc.number}</div>
                  <div className="text-[10px] text-slate-500">
                    {copyIdx === 0 ? pl('clientCopy') : pl('companyCopy')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] border-b border-[#E2E8F0] pb-3 mb-3">
                <div>
                  <div className="font-semibold text-[#000000]">{formattedAddress}</div>
                  <div>Tél : {s.phone}{displayWa ? ` · WA : ${displayWa}` : ''}</div>
                  <div>Email : {s.email}</div>
                  <div className="text-[10px] text-slate-500">
                    ICE: {s.ice || pl('toComplete')} · RC: {s.rc || pl('toComplete')} · IF: {s.ifNumber || pl('toComplete')}
                  </div>
                </div>
                <div className={isDocRtl ? 'sm:text-left' : 'sm:text-right'}>
                  <div className="text-[10px] text-slate-500">{printDoc.partyType}</div>
                  {/* Client name NEVER translated */}
                  <div className="font-bold text-[#0F172A]">{printDoc.partyName}</div>
                  <div>{printDoc.address} · {printDoc.city}</div>
                  <div dir="ltr">{printDoc.phone}</div>
                  <div>{pl('date')} : {printDoc.date}</div>
                </div>
              </div>

              <table className={`w-full border-collapse mb-3 ${isDocRtl ? 'text-right' : 'text-left'}`}>
                <thead>
                  <tr className="border-b border-[#000000]/20 text-[#000000] text-[10px] uppercase">
                    <th className="py-1.5">{pl('article')}</th>
                    <th className={`py-1.5 ${isDocRtl ? 'text-left' : 'text-right'}`}>{pl('qty')}</th>
                    <th className={`py-1.5 ${isDocRtl ? 'text-left' : 'text-right'}`}>{pl('unitPrice')}</th>
                    <th className={`py-1.5 ${isDocRtl ? 'text-left' : 'text-right'}`}>{pl('total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {printDoc.items.map((it, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      {/* Product name / size NEVER translated */}
                      <td className="py-1.5 pe-2 font-medium">{it.name}</td>
                      <td className={`py-1.5 tabular-nums ${isDocRtl ? 'text-left' : 'text-right'}`}>{it.qty}</td>
                      <td className={`py-1.5 tabular-nums ${isDocRtl ? 'text-left' : 'text-right'}`}>
                        {it.unitPrice > 0 ? `${it.unitPrice} DH` : pl('toComplete')}
                      </td>
                      <td className={`py-1.5 tabular-nums font-semibold ${isDocRtl ? 'text-left' : 'text-right'}`}>
                        {it.unitPrice > 0 ? `${it.qty * it.unitPrice} DH` : pl('toComplete')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex flex-col items-end space-y-1 text-xs border-t border-[#CBD5E1] pt-2">
                <div className="flex justify-between w-48 tabular-nums">
                  <span className="text-slate-600">{pl('subtotal')}</span>
                  <span>{formatMAD(printDoc.subtotal)}</span>
                </div>
                {printDoc.deliveryFee > 0 && (
                  <div className="flex justify-between w-48 tabular-nums">
                    <span className="text-slate-600">{pl('delivery')}</span>
                    <span>{formatMAD(printDoc.deliveryFee)}</span>
                  </div>
                )}
                {printDoc.tvaAmount > 0 && (
                  <div className="flex justify-between w-48 tabular-nums">
                    <span className="text-slate-600">TVA ({printDoc.tvaRate}%)</span>
                    <span>{formatMAD(printDoc.tvaAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between w-48 font-bold text-sm text-[#000000] border-t border-[#000000]/30 pt-1 tabular-nums">
                  <span>{pl('total')}</span>
                  <span>{formatMAD(printDoc.total)}</span>
                </div>
                <div className="text-[11px] text-slate-600 pt-1">
                  {pl('payment')} : <strong className="text-[#000000]">{printDoc.payment}</strong>
                </div>
              </div>

              {printDoc.signatureDataUrl && (
                <div className="mt-3 pt-2 border-t border-dashed border-slate-300 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">{pl('signature')} :</span>
                  <img src={printDoc.signatureDataUrl} alt="Signature" className="h-12 object-contain" />
                </div>
              )}

              <div className="mt-3 pt-2 border-t border-slate-200 text-center text-[10px] text-slate-500">
                RIB : {s.rib || pl('toComplete')} · {s.printerName}
                <div className="mt-0.5 text-[#000000] font-medium">{pl('thanks')}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-[#F0EDE6] dark:border-white/10 bg-white dark:bg-[#1B1B1B]">
          <span className="text-xs text-[#777777] dark:text-neutral-300">
            {docBadge} · {paper} · {copies} copie{copies === 2 ? 's' : ''}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/${printDoc.phone.replace(/\D/g, '') || s.whatsapp}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4 text-[#8A6D2B]" /> {pl('sendWhatsapp')}
            </a>
            <button
              onClick={() => window.print()}
              className="mx-btn-primary px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> {pl('printNow')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
