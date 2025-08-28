



import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
// FIX: Import `translations` to dynamically create a type for badge translation keys.
import { availableLanguages, Language, translations } from '../lib/translations';
import { UserProfile } from '../types';
import CloseIcon from './icons/CloseIcon';
import TrashIcon from './icons/TrashIcon';
import ScoreIcon from './icons/ScoreIcon';
import SupportIcon from './icons/SupportIcon';
import SparkleIcon from './icons/SparkleIcon';
import BookmarkIcon from './icons/BookmarkIcon';
import LogoutIcon from './icons/LogoutIcon';
import IdCardIcon from './icons/IdCardIcon';
import CopyIcon from './icons/CopyIcon';
import BadgeIcon from './icons/BadgeIcon';
import ConvertIcon from './icons/ConvertIcon';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onClearHistory: () => void;
  onContactSupport: () => void;
  onSaveChat: () => void;
  onConvertZipToApk: () => void;
  isChatSaved: boolean;
  score: number;
  userProfile: UserProfile | null;
  onLogout: () => void;
}

// FIX: Create a specific type for badge translation keys by extracting keys starting with "badge_" from all translation keys.
type TranslationKey = keyof typeof translations['en'];
type BadgeTranslationKey = Extract<TranslationKey, `badge_${string}`>;

const BadgeDisplay: React.FC<{ badgeId: string }> = ({ badgeId }) => {
    const { t } = useLanguage();
    // FIX: Construct the translation key and assert its type to the specific BadgeTranslationKey type.
    const badgeKey = `badge_${badgeId}` as BadgeTranslationKey;
    const badgeName = t(badgeKey);

    return (
        <div className="flex items-center space-x-3 bg-white dark:bg-gray-700 p-2 rounded-lg border border-gray-300 dark:border-gray-600">
            <BadgeIcon className="w-6 h-6 text-yellow-500" />
            <span className="text-sm font-medium text-gray-800 dark:text-white">{badgeName}</span>
        </div>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onClearHistory, onContactSupport, onSaveChat, onConvertZipToApk, isChatSaved, score, userProfile, onLogout }) => {
  const { language, setLanguage, t, dir, theme, setTheme } = useLanguage();
  const [copyStatus, setCopyStatus] = useState(t('copy'));

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as Language);
  };

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTheme(e.target.value as 'light' | 'dark' | 'green');
  };
  
  const handleClearHistory = () => {
    onClearHistory();
    onClose();
  };
  
  const handleContactSupport = () => {
    onContactSupport();
    onClose();
  };
  
  const handleConvertZipToApk = () => {
    onConvertZipToApk();
    onClose();
  };

  const handleLogout = () => {
    onLogout();
    onClose();
  }

  const handleCopyId = () => {
    if (userProfile?.id) {
        navigator.clipboard.writeText(userProfile.id).then(() => {
            setCopyStatus(t('copied'));
            setTimeout(() => setCopyStatus(t('copy')), 2000);
        });
    }
  };

  const slideInClass = dir === 'rtl' ? 'translate-x-full' : '-translate-x-full';
  const slideOutClass = 'translate-x-0';

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <aside
        className={`fixed top-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} z-40 h-screen w-80 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? slideOutClass : slideInClass}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sidebar-title"
      >
        <div className="p-4 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h2 id="sidebar-title" className="text-xl font-semibold text-indigo-600 dark:text-indigo-400">{t('settings')}</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors btn-press"
              aria-label={t('closeSettings')}
            >
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-6">
            
            {userProfile && (
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  {t('profile')}
                </label>
                <div className="space-y-4 p-3 rounded-lg bg-gray-100 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                          <IdCardIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                          <span className="text-sm font-semibold">{t('userId')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm text-indigo-600 dark:text-indigo-400">{userProfile.id}</span>
                          <button onClick={handleCopyId} title={t('copy')} className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400 transition-colors btn-press">
                            <CopyIcon className="w-4 h-4" />
                          </button>
                      </div>
                  </div>
                   <div>
                      <h4 className="text-sm font-semibold mb-2 text-gray-600 dark:text-gray-300">{t('badges')}</h4>
                      <div className="space-y-2">
                          {userProfile.badges.length > 0 ? (
                              userProfile.badges.map(badgeId => <BadgeDisplay key={badgeId} badgeId={badgeId} />)
                          ) : (
                              <p className="text-xs text-center text-gray-500 dark:text-gray-400 py-2">{t('noBadges')}</p>
                          )}
                      </div>
                  </div>
                </div>
              </div>
            )}


            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('score')}
              </label>
              <div className="flex items-center space-x-3 p-2 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600">
                <ScoreIcon className="w-5 h-5 text-yellow-500" />
                <span className="flex-1 text-center font-bold text-lg text-gray-800 dark:text-white">{score}</span>
              </div>
            </div>

            <div>
              <label htmlFor="language-select" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('language')}
              </label>
              <select
                id="language-select"
                value={language}
                onChange={handleLanguageChange}
                className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {availableLanguages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="theme-select" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('theme')}
              </label>
              <select
                id="theme-select"
                value={theme}
                onChange={handleThemeChange}
                className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                  <option value="light">{t('lightTheme')}</option>
                  <option value="dark">{t('darkTheme')}</option>
                  <option value="green">{t('greenTheme')}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('tools')}
              </label>
              <div className="space-y-2">
                 <button
                    onClick={handleConvertZipToApk}
                    className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 btn-press"
                    aria-label={t('convertZipToApkTitle')}
                >
                    <ConvertIcon className="w-5 h-5" />
                    <span>{t('convertZipToApkTitle')}</span>
                </button>
                <button
                    onClick={handleContactSupport}
                    className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 btn-press"
                    aria-label={t('contactSupport')}
                >
                    <SupportIcon className="w-5 h-5" />
                    <span>{t('contactSupport')}</span>
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('currentUpdate')}
              </label>
              <div className="space-y-2">
                <div
                    className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm border border-gray-300 dark:border-gray-600"
                >
                    <SparkleIcon className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                    <span className="text-gray-800 dark:text-white">{t('update1_0')}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('chatHistory')}
              </label>
              <div className="space-y-2">
                <button
                  onClick={onSaveChat}
                  disabled={isChatSaved}
                  className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-indigo-500/50 text-indigo-600 dark:text-indigo-400 enabled:hover:bg-indigo-500 enabled:hover:text-white dark:border-indigo-500/80 dark:enabled:hover:bg-indigo-600 disabled:opacity-60 disabled:cursor-not-allowed btn-press"
                  aria-label={t('saveChat')}
                >
                  <BookmarkIcon className="w-5 h-5" isSaved={isChatSaved} />
                  <span>{isChatSaved ? t('chatSaved') : t('saveChat')}</span>
                </button>
                <button
                    onClick={handleClearHistory}
                    className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white dark:border-red-500/80 dark:hover:bg-red-600 btn-press"
                    aria-label={t('clearHistory')}
                >
                    <TrashIcon className="w-5 h-5" />
                    <span>{t('clearHistory')}</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
             <button
                onClick={handleLogout}
                className="w-full p-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 btn-press"
                aria-label={t('logout')}
            >
                <LogoutIcon className="w-5 h-5" />
                <span>{t('logout')}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;