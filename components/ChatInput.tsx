
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { isMessageBlocked } from '../services/moderationService';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [moderationError, setModerationError] = useState<string | null>(null);
  const { t } = useLanguage();

  const sendMessageLogic = () => {
    const trimmedInput = input.trim();

    if (isMessageBlocked(trimmedInput)) {
      setModerationError(t('blockedMessageError'));
      return;
    }

    if (trimmedInput && !isLoading) {
      onSendMessage(trimmedInput);
      setInput('');
      if (moderationError) {
        setModerationError(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageLogic();
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessageLogic();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (moderationError) {
        setModerationError(null);
    }
  };


  return (
    <form
      onSubmit={handleSubmit}
      className="sticky bottom-0 left-0 right-0 p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto">
        <div className="relative">
          <textarea
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={isLoading ? t('aiAssistant') + "..." : t('chatPlaceholder')}
            disabled={isLoading}
            rows={1}
            className="w-full pl-4 pr-12 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-indigo-500 hover:text-white disabled:hover:bg-transparent disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed transition-all duration-200 btn-press"
            aria-label={t('sendMessage')}
          >
            <SendIcon className="w-6 h-6" />
          </button>
        </div>
        {moderationError && (
            <p className="text-red-500 dark:text-red-400 text-sm mt-2 text-center" role="alert">
                {moderationError}
            </p>
        )}
      </div>
    </form>
  );
};

export default ChatInput;