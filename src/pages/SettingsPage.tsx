import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { ThemeMode, Language, UserNotificationSettings, UserPrivacySettings } from '../types';
import {
  Settings,
  Sun,
  Moon,
  Laptop,
  Globe,
  Bell,
  Shield,
  Download,
  LogOut,
  Trash2,
  Check,
  AlertTriangle,
  Info,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, setTheme, setLanguage, logout, deleteAccount, updateProfileDetails } = useAuth();
  const navigate = useNavigate();
  const isHi = i18n.language.startsWith('hi');

  // Confirmation Modals State
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [deleteAccountConfirmationText, setDeleteAccountConfirmationText] = useState('');
  const [saveAlert, setSaveAlert] = useState<string | null>(null);

  const activeTheme = user?.theme || (localStorage.getItem('planova_theme') as ThemeMode) || 'light';
  const activeLanguage = (user?.language || i18n.language.substring(0, 2)) as Language;

  const handleThemeChange = async (theme: ThemeMode) => {
    await setTheme(theme);
    setSaveAlert(isHi ? `थीम बदलकर "${theme}" कर दी गई!` : `Appearance theme updated to ${theme}!`);
    setTimeout(() => setSaveAlert(null), 3000);
  };

  const handleLanguageChange = async (lang: Language) => {
    await setLanguage(lang);
    setSaveAlert(lang === 'hi' ? 'भाषा बदलकर हिंदी कर दी गई!' : 'Language updated to English!');
    setTimeout(() => setSaveAlert(null), 3000);
  };

  const handleToggleNotification = async (key: keyof UserNotificationSettings) => {
    if (!user || !user.notifications) return;
    const updated = {
      ...user.notifications,
      [key]: !user.notifications[key],
    };
    await updateProfileDetails({ notifications: updated });
  };

  const handleTogglePrivacy = async (key: keyof UserPrivacySettings) => {
    if (!user || !user.privacy) return;
    const updated = {
      ...user.privacy,
      [key]: !user.privacy[key],
    };
    await updateProfileDetails({ privacy: updated });
  };

  const handleConfirmLogout = async () => {
    setLogoutModalOpen(false);
    await logout();
    navigate('/');
  };

  const handleExportAllData = () => {
    const exportPayload = {
      profile: user,
      events: JSON.parse(localStorage.getItem('planova_store_events') || '[]'),
      expenses: JSON.parse(localStorage.getItem('planova_store_expenses') || '[]'),
      guests: JSON.parse(localStorage.getItem('planova_store_guests') || '[]'),
      tasks: JSON.parse(localStorage.getItem('planova_store_tasks') || '[]'),
      vendors: JSON.parse(localStorage.getItem('planova_store_vendors') || '[]'),
      exportedAt: new Date().toISOString(),
      platform: 'PLANOVA Zero-Cost Architecture',
    };
    const dataBlob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planova_account_backup_${user?.uid || 'user'}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteAccount = async () => {
    if (deleteAccountConfirmationText !== 'DELETE') return;
    setDeleteAccountModalOpen(false);
    await deleteAccount();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-planova-cream-300 dark:border-planova-dark-border pb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-planova-rose/15 text-planova-rose">
              <Settings className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'सेटिंग्स एवं प्राथमिकताएं' : 'Settings & Preferences'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted">
            {isHi
              ? 'थीम, भाषा, सूचनाएं और सुरक्षा प्राथमिकताएं प्रबंधित करें।'
              : 'Configure appearance, bilingual language toggles, notifications, and security.'}
          </p>
        </div>

        {saveAlert && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{saveAlert}</span>
          </div>
        )}

        {/* SECTION 1: APPEARANCE (ONLY INSIDE SETTINGS AS MANDATED) */}
        <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2 mb-1">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>{isHi ? 'प्रकटन व थीम (Appearance)' : 'Appearance & Theme'}</span>
            </h3>
            <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
              Choose your visual comfort. System mode automatically matches your device preference.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleThemeChange('light')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                activeTheme === 'light'
                  ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/30 shadow-sm'
                  : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500 mx-auto mb-2" />
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                {isHi ? 'लाइट (डिफ़ॉल्ट)' : 'Light (Default)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleThemeChange('dark')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                activeTheme === 'dark'
                  ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/30 shadow-sm'
                  : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
              }`}
            >
              <Moon className="w-5 h-5 text-planova-rose mx-auto mb-2" />
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                {isHi ? 'डार्क मोड' : 'Dark Mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleThemeChange('system')}
              className={`p-4 rounded-2xl border text-center transition-all ${
                activeTheme === 'system'
                  ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/30 shadow-sm'
                  : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
              }`}
            >
              <Laptop className="w-5 h-5 text-planova-olive mx-auto mb-2" />
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                {isHi ? 'सिस्टम (System)' : 'System Mode'}
              </span>
            </button>
          </div>
        </Card>

        {/* SECTION 2: LANGUAGE SYSTEM */}
        <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-planova-rose" />
              <span>{isHi ? 'भाषा प्राथमिकता (Language)' : 'Language Preferences'}</span>
            </h3>
            <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
              Select your native language. Every button, form, checklist, and NOVA assistant response adapts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                activeLanguage === 'en'
                  ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/30 shadow-sm'
                  : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
              }`}
            >
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                English (Default)
              </span>
              <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted block mt-0.5">
                Standard English terminology
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange('hi')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                activeLanguage === 'hi'
                  ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/30 shadow-sm'
                  : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
              }`}
            >
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                हिंदी (Hindi)
              </span>
              <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted block mt-0.5">
                सम्पूर्ण इंटरफ़ेस हिंदी में
              </span>
            </button>
          </div>
        </Card>

        {/* SECTION 3: NOTIFICATION PREFERENCES */}
        <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
            <Bell className="w-4 h-4 text-planova-rose" />
            <span>Notification Settings</span>
          </h3>

          <div className="space-y-3 divide-y divide-planova-cream-200 dark:divide-planova-dark-border text-xs">
            <label className="pt-2 flex items-center justify-between cursor-pointer">
              <div>
                <strong className="block text-planova-brown dark:text-planova-dark-text">
                  Email Notifications
                </strong>
                <span className="text-planova-brown/60 dark:text-planova-dark-muted">
                  Receive event updates and guest RSVP notices by email
                </span>
              </div>
              <input
                type="checkbox"
                checked={user?.notifications?.email ?? true}
                onChange={() => handleToggleNotification('email')}
                className="w-4 h-4 rounded text-planova-rose"
              />
            </label>

            <label className="pt-3 flex items-center justify-between cursor-pointer">
              <div>
                <strong className="block text-planova-brown dark:text-planova-dark-text">
                  Event Countdown & Deadline Reminders
                </strong>
                <span className="text-planova-brown/60 dark:text-planova-dark-muted">
                  Alerts for approaching milestone task deadlines
                </span>
              </div>
              <input
                type="checkbox"
                checked={user?.notifications?.eventReminders ?? true}
                onChange={() => handleToggleNotification('eventReminders')}
                className="w-4 h-4 rounded text-planova-rose"
              />
            </label>

            <label className="pt-3 flex items-center justify-between cursor-pointer">
              <div>
                <strong className="block text-planova-brown dark:text-planova-dark-text">
                  Budget Overspend Alerts
                </strong>
                <span className="text-planova-brown/60 dark:text-planova-dark-muted">
                  Warn me when expenses exceed category allocation thresholds
                </span>
              </div>
              <input
                type="checkbox"
                checked={user?.notifications?.budgetAlerts ?? true}
                onChange={() => handleToggleNotification('budgetAlerts')}
                className="w-4 h-4 rounded text-planova-rose"
              />
            </label>
          </div>
        </Card>

        {/* SECTION 4: SESSION & ACCOUNT DANGER ZONE */}
        <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-4 border-rose-200">
          <h3 className="text-sm font-bold uppercase tracking-wider text-rose-700 flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-600" />
            <span>Session & Account Danger Zone</span>
          </h3>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                Export All Account Data (JSON)
              </strong>
              <span className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                Download a complete, offline backup copy of your events, expenses, guests, and tasks.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportAllData}
              leftIcon={<Download className="w-4 h-4 text-planova-brown" />}
              className="text-xs"
            >
              Export JSON
            </Button>
          </div>

          <div className="pt-4 border-t border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                Sign Out of PLANOVA
              </strong>
              <span className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                End your active session securely.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLogoutModalOpen(true)}
              leftIcon={<LogOut className="w-4 h-4" />}
              className="text-xs"
            >
              Logout
            </Button>
          </div>

          <div className="pt-4 border-t border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <strong className="text-xs font-bold text-rose-700 block">
                Permanently Delete Account
              </strong>
              <span className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                Erases your profile, all planned celebrations, budgets, guests, and custom 3D setups.
              </span>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setDeleteAccountModalOpen(true)}
              leftIcon={<Trash2 className="w-4 h-4" />}
              className="text-xs bg-rose-600 hover:bg-rose-700 shadow-sm"
            >
              Delete Account
            </Button>
          </div>
        </Card>
      </div>

      {/* CONFIRMATION MODAL: LOGOUT */}
      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title={isHi ? 'लॉगआउट की पुष्टि' : 'Confirm Sign Out'}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-planova-brown/80">
            {isHi
              ? 'क्या आप वाकई अपने PLANOVA खाते से लॉगआउट करना चाहते हैं?'
              : 'Are you sure you want to sign out of your PLANOVA session?'}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setLogoutModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" onClick={handleConfirmLogout}>
              {isHi ? 'लॉगआउट करें' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* CONFIRMATION MODAL: DELETE ACCOUNT */}
      <Modal
        isOpen={deleteAccountModalOpen}
        onClose={() => setDeleteAccountModalOpen(false)}
        title={isHi ? 'खाता स्थायी रूप से हटाने की पुष्टि' : 'Confirm Permanent Account Deletion'}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">This action is irreversible.</strong>
              All your events, 3D theme configurations, guest lists, expense spreadsheets, and custom invitations will be permanently wiped.
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-planova-brown mb-1">
              Type <span className="font-mono text-rose-600">DELETE</span> to confirm:
            </label>
            <input
              type="text"
              value={deleteAccountConfirmationText}
              onChange={(e) => setDeleteAccountConfirmationText(e.target.value)}
              placeholder="DELETE"
              className="w-full px-3.5 py-2 rounded-xl border border-rose-300 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setDeleteAccountModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="primary"
              disabled={deleteAccountConfirmationText !== 'DELETE'}
              onClick={handleConfirmDeleteAccount}
              className="bg-rose-600 hover:bg-rose-700"
            >
              Permanently Delete Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
