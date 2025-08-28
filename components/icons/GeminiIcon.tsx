
import React from 'react';

const GeminiIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 12 2.5zm5.32 6.82-5.5 3.18-3.18 5.5a.75.75 0 0 1-1.3-.75l3.18-5.5 5.5-3.18a.75.75 0 0 1 .75 1.3z" />
    <path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 12 2.5zM8.03 9.47l1.35 2.34L7.04 14.15a.75.75 0 0 1-1.3-.75z" opacity=".5" />
  </svg>
);

export default GeminiIcon;