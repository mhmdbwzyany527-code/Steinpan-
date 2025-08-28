import React from 'react';

const ChatIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.76 9.76 0 01-2.53-.388A.75.75 0 019 19.589l-1.657-.83a.75.75 0 00-.853.119L4.5 21m0 0l-1.5-1.5m1.5 1.5l1.5-1.5m-1.5 1.5V14.25m13.5-9.75a8.25 8.25 0 00-16.5 0c0 1.82.727 3.53 1.942 4.75"
    />
  </svg>
);

export default ChatIcon;
