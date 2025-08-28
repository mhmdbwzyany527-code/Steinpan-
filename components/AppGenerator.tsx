import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { generateApplication, AppCode } from '../services/geminiService';
import CopyIcon from './icons/CopyIcon';
import DownloadIcon from './icons/DownloadIcon';
import AppIcon from './icons/AppIcon';
import ApkConversionModal from './ApkConversionModal';
import AndroidIcon from './icons/AndroidIcon';
import ZipIcon from './icons/ZipIcon';

type Tab = 'html' | 'css' | 'javascript';

const AppGenerator: React.FC = () => {
    const { t } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [generatedCode, setGeneratedCode] = useState<AppCode | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('html');
    const [copyStatus, setCopyStatus] = useState<'copy' | 'copied'>('copy');
    const [isApkModalOpen, setIsApkModalOpen] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim() || isLoading) return;

        setIsLoading(true);
        setError(null);
        setGeneratedCode(null);
        try {
            const code = await generateApplication(prompt);
            setGeneratedCode(code);
            setActiveTab('html');
        } catch (err) {
            setError(t('codeGenerationError'));
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = (content: string, filename: string, mimeType: string) => {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    const handleCopy = (content: string) => {
        navigator.clipboard.writeText(content).then(() => {
            setCopyStatus('copied');
            setTimeout(() => setCopyStatus('copy'), 2000);
        });
    };
    
    const handleDownloadZip = () => {
        if (!generatedCode) return;
        const zipContent = `
// index.html
// --------------------------------------------------
${generatedCode.html}


// style.css
// --------------------------------------------------
${generatedCode.css}


// script.js
// --------------------------------------------------
${generatedCode.javascript}
        `;
        const safePrompt = prompt.substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        handleDownload(zipContent.trim(), `${safePrompt || 'project'}.zip`, 'application/zip');
    };

    const renderCodeViewer = () => {
        if (!generatedCode) return null;

        const content = generatedCode[activeTab];
        const filename = activeTab === 'html' ? 'index.html' : activeTab === 'css' ? 'style.css' : 'script.js';
        const mimeType = activeTab === 'html' ? 'text/html' : activeTab === 'css' ? 'text/css' : 'application/javascript';

        return (
            <div className="mt-4 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 p-2">
                    <div className="flex space-x-1">
                        {(['html', 'css', 'javascript'] as Tab[]).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                            >
                                {t(tab)}
                            </button>
                        ))}
                    </div>
                    <div className="flex space-x-2">
                         <button onClick={() => handleCopy(content)} className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors btn-press" aria-label={t(copyStatus)}>
                            <CopyIcon className="w-5 h-5"/>
                        </button>
                        <button onClick={() => handleDownload(content, filename, mimeType)} className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors btn-press" aria-label={t('download')}>
                            <DownloadIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <pre className="p-4 bg-white dark:bg-gray-900 text-sm overflow-auto max-h-96 text-gray-800 dark:text-gray-200">
                    <code className="font-mono">{content}</code>
                </pre>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full max-w-5xl mx-auto p-4">
            <div className="w-full">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t('appPromptPlaceholder')}
                    disabled={isLoading}
                    rows={3}
                    className="w-full p-4 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-y transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                    className="mt-2 w-full px-4 py-2.5 text-base font-semibold text-white bg-indigo-600 rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed btn-press"
                >
                    {isLoading ? t('generating') : t('generate')}
                </button>
                 {error && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-2 text-center" role="alert">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex-1 mt-4 overflow-hidden">
                {isLoading && (
                     <div className="flex justify-center items-center h-full">
                        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
                     </div>
                )}
                
                {generatedCode ? (
                    <div className="animate-fadeInUp">
                        {renderCodeViewer()}
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button 
                                onClick={handleDownloadZip}
                                className="w-full p-3 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 btn-press"
                            >
                                <ZipIcon className="w-5 h-5"/>
                                <span>{t('downloadProjectZip')}</span>
                            </button>
                            <button
                                onClick={() => setIsApkModalOpen(true)}
                                className="w-full p-3 rounded-lg flex items-center justify-center space-x-2 text-sm transition-colors text-white bg-green-600 hover:bg-green-700 btn-press"
                            >
                                <AndroidIcon className="w-5 h-5" />
                                <span>{t('convertToApk')}</span>
                            </button>
                        </div>
                         <ApkConversionModal 
                            isOpen={isApkModalOpen}
                            onClose={() => setIsApkModalOpen(false)}
                            appName={prompt}
                        />
                    </div>
                ) : !isLoading && (
                    <div className="text-center text-gray-500 dark:text-gray-400 mt-20">
                        <AppIcon className="w-16 h-16 mx-auto mb-4" />
                        <p>{t('noAppGenerated')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AppGenerator;
