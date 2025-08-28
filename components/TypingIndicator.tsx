import React from 'react';

const TypingIndicator: React.FC = () => (
  <div className="flex items-center space-x-1 p-2">
    <span className="typing-dot h-2 w-2 bg-gray-500 dark:bg-gray-400 rounded-full"></span>
    <span className="typing-dot h-2 w-2 bg-gray-500 dark:bg-gray-400 rounded-full"></span>
    <span className="typing-dot h-2 w-2 bg-gray-500 dark:bg-gray-400 rounded-full"></span>
  </div>
);

export default TypingIndicator;