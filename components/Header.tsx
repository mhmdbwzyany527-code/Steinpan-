

import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import MenuIcon from './icons/MenuIcon';
import PlusIcon from './icons/PlusIcon';
import ChatIcon from './icons/ChatIcon';
import ImageIcon from './icons/ImageIcon';
import AppIcon from './icons/AppIcon';

interface HeaderProps {
  onToggleSidebar: () => void;
  onNewChat: () => void;
  timer: number;
  isTimerActive: boolean;
  mode: 'chat' | 'image' | 'app';
  onModeChange: (mode: 'chat' | 'image' | 'app') => void;
}

const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
};

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, onNewChat, timer, isTimerActive, mode, onModeChange }) => {
    const { t } = useLanguage();

    const modeButtonClasses = (isActive: boolean) => `
        flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors btn-press
        ${isActive
            ? 'bg-indigo-600 text-white shadow'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }
    `;

    return (
        <header className="sticky top-0 z-10 p-4 border-b border-gray-200 dark:border-gray-700 shadow-md bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex items-center justify-between transition-colors duration-300">
            <button 
                onClick={onToggleSidebar} 
                className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors btn-press"
                aria-label={t('settings')}
            >
                <MenuIcon className="w-6 h-6" />
            </button>
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 p-1 rounded-lg bg-gray-100 dark:bg-gray-800 shadow-inner">
                 <button onClick={() => onModeChange('chat')} className={modeButtonClasses(mode === 'chat')} aria-pressed={mode === 'chat'}>
                    <ChatIcon className="w-5 h-5" />
                    <span>{t('chat')}</span>
                </button>
                <button onClick={() => onModeChange('image')} className={modeButtonClasses(mode === 'image')} aria-pressed={mode === 'image'}>
                    <ImageIcon className="w-5 h-5" />
                    <span>{t('image')}</span>
                </button>
                <button onClick={() => onModeChange('app')} className={modeButtonClasses(mode === 'app')} aria-pressed={mode === 'app'}>
                    <AppIcon className="w-5 h-5" />
                    <span>{t('app')}</span>
                </button>
            </div>
            
            <div className="flex items-center gap-2">
                {mode === 'chat' && isTimerActive && (
                    <div className="text-sm font-mono bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-2 py-1 rounded-md shadow-inner">
                        {formatTime(timer)}
                    </div>
                )}
                <button 
                    onClick={onNewChat}
                    className={`p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors btn-press ${mode !== 'chat' ? 'opacity-0 pointer-events-none' : ''}`}
                    aria-label={t('newChat')}
                    disabled={mode !== 'chat'}
                >
                    <PlusIcon className="w-6 h-6" />
                </button>
            </div>
        </header>
    );
};

export default Header;
