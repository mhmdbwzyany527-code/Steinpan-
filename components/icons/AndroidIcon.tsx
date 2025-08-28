import React from 'react';

const AndroidIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 8h-1V6c0-1.1-.9-2-2-2h- центральная часть-2c-1.1 0-2 .9-2 2v2H8c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h1v2c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2h1c1.1 0 2-.9 2-2v-6c0-1.1-.9-2-2-2zm-5-2h-2V4h2v2zm-2 11v-2h2v2h-2zm4-3H9v-4h6v4z" />
    <path d="M9.5 13.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0" />
    <path d="M14.5 13.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0" />
  </svg>
);

export default AndroidIcon;
