

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { UserProfile } from '../types';
import { bannedUserIds } from '../lib/banlist';
import GoogleIcon from './icons/GoogleIcon';
import PhoneIcon from './icons/PhoneIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import GeminiIcon from './icons/GeminiIcon';

interface LoginScreenProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

type View = 'options' | 'phone' | 'otp' | 'loading';

const getOrCreateUserProfile = (): UserProfile => {
    try {
        const storedProfile = localStorage.getItem('steinpan-user-profile');
        if (storedProfile) {
            return JSON.parse(storedProfile);
        }
        // Generate a random 8-digit ID as a string
        const newId = Math.floor(10000000 + Math.random() * 90000000).toString();
        const newProfile: UserProfile = {
            id: newId,
            badges: [],
        };
        localStorage.setItem('steinpan-user-profile', JSON.stringify(newProfile));
        return newProfile;
    } catch (e) {
        console.error("Failed to get or create user profile", e);
        // Fallback profile in case of error (e.g., localStorage is disabled)
        return { id: '00000000', badges: [] };
    }
};


const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const { t } = useLanguage();
  const [view, setView] = useState<View>('options');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [error, setError] = useState<string | null>(null);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (view === 'otp' && otpInputs.current[0]) {
      otpInputs.current[0].focus();
    }
  }, [view]);

  const handleLoginAttempt = () => {
    setView('loading');
    setError(null);
    // Simulate network delay
    setTimeout(() => {
        const profile = getOrCreateUserProfile();
        if (bannedUserIds.includes(profile.id)) {
            setError(t('accountBannedError'));
            setView('options');
            return;
        }
        onLoginSuccess(profile);
    }, 1200);
  };
  
  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.trim().length > 5) { // Basic validation
      setError(null);
      setView('otp');
    }
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    if (element.nextSibling && element.value) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0 && otpInputs.current[index - 1]) {
        otpInputs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalOtp = otp.join('');
    if (finalOtp.length === 6) {
        handleLoginAttempt();
    }
  };
  
  const renderContent = () => {
    switch (view) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-48">
            <GeminiIcon className="w-16 h-16 text-indigo-500 dark:text-indigo-400 animate-pulse-glow" />
            <p className="mt-4 text-gray-600 dark:text-gray-300 tracking-wider">{t('verifying')}</p>
          </div>
        );
      case 'otp':
        return (
          <div className="animate-fadeInUp">
            <button onClick={() => setView('phone')} className="absolute top-4 left-4 p-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white btn-press" aria-label={t('back')}>
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold mb-2">{t('enterVerificationCode')}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('codeSentTo')} {phoneNumber}</p>
            <form onSubmit={handleOtpSubmit}>
              <div className="flex justify-center gap-2 mb-6" dir="ltr">
                {otp.map((data, index) => (
                  <input
                    key={index}
                    type="text"
                    name="otp"
                    maxLength={1}
                    value={data}
                    onChange={e => handleOtpChange(e.target, index)}
                    onKeyDown={e => handleOtpKeyDown(e, index)}
                    ref={el => { otpInputs.current[index] = el; }}
                    className="w-12 h-14 text-center text-2xl font-bold bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-transform transform hover:scale-105 disabled:opacity-50 btn-press"
                disabled={otp.join('').length < 6}
              >
                {t('verify')}
              </button>
            </form>
          </div>
        );
      case 'phone':
        return (
          <div className="animate-fadeInUp">
            <button onClick={() => setView('options')} className="absolute top-4 left-4 p-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white btn-press" aria-label={t('back')}>
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold mb-6">{t('enterPhoneNumber')}</h2>
            <form onSubmit={handlePhoneSubmit}>
              <input
                type="tel"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="e.g., +1 555-123-4567"
                className="w-full px-4 py-3 mb-6 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-transform transform hover:scale-105 btn-press"
              >
                {t('sendCode')}
              </button>
            </form>
          </div>
        );
      case 'options':
      default:
        return (
          <div className="animate-fadeInUp space-y-8">
            <div className="space-y-2">
                <GeminiIcon className="w-12 h-12 mx-auto text-indigo-500 dark:text-indigo-400" />
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                {t('welcomeToSteinpan')}
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                {t('signInToContinue')}
                </p>
            </div>
            {error && (
                <div className="p-3 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded-md text-sm" role="alert">
                    {error}
                </div>
            )}
            <div className="space-y-4">
              <button
                onClick={handleLoginAttempt}
                className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-transform transform hover:scale-105 btn-press"
              >
                <GoogleIcon className="w-5 h-5 mr-3" />
                {t('signInWithGoogle')}
              </button>
              <button
                onClick={() => { setView('phone'); setError(null); }}
                className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-medium text-indigo-700 bg-indigo-100 border border-transparent rounded-md shadow-sm hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:text-indigo-300 dark:bg-indigo-900/50 dark:hover:bg-indigo-900 dark:focus:ring-offset-gray-800 transition-transform transform hover:scale-105 btn-press"
              >
                <PhoneIcon className="w-5 h-5 mr-3" />
                {t('signInWithPhone')}
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300 p-4">
      <div className="relative w-full max-w-sm p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl text-center">
        {renderContent()}
      </div>
    </div>
  );
};

export default LoginScreen;