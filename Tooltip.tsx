import React from 'react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, position = 'top' }) => {
  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };
  
  return (
    <div className="relative flex items-center group tooltip">
      {children}
      <div
        className={`tooltip-content absolute ${positionClasses[position]} w-max whitespace-nowrap px-2 py-1 bg-gray-900 text-white text-xs font-semibold rounded-md shadow-lg z-50`}
      >
        {content}
      </div>
    </div>
  );
};
