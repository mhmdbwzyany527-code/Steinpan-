

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MessageRole, UserProfile } from './types';
import ChatMessageComponent from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import { startChat, streamMessage } from './services/geminiService';
import { useLanguage } from './contexts/LanguageContext';
import ContactSupportModal from './components/ContactSupportModal';
import LoginScreen from './components/LoginScreen';
import { playSendSound, playReceiveSound } from './services/audioService';
import ImageGenerator from './components/ImageGenerator';
import AppGenerator from './components/AppGenerator';
import ZipToApkModal from './components/ZipToApkModal';

const CHAT_DURATION_LIMIT = 15 * 60; // 15 minutes in seconds
const CHAT_EXPIRATION_DAYS = 3;

interface StoredChat {
  messages: ChatMessage[];
  lastUpdated: number;
  isSaved: boolean;
}

type Mode = 'chat' | 'image' | 'app';

const App: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatSaved, setIsChatSaved] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMessageOnError, setLastMessageOnError] = useState<string | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);
  const [isZipToApkModalOpen, setZipToApkModalOpen] = useState(false);
  const [score, setScore] = useState<number>(0);
  const [timer, setTimer] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [mode, setMode] = useState<Mode>('chat');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();

  const isTimeUp = isTimerActive && timer >= CHAT_DURATION_LIMIT;

  // Attempt to load profile on component mount to maintain session
  useEffect(() => {
    try {
        const storedProfile = localStorage.getItem('steinpan-user-profile');
        if (storedProfile) {
            setUserProfile(JSON.parse(storedProfile));
        }
    } catch (error) {
        console.error("Failed to load user profile:", error);
        localStorage.removeItem('steinpan-user-profile');
    }
  }, []);


  // Load chat history on initial mount
  useEffect(() => {
    if (!userProfile) return;
    try {
      startChat(); // Start chat session when authenticated
      const savedData = localStorage.getItem(`steinpan-chat-history-${userProfile.id}`);
      if (savedData) {
        const parsedData: StoredChat = JSON.parse(savedData);
        const expirationTime = Date.now() - CHAT_EXPIRATION_DAYS * 24 * 60 * 60 * 1000;

        if (!parsedData.isSaved && parsedData.lastUpdated < expirationTime) {
          localStorage.removeItem(`steinpan-chat-history-${userProfile.id}`);
          setMessages([]);
        } else if (Array.isArray(parsedData.messages) && parsedData.messages.length > 0) {
          setMessages(parsedData.messages);
          setIsChatSaved(parsedData.isSaved || false);
        }
      }
    } catch (error) {
      console.error("Failed to initialize or load chat history:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError(t('aiUnavailableError'));
      }
      localStorage.removeItem(`steinpan-chat-history-${userProfile.id}`);
    }
  }, [userProfile, t]);

  useEffect(() => {
    if (!userProfile) return;
    try {
      const savedScore = localStorage.getItem('steinpan-score');
      const currentScore = savedScore ? parseInt(savedScore, 10) : 0;
      if (!savedScore) {
        localStorage.setItem('steinpan-score', '0');
      }
      setScore(currentScore);
    } catch (error) {
      console.error("Failed to load score:", error);
      setScore(0);
    }
  }, [userProfile]);

  // Effect to set initial message when there's no conversation history
  useEffect(() => {
    if (!userProfile || mode !== 'chat') return;
    const timerId = setTimeout(() => {
      if (messages.length === 0) {
        setMessages([{ role: MessageRole.MODEL, content: t('initialMessage') }]);
      }
    }, 0);
    return () => clearTimeout(timerId);
  }, [messages.length, t, language, userProfile, mode]);

  // Effect to save chat history to localStorage
  useEffect(() => {
    if (!userProfile || mode !== 'chat') return;
    if (messages.length > 1 || (messages.length === 1 && messages[0].role !== MessageRole.MODEL)) {
      const chatData: StoredChat = {
        messages,
        lastUpdated: Date.now(),
        isSaved: isChatSaved,
      };
      localStorage.setItem(`steinpan-chat-history-${userProfile.id}`, JSON.stringify(chatData));
    }
  }, [messages, isChatSaved, userProfile, mode]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, mode]);

  useEffect(() => {
    let interval: number | undefined;
    if (isTimerActive) {
      interval = window.setInterval(() => {
        setTimer(prevTimer => {
          if (prevTimer >= CHAT_DURATION_LIMIT) {
            window.clearInterval(interval);
            return CHAT_DURATION_LIMIT;
          }
          return prevTimer + 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) {
        window.clearInterval(interval);
      }
    };
  }, [isTimerActive]);

  const awardBadge = (badgeId: string) => {
    setUserProfile(currentProfile => {
        if (!currentProfile || currentProfile.badges.includes(badgeId)) {
            return currentProfile;
        }
        console.log(`Awarding badge: ${badgeId}`);
        const updatedProfile = { ...currentProfile, badges: [...currentProfile.badges, badgeId] };
        localStorage.setItem('steinpan-user-profile', JSON.stringify(updatedProfile));
        return updatedProfile;
    });
  };

  const handleSendMessage = async (userMessage: string) => {
    if (isTimeUp) return;

    // Award "First Message" badge
    if (messages.filter(msg => msg.role === MessageRole.USER).length === 0) {
        awardBadge('first_chat');
    }
    
    // Award "Chat Enthusiast" badge on the 10th user message
    if (messages.filter(msg => msg.role === MessageRole.USER).length === 9) {
        awardBadge('chat_enthusiast');
    }

    if (!isTimerActive && messages.length > 0) {
      setIsTimerActive(true);
    }
    setError(null);
    setLastMessageOnError(null);
    setIsLoading(true);
    playSendSound();

    setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.role === MessageRole.USER && lastMessage?.content === userMessage) {
            return [...prev, { role: MessageRole.MODEL, content: '' }];
        }
        const newUserMessage: ChatMessage = { role: MessageRole.USER, content: userMessage };
        return [...prev, newUserMessage, { role: MessageRole.MODEL, content: '' }];
    });


    try {
      const stream = streamMessage(userMessage);
      let fullResponse = '';
      let isFirstChunk = true;
      for await (const chunk of stream) {
        if (isFirstChunk) {
            playReceiveSound();
            isFirstChunk = false;
        }
        fullResponse += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          if (newMessages.length > 0) {
            newMessages[newMessages.length - 1].content = fullResponse;
          }
          return newMessages;
        });
      }
    } catch (err: unknown) {
      let errorMessage: string;
      let errorText = '';

      if (err instanceof Error) {
        errorText = err.message;
      } else {
        errorText = String(err);
      }

      console.error("Gemini API Error:", errorText);

      const upperErrorText = errorText.toUpperCase();

      if (upperErrorText.includes('API_KEY')) {
        errorMessage = t('apiKeyError');
      } else if (upperErrorText.includes('SAFETY')) {
        errorMessage = t('safetyError');
      } else if (upperErrorText.includes('400') || upperErrorText.includes('INVALID_ARGUMENT')) {
        errorMessage = t('invalidRequestError');
      } else if (upperErrorText.includes('429') || upperErrorText.includes('RESOURCE_EXHAUSTED')) {
        errorMessage = t('rateLimitError');
      } else {
        errorMessage = t('aiUnavailableError'); // Default fallback
      }
      
      setError(errorMessage);
      setLastMessageOnError(userMessage);
      setMessages(prev => {
          const lastMessage = prev[prev.length - 1];
          // Gracefully remove the AI's empty typing indicator message placeholder on error
          if (lastMessage?.role === MessageRole.MODEL && lastMessage.content.trim() === '') {
              return prev.slice(0, -1);
          }
          return prev;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    if (!userProfile) return;
    try {
      setIsLoading(false);
      setError(null);
      setLastMessageOnError(null);
      setIsTimerActive(false);
      setTimer(0);
      setIsChatSaved(false);
      startChat();
      localStorage.removeItem(`steinpan-chat-history-${userProfile.id}`);
      setMessages([{ role: MessageRole.MODEL, content: t('initialMessage') }]);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError(t('unknownError'));
      }
    }
  };

  const handleSaveChat = () => {
    setIsChatSaved(true);
    awardBadge('chat_saver');
  };

  const handleRetry = () => {
    if (lastMessageOnError) {
      handleSendMessage(lastMessageOnError);
    }
  };
  
  const handleLoginSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
  };
  
  const handleLogout = () => {
    // Note: We don't remove the user profile, just log them out.
    // The profile persists so they can log back in to the same account.
    setUserProfile(null);
    setMessages([]);
    setScore(0);
    setTimer(0);
    setIsTimerActive(false);
  };


  if (!userProfile) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        onClearHistory={handleNewChat}
        onContactSupport={() => setSupportModalOpen(true)}
        onSaveChat={handleSaveChat}
        isChatSaved={isChatSaved}
        score={score}
        userProfile={userProfile}
        onLogout={handleLogout}
        onConvertZipToApk={() => setZipToApkModalOpen(true)}
      />

      <ContactSupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setSupportModalOpen(false)}
      />

      <ZipToApkModal
        isOpen={isZipToApkModalOpen}
        onClose={() => setZipToApkModalOpen(false)}
      />
      
      <div className="flex flex-col h-full w-full">
        <Header 
          onToggleSidebar={() => setSidebarOpen(true)} 
          onNewChat={handleNewChat}
          timer={timer}
          isTimerActive={isTimerActive}
          mode={mode}
          onModeChange={setMode}
        />

        <main ref={chatContainerRef} className="flex-1 overflow-y-auto">
          {mode === 'chat' && (
            <div className="max-w-4xl mx-auto">
                {messages.map((msg, index) => (
                    <ChatMessageComponent key={index} message={msg} />
                ))}
            </div>
          )}
          {mode === 'image' && userProfile && <ImageGenerator userProfile={userProfile} />}
          {mode === 'app' && <AppGenerator />}
        </main>
        
        {mode === 'chat' && (
          <>
            {error && (
              <div className="p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 text-center flex items-center justify-center gap-4">
                <p>{error}</p>
                {lastMessageOnError && (
                  <button
                    onClick={handleRetry}
                    disabled={isLoading}
                    className="px-4 py-1.5 font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed btn-press"
                    aria-label={t('retry')}
                  >
                    {t('retry')}
                  </button>
                )}
              </div>
            )}

            {isTimeUp && (
              <div className="p-4 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 text-center">
                <p>{t('sessionEndedMessage')}</p>
              </div>
            )}

            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading || isTimeUp} />
          </>
        )}
      </div>
    </div>
  );
};

export default App;