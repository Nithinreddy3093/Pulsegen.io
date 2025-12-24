
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white italic">
            P
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            PULSE<span className="text-blue-500 text-sm">GEN.IO</span>
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
