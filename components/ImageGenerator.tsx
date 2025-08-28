import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { generateImage } from '../services/geminiService';
import { UserProfile } from '../types';
import DownloadIcon from './icons/DownloadIcon';
import ImageIcon from './icons/ImageIcon';

interface GeneratedImage {
  id: string;
  prompt: string;
  base64: string;
}

interface ImageGeneratorProps {
  userProfile: UserProfile;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ userProfile }) => {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storageKey = `steinpan-generated-images-${userProfile.id}`;

  useEffect(() => {
    try {
      const savedImages = localStorage.getItem(storageKey);
      if (savedImages) {
        setImages(JSON.parse(savedImages));
      }
    } catch (e) {
      console.error("Failed to load images from localStorage", e);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(images));
    } catch (e) {
      console.error("Failed to save images to localStorage", e);
    }
  }, [images, storageKey]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    try {
      const base64Image = await generateImage(prompt);
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        prompt: prompt,
        base64: base64Image,
      };
      setImages(prevImages => [newImage, ...prevImages]);
      setPrompt('');
    } catch (err) {
      setError(t('imageGenerationError'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = (base64: string, prompt: string) => {
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${base64}`;
    const safePrompt = prompt.substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `steinpan_${safePrompt || 'image'}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleGenerate();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-4">
      <div className="w-full sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-10 py-4">
          <div className="relative">
             <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('imagePromptPlaceholder')}
                disabled={isLoading}
                className="w-full pl-4 pr-24 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
             />
             <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed btn-press"
             >
                {isLoading ? t('generating') : t('generate')}
             </button>
          </div>
          {error && (
            <p className="text-red-500 dark:text-red-400 text-sm mt-2 text-center" role="alert">
                {error}
            </p>
          )}
      </div>

      <div className="flex-1 overflow-y-auto mt-4">
        {isLoading && images.length === 0 && (
             <div className="flex justify-center items-center h-full">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
             </div>
        )}
      
        {images.length === 0 && !isLoading ? (
            <div className="text-center text-gray-500 dark:text-gray-400 mt-20">
                <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                <p>{t('noImagesGenerated')}</p>
            </div>
        ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.map((image) => (
                    <div key={image.id} className="rounded-lg overflow-hidden shadow-lg animate-fadeInUp bg-white dark:bg-gray-800 flex flex-col">
                        <div className="aspect-square w-full bg-gray-100 dark:bg-gray-700">
                             <img
                                src={`data:image/jpeg;base64,${image.base64}`}
                                alt={image.prompt}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="p-4 flex flex-col flex-grow">
                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 flex-grow line-clamp-3">{image.prompt}</p>
                            <button
                                onClick={() => handleDownload(image.base64, image.prompt)}
                                className="w-full mt-auto inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-colors btn-press"
                                aria-label={`${t('download')} ${image.prompt}`}
                            >
                                <DownloadIcon className="w-5 h-5 mr-2"/>
                                <span>{t('download')}</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;