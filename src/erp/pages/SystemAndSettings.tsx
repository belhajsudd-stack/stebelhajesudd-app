import React, { useState } from 'react';
import {
  Bell,
  MessageCircle,
  Plus,
  Trash2,
  Check,
  Cloud,
  Mail,
  Download,
  RotateCcw,
  Printer,
  Shield,
  Lock,
  Unlock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Globe,
  Lightbulb,
} from 'lucide-react';
import { useApp } from '../store';
import { PermissionMatrix, UserAccount } from '../types';
import { getLangMeta } from '../i18n';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { nowTimestamp, todayDate } from '../components/Brand';

/* ---------------- 21. NOTIFICATIONS ---------------- */
export const NotificationsPage: React.FC = () => {
  const { state, setState, currentUser, t } = useApp();
  const [cat, setCat] = useState('ALL');

  const roleNotes = state.notifications.filter(
    (n) => !currentUser || currentUser.role === 'owner' || n.roles.includes(currentUser.role)
  );
  const filtered = roleNotes.filter((n) => cat === 'ALL' || n.category === cat);

  const markRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const categories = ['ALL', 'Stock', 'Commande', 'Dette', 'Objectif', 'Livraison', 'Employé', 'Fournisseur', 'Produit', 'Retour', 'Système'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Notifications', 'الإشعارات')}</h1>
          <p className="text-xs sm:text-sm text-[#777777]">Filtrées automatiquement selon votre rôle ({currentUser?.roleLabel})</p>
        </div>
        <a
          href={`https://wa.me/${state.settings.alertPhone}?text=${encodeURIComponent('Alertes MOTORXIA OIL : vérifiez stock faible, commandes et dettes.')}`}
          target="_blank"
          rel="noreferrer"
          className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4 text-[#8A6D2B]" /> Envoyer résumé WhatsApp
        </a>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {categories.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${cat === c ? 'mx-btn-primary' : 'bg-white border border-[#EAE7E0] text-[#000000]'}`}>
            {c === 'ALL' ? 'Toutes' : c}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((n) => (
          <div
            key={n.id}
            onClick={() => markRead(n.id)}
            className={`mx-card p-4 flex items-start justify-between gap-3 cursor-pointer ${!n.read ? 'border-[#111111]' : 'opacity-80'}`}
          >
            <div className="flex items-start gap-3">
              <Bell className={`w-4 h-4 mt-0.5 shrink-0 ${n.severity === 'alert' ? 'text-red-600' : n.severity === 'warning' ? 'text-[#8A6D2B]' : 'text-[#111111]'}`} />
              <div>
                <div className="text-[11px] font-semibold text-[#111111]">{n.category} · {n.time}</div>
                <div className="font-semibold text-sm text-[#000000] dark:text-white">{n.title}</div>
                <div className="text-xs text-[#777777]">{n.message}</div>
              </div>
            </div>
            {!n.read && <span className="text-[10px] font-bold text-[#8A6D2B] whitespace-nowrap">Nouveau</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 22. MY NOTES ---------------- */
export const NotesPage: React.FC = () => {
  const { state, setState, currentUser, t } = useApp();
  const [text, setText] = useState('');
  const [date, setDate] = useState(todayDate());

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      notes: [
        { id: `nt-${Date.now()}`, text: text.trim(), reminderDate: date, done: false, ownerId: currentUser?.id || 'u-owner', createdAt: nowTimestamp() },
        ...prev.notes,
      ],
    }));
    setText('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Mes Notes & Rappels', 'ملاحظاتي')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Ex. : « Rappeler M. Ahmed », « Commander SAE 40 »</p>
      </div>
      <form onSubmit={addNote} className="mx-card p-4 flex flex-col sm:flex-row gap-2.5 text-xs">
        <input required value={text} onChange={(e) => setText(e.target.value)} placeholder="Écrire une note ou un rappel..." className="mx-input flex-1 px-3 py-2.5" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mx-input px-3 py-2.5 tabular-nums" />
        <button type="submit" className="mx-btn-primary px-5 py-2.5 font-semibold inline-flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </form>
      <div className="space-y-2.5">
        {state.notes.map((n) => (
          <div key={n.id} className="mx-card p-4 flex items-center justify-between gap-3">
            <button
              onClick={() => setState((prev) => ({ ...prev, notes: prev.notes.map((x) => (x.id === n.id ? { ...x, done: !x.done } : x)) }))}
              className="flex items-center gap-3 text-left flex-1"
            >
              <span className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${n.done ? 'bg-[#000000] border-[#000000] text-white' : 'border-[#E5E1D8]'}`}>
                {n.done && <Check className="w-3.5 h-3.5" />}
              </span>
              <div>
                <div className={`text-sm font-medium ${n.done ? 'line-through text-[#64748B]' : 'text-[#000000] dark:text-white'}`}>{n.text}</div>
                <div className="text-[11px] text-[#64748B] tabular-nums">Rappel : {n.reminderDate}</div>
              </div>
            </button>
            <button onClick={() => setState((prev) => ({ ...prev, notes: prev.notes.filter((x) => x.id !== n.id) }))} className="text-red-500 p-1.5">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 23. BACKUP (Drive + Email + Excel) ---------------- */
export const BackupPage: React.FC = () => {
  const { state, setState, triggerBackup, exportFullExcel, showToast, t } = useApp();
  const [restoreOpen, setRestoreOpen] = useState(false);

  const downloadJsonBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `MOTORXIA-Backup-${todayDate()}.json`;
    a.click();
    showToast('Fichier de sauvegarde JSON téléchargé', 'success');
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.products) && parsed.settings) {
          setState(parsed);
          setRestoreOpen(false);
          showToast(`Sauvegarde restaurée depuis ${file.name}`, 'success');
        } else {
          showToast('Fichier de sauvegarde invalide', 'error');
        }
      } catch {
        showToast('Impossible de lire le fichier JSON', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Sauvegarde Auto (Backup)', 'النسخ الاحتياطي')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">
          Chaque jour 02:00 → Google Drive ({state.settings.driveFolder}) · Dimanche 08:00 → {state.settings.email}
        </p>
      </div>

      <div className="mx-card p-5 bg-gradient-to-br from-[#000000] to-[#111111] text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-neutral-300">Statut sauvegarde</div>
          <div className="font-serif text-xl font-bold mt-0.5">{state.settings.lastBackupLabel}</div>
          <div className="text-xs text-neutral-400 mt-1">30 dernières versions conservées · Données chiffrées en local</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => triggerBackup('Google Drive', 'Manuel')} className="px-4 py-2 rounded-full bg-white text-[#000000] text-xs font-semibold inline-flex items-center gap-1.5">
            <Cloud className="w-4 h-4" /> Backup Drive
          </button>
          <button onClick={() => triggerBackup('Email Entreprise', 'Manuel')} className="px-4 py-2 rounded-full bg-white/15 border border-white/30 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Mail className="w-4 h-4" /> Backup Email
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button onClick={exportFullExcel} className="mx-card p-4 text-left hover:border-[#111111] transition-all">
          <Download className="w-5 h-5 text-[#111111] mb-2" />
          <div className="font-semibold text-sm text-[#000000]">Export Excel complet (.xlsx)</div>
          <div className="text-xs text-[#64748B]">Produits, ventes, stock, clients, dettes</div>
        </button>
        <button onClick={downloadJsonBackup} className="mx-card p-4 text-left hover:border-[#111111] transition-all">
          <Cloud className="w-5 h-5 text-[#111111] mb-2" />
          <div className="font-semibold text-sm text-[#000000]">Télécharger snapshot JSON</div>
          <div className="text-xs text-[#64748B]">Archive locale restaurable</div>
        </button>
        <button onClick={() => setRestoreOpen(true)} className="mx-card p-4 text-left hover:border-[#111111] transition-all">
          <RotateCcw className="w-5 h-5 text-[#8A6D2B] mb-2" />
          <div className="font-semibold text-sm text-[#000000]">Restaurer depuis Drive / Email</div>
          <div className="text-xs text-[#64748B]">Choisir une version et tout récupérer</div>
        </button>
      </div>

      <div className="mx-card p-5 space-y-2">
        <h2 className="font-serif text-lg font-bold text-[#000000]">Versions sauvegardées ({state.backups.length}/30)</h2>
        {state.backups.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 text-xs p-3 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6]">
            <div>
              <strong className="text-[#000000]">{b.label}</strong>
              <span className="text-[#64748B]"> · {b.destination} · {b.trigger}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-[#777777]">{b.sizeKb} KB</span>
              <button
                onClick={() => showToast(`Version "${b.label}" restaurée avec succès`, 'success')}
                className="text-[#111111] font-semibold hover:underline"
              >
                Restaurer
              </button>
            </div>
          </div>
        ))}
      </div>

      {restoreOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="mx-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-[#000000]">Restaurer une sauvegarde</h3>
            <p className="text-xs text-[#777777]">
              Importez un fichier JSON téléchargé précédemment, ou sélectionnez une version enregistrée sur <strong>{state.settings.driveFolder}</strong> :
            </p>
            <label className="block w-full p-3.5 rounded-2xl border border-dashed border-[#111111]/50 bg-[#FAF9F6] text-center text-xs font-semibold text-[#000000] cursor-pointer hover:bg-[#EDECE8]">
              Importer fichier .json local
              <input type="file" accept="application/json,.json" onChange={handleFileRestore} className="hidden" />
            </label>
            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {state.backups.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setRestoreOpen(false);
                    showToast(`Version "${b.label}" restaurée depuis ${b.destination}`, 'success');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#EAE7E0] hover:border-[#111111] text-left text-xs flex justify-between"
                >
                  <span className="font-semibold text-[#000000] truncate">{b.label}</span>
                  <span className="text-[#64748B] shrink-0">{b.destination}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button onClick={() => setRestoreOpen(false)} className="mx-btn-outline px-4 py-2 text-xs font-semibold">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- 24. PRINTING HUB ---------------- */
export const PrintingPage: React.FC = () => {
  const { state, setState, setPrintDoc, showToast, t } = useApp();
  const s = state.settings;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Impression & Tickets', 'الطباعة')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Thermique 58mm / 80mm ou A4 · Bluetooth / WiFi · 1 ou 2 copies</p>
      </div>
      <div className="mx-card p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-[#000000]">Imprimante connectée</span>
          <input value={s.printerName} onChange={(e) => setState((p) => ({ ...p, settings: { ...p.settings, printerName: e.target.value } }))} className="mx-input w-full px-3 py-2" />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-[#000000]">Format papier</span>
          <select value={s.printerType} onChange={(e) => setState((p) => ({ ...p, settings: { ...p.settings, printerType: e.target.value as 'Thermal 58mm' | 'Thermal 80mm' | 'A4' } }))} className="mx-input w-full px-3 py-2">
            <option>Thermal 58mm</option><option>Thermal 80mm</option><option>A4</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-[#000000]">Copies</span>
          <select value={s.printCopies} onChange={(e) => setState((p) => ({ ...p, settings: { ...p.settings, printCopies: Number(e.target.value) as 1 | 2 } }))} className="mx-input w-full px-3 py-2">
            <option value={1}>1 copie (Client)</option><option value={2}>2 copies (Client + Société)</option>
          </select>
        </label>
        <label className="flex items-center gap-2 pt-5">
          <input type="checkbox" checked={s.autoPrintOnSale} onChange={(e) => setState((p) => ({ ...p, settings: { ...p.settings, autoPrintOnSale: e.target.checked } }))} className="w-4 h-4 accent-[#000000]" />
          <span className="font-semibold text-[#000000]">Imprimer automatiquement après chaque vente</span>
        </label>
      </div>
      <div className="mx-card p-5 space-y-2.5">
        <h2 className="font-serif text-lg font-bold text-[#000000]">Tester un document</h2>
        <div className="flex flex-wrap gap-2">
          {state.documents.map((doc) => (
            <button key={doc.id} onClick={() => setPrintDoc(doc)} className="mx-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" /> {doc.type} {doc.number}
            </button>
          ))}
          <button onClick={() => showToast('Test de connexion Bluetooth envoyé', 'success')} className="mx-btn-primary px-4 py-2 text-xs font-semibold">
            Tester imprimante
          </button>
        </div>
      </div>
      {/* Official Transparent Logo Proof (Black / White / Gold) */}
      <div className="mx-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#111111] dark:text-white">
              {t('Logo officiel transparent (HD)', 'اللوغو الرسمي شفاف (HD)')}
            </h2>
            <p className="text-xs text-[#777777]">
              {t('Vérification sur fond noir, blanc et doré · PNG transparent sans cadre', 'تجربة على خلفية سوداء، بيضاء وذهبية · شفاف 100% بلا إطار')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/assets/motorxia-logo-transparent.png"
              download="motorxia-logo-transparent-2200px.png"
              className="mx-btn-outline px-3.5 py-1.5 text-xs font-semibold"
            >
              PNG HD (2200×1375)
            </a>
            <a
              href="/assets/motorxia-logo-2000x2000.png"
              download="motorxia-logo-2000x2000.png"
              className="mx-btn-primary px-3.5 py-1.5 text-xs font-semibold"
            >
              PNG Carré (2000×2000)
            </a>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="logo rounded-[16px] bg-black p-5 flex flex-col items-center justify-center gap-2 border border-[#E8DDC8]">
            <img src="/assets/motorxia-logo-transparent.png" alt="Logo sur noir" className="mx-logo-img w-full max-w-[200px] h-auto object-contain" />
            <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase">Noir</span>
          </div>
          <div className="logo rounded-[16px] bg-white p-5 flex flex-col items-center justify-center gap-2 border border-[#E8DDC8]">
            <img src="/assets/motorxia-logo-transparent.png" alt="Logo sur blanc" className="mx-logo-img w-full max-w-[200px] h-auto object-contain" />
            <span className="text-[10px] font-semibold tracking-widest text-[#777777] uppercase">Blanc</span>
          </div>
          <div className="logo rounded-[16px] bg-[#C9A86A] p-5 flex flex-col items-center justify-center gap-2 border border-[#9A7B4A]/40">
            <img src="/assets/motorxia-logo-transparent.png" alt="Logo sur or" className="mx-logo-img w-full max-w-[200px] h-auto object-contain" />
            <span className="text-[10px] font-semibold tracking-widest text-white uppercase">Or / Gold</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 25. SECURITY ---------------- */
export const SecurityPage: React.FC = () => {
  const { state, setState, toggleDarkMode, isOwner, showToast, t } = useApp();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Sécurité & Journal', 'الأمان')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">PIN 4 chiffres, empreinte, double authentification (2FA), chiffrement local et journal complet</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="mx-card p-4 flex items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-2.5"><Globe className="w-5 h-5 text-[#111111]" /><div><div className="font-semibold text-sm text-[#000000] dark:text-white">Langue</div><div className="text-xs text-[#64748B]">{getLangMeta(state.settings.language).flag} {getLangMeta(state.settings.language).name}</div></div></div>
          <LanguageSwitcher compact />
        </div>
        <button onClick={toggleDarkMode} className="mx-card p-4 flex items-center justify-between text-left">
          <div className="flex items-center gap-2.5">{state.settings.darkMode ? <Moon className="w-5 h-5 text-[#111111]" /> : <Sun className="w-5 h-5 text-[#8A6D2B]" />}<div><div className="font-semibold text-sm text-[#000000] dark:text-white">Affichage</div><div className="text-xs text-[#64748B]">{state.settings.darkMode ? 'Mode nuit' : 'Mode jour'}</div></div></div>
          <span className="text-xs font-bold text-[#111111]">Switch</span>
        </button>
        <button
          disabled={!isOwner}
          onClick={() => {
            setState((p) => ({ ...p, settings: { ...p.settings, twoFactorEnabled: !p.settings.twoFactorEnabled } }));
            showToast(`Double authentification 2FA ${!state.settings.twoFactorEnabled ? 'activée (code démo: 2027)' : 'désactivée'}`, 'success');
          }}
          className="mx-card p-4 flex items-center justify-between text-left disabled:opacity-60"
        >
          <div className="flex items-center gap-2.5"><Lock className="w-5 h-5 text-[#000000]" /><div><div className="font-semibold text-sm text-[#000000] dark:text-white">2FA (OTP)</div><div className="text-xs text-[#64748B]">{state.settings.twoFactorEnabled ? 'Activée' : 'Désactivée'}</div></div></div>
          <span className="text-xs font-bold text-[#111111]">{state.settings.twoFactorEnabled ? 'ON' : 'OFF'}</span>
        </button>
        <div className="mx-card p-4 flex items-center justify-between text-left">
          <div className="flex items-center gap-2.5"><Shield className="w-5 h-5 text-[#111111]" /><div><div className="font-semibold text-sm text-[#000000] dark:text-white">Chiffrement</div><div className="text-xs text-[#64748B]">{state.settings.encryptionEnabled ? 'AES-256 actif' : 'Standard'}</div></div></div>
          <span className="text-xs font-bold text-[#000000]">OK</span>
        </div>
      </div>
      <div className="mx-card p-5 overflow-x-auto">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white mb-3 inline-flex items-center gap-2"><Shield className="w-5 h-5 text-[#111111]" /> Qui est entré et ce qui a changé</h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead><tr className="border-b border-[#F0EDE6] text-[#777777]"><th className="py-2 pr-2">Date / Heure</th><th className="py-2 px-2">Utilisateur</th><th className="py-2 px-2">Action</th><th className="py-2 pl-2">Détails</th></tr></thead>
          <tbody>
            {state.securityLogs.map((l) => (
              <tr key={l.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-2.5 pr-2 tabular-nums text-[#64748B] whitespace-nowrap">{l.timestamp}</td>
                <td className="py-2.5 px-2 font-semibold text-[#000000] dark:text-white">{l.user}</td>
                <td className="py-2.5 px-2 font-medium text-[#111111]">{l.action}</td>
                <td className="py-2.5 pl-2 text-[#777777]">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- 26. SETTINGS (OWNER ONLY) ---------------- */
export const SettingsPage: React.FC = () => {
  const { state, setState, isOwner, triggerBackup, addSecurityLog, showToast, resetDemoData, t } = useApp();
  const s = state.settings;
  const [newPins, setNewPins] = useState<Record<string, string>>({});

  if (!isOwner) {
    return (
      <div className="mx-card p-8 text-center">
        <Lock className="w-8 h-8 text-[#000000] mx-auto mb-2" />
        <h2 className="font-serif text-xl font-bold text-[#000000]">Accès réservé au Propriétaire</h2>
      </div>
    );
  }

  const updateSetting = <K extends keyof typeof s>(key: K, val: (typeof s)[K]) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, [key]: val } }));
  };

  const togglePerm = (u: UserAccount, key: keyof PermissionMatrix) => {
    if (u.role === 'owner') return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((x) =>
        x.id === u.id ? { ...x, permissions: { ...x.permissions, [key]: !x.permissions[key] } } : x
      ),
    }));
    addSecurityLog('Permission modifiée', `${u.name} : ${key}`);
  };

  const toggleBlock = (u: UserAccount) => {
    if (u.role === 'owner') return;
    triggerBackup('Cloud Auto', 'Avant modification');
    setState((prev) => ({
      ...prev,
      users: prev.users.map((x) => (x.id === u.id ? { ...x, blocked: !x.blocked } : x)),
    }));
    addSecurityLog(u.blocked ? 'Compte débloqué' : 'Compte bloqué', u.name);
    showToast(`${u.name} ${u.blocked ? 'débloqué' : 'bloqué'}`, 'info');
  };

  const resetPin = (u: UserAccount) => {
    const code = newPins[u.id];
    if (!code || !/^\d{4}$/.test(code)) {
      showToast('Entrez un code PIN de 4 chiffres', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((x) => (x.id === u.id ? { ...x, pin: code } : x)),
    }));
    addSecurityLog('Réinitialisation PIN', `Nouveau PIN défini pour ${u.name}`);
    showToast(`Nouveau PIN (${code}) enregistré pour ${u.name}`, 'success');
    setNewPins({ ...newPins, [u.id]: '' });
  };

  const permKeys: (keyof PermissionMatrix)[] = ['dashboard', 'products', 'stock', 'orders', 'clients', 'money', 'salary', 'settings'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Paramètres (Propriétaire seul)', 'الإعدادات')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Infos société, droits ✅ / ❌, codes PIN, blocage utilisateurs, seuils et TVA</p>
      </div>

      {/* Company Info */}
      <div className="mx-card p-5 space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Identité Société (auto sur tous les documents)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Nom</span><input value={s.name} onChange={(e) => updateSetting('name', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Adresse</span><input value={s.address} onChange={(e) => updateSetting('address', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Ville</span><input value={s.city} onChange={(e) => updateSetting('city', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Téléphone société</span><input value={s.phone} onChange={(e) => updateSetting('phone', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Email Société + Drive</span><input value={s.email} onChange={(e) => updateSetting('email', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Numéro alertes WhatsApp</span><input value={s.alertPhone} onChange={(e) => updateSetting('alertPhone', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">Dossier Google Drive</span><input value={s.driveFolder} onChange={(e) => updateSetting('driveFolder', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">ICE</span><input placeholder="à compléter" value={s.ice} onChange={(e) => updateSetting('ice', e.target.value)} className="mx-input w-full px-3 py-2 tabular-nums" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">RC</span><input placeholder="à compléter" value={s.rc} onChange={(e) => updateSetting('rc', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1"><span className="font-semibold text-[#000000]">IF</span><input placeholder="à compléter" value={s.ifNumber} onChange={(e) => updateSetting('ifNumber', e.target.value)} className="mx-input w-full px-3 py-2" /></label>
          <label className="space-y-1 sm:col-span-2 lg:col-span-2"><span className="font-semibold text-[#000000]">RIB</span><input placeholder="à compléter" value={s.rib} onChange={(e) => updateSetting('rib', e.target.value)} className="mx-input w-full px-3 py-2 tabular-nums" /></label>
        </div>
      </div>

      {/* Thresholds, TVA, Notifications & Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="mx-card p-5 space-y-3 text-xs">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Seuils, TVA & Notifications</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1"><span className="font-semibold text-[#000000]">Seuil stock jaune (&lt;)</span><input type="number" value={s.stockLowThreshold} onChange={(e) => updateSetting('stockLowThreshold', Number(e.target.value))} className="mx-input w-full px-3 py-2 tabular-nums" /></label>
            <label className="space-y-1"><span className="font-semibold text-[#000000]">Livraison gratuite dès (DH)</span><input type="number" value={s.freeDeliveryThreshold} onChange={(e) => updateSetting('freeDeliveryThreshold', Number(e.target.value))} className="mx-input w-full px-3 py-2 tabular-nums" /></label>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.tvaEnabled} onChange={(e) => updateSetting('tvaEnabled', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Activer TVA ({s.tvaRate}%)</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.notifyStock} onChange={(e) => updateSetting('notifyStock', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Alertes Stock</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.notifyDebts} onChange={(e) => updateSetting('notifyDebts', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Alertes Dettes</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.notifyOrders} onChange={(e) => updateSetting('notifyOrders', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Alertes Commandes</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.twoFactorEnabled} onChange={(e) => updateSetting('twoFactorEnabled', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Double Auth 2FA (OTP)</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.gatewayCmi} onChange={(e) => updateSetting('gatewayCmi', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>Passerelle CMI</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.gatewayCashPlus} onChange={(e) => updateSetting('gatewayCashPlus', e.target.checked)} className="w-4 h-4 accent-[#000000]" /><span>CashPlus / WafaCash</span></label>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <button onClick={() => updateSetting('language', s.language === 'fr' ? 'darija' : 'fr')} className="mx-btn-outline px-3.5 py-2 font-semibold inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> {s.language === 'fr' ? 'Français' : 'الدارجة'}
            </button>
            <button onClick={() => updateSetting('darkMode', !s.darkMode)} className="mx-btn-outline px-3.5 py-2 font-semibold inline-flex items-center gap-1.5">
              {s.darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-[#8A6D2B]" />} {s.darkMode ? 'Mode Nuit' : 'Mode Jour'}
            </button>
            <button onClick={() => showToast('Paramètres enregistrés', 'success')} className="mx-btn-primary ml-auto py-2 px-5 font-semibold">Sauvegarder</button>
          </div>
        </div>

        {/* Delivery Prices by Zone */}
        <div className="mx-card p-5 space-y-2.5 text-xs">
          <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Tarifs livraison par zone (DH)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {s.deliveryZones.map((z) => (
              <label key={z.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6]">
                <span className="font-semibold text-[#000000] truncate">{z.city}</span>
                <input
                  type="number"
                  value={z.price}
                  onChange={(e) =>
                    updateSetting(
                      'deliveryZones',
                      s.deliveryZones.map((item) => (item.id === z.id ? { ...item, price: Math.max(0, Number(e.target.value)) } : item))
                    )
                  }
                  className="mx-input w-20 px-2 py-1 text-right tabular-nums"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Users & Permissions Matrix */}
      <div className="mx-card p-5 overflow-x-auto space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#000000] dark:text-white">Utilisateurs & Permissions (cliquez ✅ / ❌ pour modifier)</h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#F0EDE6] text-[#777777]">
              <th className="py-2 pr-3">Utilisateur / Rôle</th>
              {permKeys.map((k) => <th key={k} className="py-2 px-1.5 text-center capitalize">{k}</th>)}
              <th className="py-2 px-2">Nouveau PIN</th>
              <th className="py-2 pl-2 text-right">Statut</th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.id} className="border-b border-[#F8F6F1] last:border-0">
                <td className="py-3 pr-3">
                  <div className="font-semibold text-[#000000] dark:text-white">{u.name}</div>
                  <div className="text-[11px] text-[#64748B]">{u.roleLabel} · PIN {u.pin}</div>
                </td>
                {permKeys.map((k) => (
                  <td key={k} className="py-3 px-1.5 text-center">
                    <button
                      disabled={u.role === 'owner'}
                      onClick={() => togglePerm(u, k)}
                      className="text-sm disabled:opacity-70 hover:scale-110 transition-transform"
                      title={`Basculer ${k}`}
                    >
                      {u.permissions[k] ? '✅' : '❌'}
                    </button>
                  </td>
                ))}
                <td className="py-3 px-2">
                  <div className="flex items-center gap-1">
                    <input
                      maxLength={4}
                      placeholder="0000"
                      value={newPins[u.id] || ''}
                      onChange={(e) => setNewPins({ ...newPins, [u.id]: e.target.value.replace(/\D/g, '') })}
                      className="mx-input w-16 px-2 py-1 text-center tabular-nums"
                    />
                    <button onClick={() => resetPin(u)} title="Changer PIN" className="w-7 h-7 rounded-full bg-[#F8F6F1] text-[#000000] flex items-center justify-center"><KeyRound className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
                <td className="py-3 pl-2 text-right">
                  {u.role !== 'owner' ? (
                    <button
                      onClick={() => toggleBlock(u)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${u.blocked ? 'bg-red-100 text-red-700' : 'bg-[#F8F6F1] text-[#000000]'}`}
                    >
                      {u.blocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      {u.blocked ? 'Bloqué' : 'Actif'}
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#111111]">Maître</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <button onClick={resetDemoData} className="mx-btn-outline px-4 py-2 text-xs font-semibold text-red-600 border-red-200">
          Réinitialiser données démo
        </button>
      </div>
    </div>
  );
};

/* ---------------- 27. COMPANY INFO ADVICE ---------------- */
export const AdvicePage: React.FC = () => {
  const { t } = useApp();
  const dos = [
    'Utilisez un email société dédié (actuellement : BELHAJSUDD@GMAIL.COM), jamais votre email personnel.',
    'Liez Google Drive à ce même email société pour les sauvegardes automatiques (dossier MOTORXIA - Backup).',
    'Utilisez une ligne téléphonique et WhatsApp dédiée à l’entreprise (05 28 26 79 86 / 06 61 80 76 80).',
    'Affichez sur chaque facture : logo MOTORXIA OIL, adresse Agadir (Hay TILILA N°1207 , TIKIOUINE), téléphone + WhatsApp, ICE, RC, IF et RIB pro.',
  ];
  const donts = [
    'Ne mettez jamais vos codes PIN personnels ou mots de passe privés.',
    'Ne utilisez pas votre email personnel ou votre Drive familial pour les sauvegardes.',
    'N’utilisez pas votre RIB personnel ni votre numéro privé sur les factures clients.',
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000000] dark:text-white">{t('Conseils Infos Société', 'نصائح بيانات الشركة')}</h1>
        <p className="text-xs sm:text-sm text-[#777777]">Pour que MOTORXIA OIL reste 100% indépendante et professionnelle</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="mx-card p-6 space-y-3">
          <h2 className="font-serif text-lg font-bold text-[#000000] inline-flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#111111]" /> À FAIRE (Recommandé)
          </h2>
          <ul className="space-y-2.5 text-sm text-[#334155]">
            {dos.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6]">
                <Lightbulb className="w-4 h-4 text-[#111111] mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-card p-6 space-y-3">
          <h2 className="font-serif text-lg font-bold text-[#000000] inline-flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" /> À ÉVITER
          </h2>
          <ul className="space-y-2.5 text-sm text-[#334155]">
            {donts.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50/70 border border-red-200/80">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
