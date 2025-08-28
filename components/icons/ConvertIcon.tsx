
import React from 'react';

const ConvertIcon: React.FC<{ className?: string }> = ({ className }) => (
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
      d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75v-2.25m0 2.25l-2.25-1.313M12 21.75l2.25-1.313M12 21.75v-2.25m9-9l-2.25-1.313M18.75 4.5l2.25 1.313M18.75 4.5v2.25m-13.5 0L3 7.5m0 0l2.25 1.313M5.25 7.5V4.5m13.5 0l-2.25 1.313M18.75 4.5L16.5 3.187m0 0l-2.25 1.313m2.25-1.313l2.25 1.313M3 7.5l2.25-1.313m0 0l2.25 1.313M5.25 4.5l2.25 1.313M5.25 4.5L3 3.187m2.25 1.313L7.5 3.187m0 0L9.75 4.5m-4.5 0L7.5 3.187"
    />
  </svg>
);

export default ConvertIcon;
