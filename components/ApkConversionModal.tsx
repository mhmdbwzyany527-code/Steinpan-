import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import CloseIcon from './icons/CloseIcon';
import AndroidIcon from './icons/AndroidIcon';
import KeyIcon from './icons/KeyIcon';
import DownloadIcon from './icons/DownloadIcon';

interface ApkConversionModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName: string;
}

type Phase = 'initial' | 'converting' | 'complete';

const ApkConversionModal: React.FC<ApkConversionModalProps> = ({ isOpen, onClose, appName }) => {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<Phase>('initial');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPhase('initial');
      setProgress(0);
      setStatus('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleStartConversion = () => {
    setPhase('converting');
    const steps = [
      { progress: 25, status: t('compilingStatus') },
      { progress: 60, status: t('signingStatus') },
      { progress: 90, status: t('packagingStatus') },
      { progress: 100, status: t('conversionSuccess') },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
        if (currentStep < steps.length) {
            const { progress: targetProgress, status: newStatus } = steps[currentStep];
            setProgress(targetProgress);
            setStatus(newStatus);
            currentStep++;
        }
        if (currentStep === steps.length) {
            clearInterval(interval);
            setTimeout(() => setPhase('complete'), 500);
        }
    }, 1000);
  };

  const handleDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const safeAppName = appName.substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'steinpan_app';

  if (!isOpen) return null;

  const renderContent = () => {
    switch (phase) {
      case 'initial':
        return (
          <div className="text-center">
            <AndroidIcon className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <p className="text-gray-600 dark:text-gray-300">{t('conversionIntro')}</p>
            <button
              onClick={handleStartConversion}
              className="mt-6 w-full px-4 py-2.5 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors btn-press"
            >
              {t('startConversion')}
            </button>
          </div>
        );
      case 'converting':
        return (
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('converting')}</h3>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 my-4">
              <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 h-5">{status}</p>
          </div>
        );
      case 'complete':
        return (
          <div className="text-center">
            <h3 className="text-lg font-medium text-green-600 dark:text-green-400">{t('apkReady')}</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {safeAppName}.apk
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleDownload("Mock Keystore File", `${safeAppName}.keystore`, "application/octet-stream")}
                className="w-full p-3 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 btn-press"
              >
                <KeyIcon className="w-5 h-5" />
                <span>{t('downloadKeystore')}</span>
              </button>
              <button
                onClick={() => handleDownload("Mock APK File", `${safeAppName}.apk`, "application/vnd.android.package-archive")}
                className="w-full p-3 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors text-white bg-green-600 hover:bg-green-700 btn-press"
              >
                <DownloadIcon className="w-5 h-5" />
                <span>{t('downloadApk')}</span>
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 transition-opacity duration-300 animate-fadeInUp"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
    >
      <div
        className="relative m-4 w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <h2 id="apk-modal-title" className="text-xl font-semibold text-gray-900 dark:text-white">
            {t('convertAppToApkTitle')}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 -mt-2 -mr-2 btn-press"
            aria-label={t('close')}
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        {renderContent()}
        
      </div>
    </div>
  );
};

export default ApkConversionModal;
