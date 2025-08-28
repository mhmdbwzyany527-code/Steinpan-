import React from 'react';
import { ChatMessage as ChatMessageType, MessageRole } from '../types';
import UserIcon from './icons/UserIcon';
import GeminiIcon from './icons/GeminiIcon';
import MarkdownRenderer from './MarkdownRenderer';
import TypingIndicator from './TypingIndicator';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatMessageProps {
  message: ChatMessageType;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { t, theme } = useLanguage();
  const isUser = message.role === MessageRole.USER;
  const isTyping = !isUser && message.content.trim() === '';

  const wrapperClasses = `flex w-full items-start gap-3 p-4 animate-fadeInUp ${isUser ? 'justify-end' : 'justify-start'}`;
  const messageContainerClasses = `flex flex-col max-w-xl ${isUser ? 'items-end' : 'items-start'}`;

  const bubbleClasses = `
    p-3 rounded-2xl transition-colors duration-300
    ${isUser ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'}
  `;

  // Conditionally apply prose-invert for dark mode to style markdown content
  const proseClasses = `prose prose-sm max-w-none ${theme === 'dark' ? 'prose-invert' : ''}`;

  return (
    <div className={wrapperClasses}>
      {!isUser && <GeminiIcon className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />}
      
      <div className={messageContainerClasses}>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
          {isUser ? t('you') : t('aiAssistant')}
        </p>
        <div className={bubbleClasses}>
          <div className={proseClasses}>
            {isTyping ? (
              <TypingIndicator />
            ) : isUser ? (
              <div className="whitespace-pre-wrap text-white">{message.content}</div>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}
          </div>
        </div>
      </div>

      {isUser && <UserIcon className="h-8 w-8 text-gray-500 dark:text-gray-400" />}
    </div>
  );
};

export default ChatMessage;