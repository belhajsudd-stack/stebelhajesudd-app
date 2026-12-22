import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../store';
import { MoroccanSidePattern, MotorxiaLogo, ProductImage } from './Brand';
import { LanguageSwitcher } from './LanguageSwitcher';

export const LoginScreen: React.FC = () => {
  const { loginWithPin, state, t, ui } = useApp();
  const [pin, setPin] = useState<string>('');
  const [showPin, setShowPin] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string>('');
  const [hintOpen, setHintOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [pending2fa, setPending2fa] = useState<{ code: string; method: 'PIN' | 'Empreinte'; expectedOtp: string } | null>(null);
  const [otpInput, setOtpInput] = useState('');

  const finalizeLogin = (code: string, method: 'PIN' | 'Empreinte') => {
    const res = loginWithPin(code, method);
    if (!res.ok) {
      setError(res.error || t('Code PIN incorrect', 'الكود غالط'));
    } else {
      setError('');
      setPending2fa(null);
      setOtpInput('');
    }
  };

  const attemptLogin = (code: string, method: 'PIN' | 'Empreinte' = 'PIN') => {
    const clean = code.trim();
    if (clean.length !== 4) {
      setError(t('Entrez 4 chiffres pour votre code PIN.', 'دخل 4 أرقام ديال الكود PIN.'));
      return;
    }
    const matched = state.users.find((u) => u.pin === clean);
    if (matched && !matched.blocked && state.settings.twoFactorEnabled) {
      setPending2fa({ code: clean, method, expectedOtp: '2027' });
      setOtpInput('');
      setError('');
      return;
    }
    finalizeLogin(clean, method);
  };

  const verifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending2fa) return;
    if (otpInput.trim() === pending2fa.expectedOtp) {
      finalizeLogin(pending2fa.code, pending2fa.method);
    } else {
      setError(t('Code 2FA incorrect (démo : 2027)', 'كود 2FA غالط (تجريبي: 2027)'));
    }
  };

  const handleFingerprint = () => {
    setScanning(true);
    setError('');
    window.setTimeout(() => {
      setScanning(false);
      attemptLogin('1111', 'Empreinte');
    }, 550);
  };

  const isDarija = state.settings.language === 'darija';

  return (
    <div className="relative min-h-[100dvh] w-full mx-canvas flex items-start md:items-center justify-center overflow-x-hidden">
      <MoroccanSidePattern />

      {/* Desktop centered card (max-w 440px, rounded 36px); full-screen edge-to-edge on mobile */}
      <div
        className="relative z-10 w-full min-h-[100dvh] md:min-h-[92vh] md:max-w-[440px] md:my-[4vh] md:rounded-[36px] md:shadow-[0_30px_80px_rgba(0,0,0,0.18),0_0_0_1px_rgba(201,168,106,0.28)] flex flex-col justify-center px-6 py-7 sm:px-7 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #FFF9EE 0%, #FDFCF8 55%, #FFF6E6 100%)',
        }}
      >
        {/* Subtle vertical rotated watermark (desktop only) */}
        <div
          className="hidden md:block absolute end-2.5 top-1/2 -translate-y-1/2 rotate-90 origin-right text-[9px] tracking-[0.22em] text-[#9A7B4A]/65 whitespace-nowrap pointer-events-none select-none"
          aria-hidden="true"
        >
          EST. 2024 • PREMIUM LUBRICANTS
        </div>

        {/* Language switcher floating cleanly top-end */}
        <div className="absolute top-4 end-4 z-20">
          <LanguageSwitcher />
        </div>

        {/* Official Centered MOTORXIA OIL Logo */}
        <div className="pt-4 pb-5 flex justify-center">
          <MotorxiaLogo centered large />
        </div>

        {/* Welcome row alongside compact SAE 40 showcase */}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="font-serif italic text-[13px] text-[#8A6F3F] mb-2">
              {t('Premium Engine Performance', 'أداء ممتاز للمحرك')}
            </div>

            <h1 className="font-serif text-[38px] font-medium leading-[1.02] text-[#111111]">
              {ui('welcomeLine1')}
              <br />
              <i className="italic font-medium text-[#9A7B4A]">{ui('welcomeLine2')}</i>
            </h1>
            <p className="text-[13px] text-[#333333] mt-2 leading-[1.5]">
              {ui('loginSubtitle')}
            </p>
          </div>

          <div className="w-[106px] sm:w-[116px] shrink-0 drop-shadow-[0_14px_20px_rgba(0,0,0,0.18)]">
            <div className="rounded-[18px] overflow-hidden border border-[#E8DDC8]/70 bg-white/85 p-1">
              <ProductImage
                src="/assets/catalog/cat4_10w40.png"
                alt="MOTORXIA OIL 10W-40"
                className="w-full h-[132px] object-contain rounded-[12px]"
              />
            </div>
          </div>
        </div>

        {/* Auth Form */}
        {pending2fa ? (
          <form onSubmit={verifyOtp} className="space-y-3.5 text-center mt-7">
            <div className="font-serif text-xl font-bold text-[#111111]">
              {t('Vérification 2FA (OTP)', 'تحقق بخطوتين (2FA)')}
            </div>
            <p className="text-xs text-[#7A6B52]">
              {t('Code envoyé par WhatsApp (démo : 2027)', 'الكود توصلك عبر واتساب (تجريبي: 2027)')}
            </p>
            <input
              autoFocus
              maxLength={4}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              dir="ltr"
              className="w-full bg-white border border-[#E8DDC8] rounded-[14px] py-3.5 px-4 text-center text-2xl font-semibold tracking-[0.45em] text-[#111111] tabular-nums focus:outline-none focus:border-[#9A7B4A]"
            />
            {error && <div className="text-xs text-[#D00] font-medium">{error}</div>}
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPending2fa(null);
                  setPin('');
                  setError('');
                }}
                className="mx-btn-outline flex-1 py-3.5 text-xs font-semibold"
              >
                {t('Retour', 'رجوع')}
              </button>
              <button type="submit" className="mx-btn-primary flex-1 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase">
                {t('Valider', 'تأكيد')}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              attemptLogin(pin || '1111', 'PIN');
            }}
            className="mt-6"
          >
            <label
              htmlFor="mx-pin-input"
              className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase mb-2.5"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#9A7B4A]" />
              {ui('enterPin')}
            </label>

            <div className="bg-white border border-[#E8DDC8] rounded-[14px] flex items-center justify-between px-4 py-3.5 focus-within:border-[#9A7B4A] focus-within:ring-2 focus-within:ring-[#9A7B4A]/15 transition-all">
              <input
                id="mx-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setError('');
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                }}
                placeholder="••••"
                dir="ltr"
                className="w-full border-none outline-none bg-transparent text-[22px] tracking-[0.42em] text-[#111111] font-semibold tabular-nums placeholder:text-[#C9BC9E]"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Masquer PIN' : 'Afficher PIN'}
                className="text-[#8A6F3F] hover:text-[#111111] p-1 shrink-0"
              >
                {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {error && <p className="text-xs text-[#C62828] font-medium mt-2">{error}</p>}
            {scanning && (
              <p className="text-xs text-[#9A7B4A] font-medium mt-2">
                {t('Lecture de l’empreinte...', 'جاري قراءة البصمة...')}
              </p>
            )}

            <div className="flex items-center justify-between text-[13px] mt-3.5 mb-5 px-0.5">
              <label className="inline-flex items-center gap-2 text-[#333333] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#9A7B4A] rounded"
                />
                <span>{ui('rememberMe')}</span>
              </label>
              <button
                type="button"
                onClick={() => setHintOpen((v) => !v)}
                className="text-[#9A6F2E] font-semibold hover:underline"
              >
                {ui('forgotPin')}
              </button>
            </div>

            {hintOpen && (
              <div className="mb-4 p-3 rounded-[14px] bg-[#FFFDF8] border border-[#E8DDC8] text-[11px] text-[#5C4B2D] leading-relaxed">
                {t(
                  'Contactez le gérant pour réinitialiser votre PIN. Codes démo : ',
                  'عيط للمدير باش يبدل ليك الكود. الأكواد التجريبية: '
                )}
                <strong className="text-[#111111] tabular-nums">1111 · 2222 · 3333 · 4444 · 5555 · 6666</strong>
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer text-white text-[16px] tracking-[0.16em] font-semibold py-4 rounded-[14px] flex items-center justify-center gap-2.5 shadow-[0_10px_20px_rgba(154,123,74,0.3)] hover:brightness-105 active:scale-[0.99] transition-all"
              style={{
                background: 'linear-gradient(180deg, #C69A5B 0%, #9A7B4A 100%)',
              }}
            >
              <span>{ui('signIn')}</span>
              {isDarija ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-3 text-[#999999] text-[12px] my-5">
              <span className="flex-1 h-px bg-[#E8DDC8]" />
              <span>{ui('orContinueWith')}</span>
              <span className="flex-1 h-px bg-[#E8DDC8]" />
            </div>

            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={handleFingerprint}
                aria-label="Utiliser l'empreinte"
                className={`w-[74px] h-[74px] rounded-full border-[1.5px] bg-[#FFFDF8] flex items-center justify-center text-[#9A7B4A] hover:bg-[#FFF6E6] hover:border-[#9A7B4A] active:scale-95 transition-all shadow-sm ${
                  scanning ? 'border-[#9A7B4A] ring-4 ring-[#C9A86A]/25' : 'border-[#D9C9A3]'
                }`}
              >
                <Fingerprint className="w-8 h-8" strokeWidth={1.6} />
              </button>
              <div className="text-[13.5px] font-medium text-[#111111] mt-2.5">
                {ui('useFingerprint')}
              </div>
              <div className="text-[11.5px] text-[#888888]">
                {ui('touchSensor')}
              </div>
            </div>
          </form>
        )}

        {/* Quick Demo Role Switcher */}
        <div className="mt-6 pt-4 border-t border-[#E8DDC8]">
          <div className="text-[10px] tracking-[0.12em] uppercase text-[#8A6F3F] text-center mb-2 font-semibold">
            {t('Accès rapide démo (6 rôles)', 'دخول سريع تجريبي (6 أدوار)')}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {state.users.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => attemptLogin(u.pin, 'PIN')}
                className={`px-2 py-1.5 rounded-[10px] border text-[10.5px] flex items-center justify-between gap-1 transition-all ${
                  u.blocked
                    ? 'border-[#F0C8C8] bg-[#FFF5F5] text-[#C62828]'
                    : 'border-[#E8DDC8] bg-white/90 text-[#111111] hover:border-[#9A7B4A] hover:bg-[#FFF9EE]'
                }`}
              >
                <span className="truncate font-medium">{u.roleLabel.split(' / ')[0]}</span>
                <span className="tabular-nums font-bold text-[#9A7B4A] shrink-0">
                  {u.blocked ? 'BLQ' : u.pin}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
