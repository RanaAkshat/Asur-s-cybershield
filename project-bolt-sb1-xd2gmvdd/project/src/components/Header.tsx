import React from 'react';
import { Shield, Bell, Settings, User } from 'lucide-react';

interface HeaderProps {
  alertCount: number;
}

export const Header: React.FC<HeaderProps> = ({ alertCount }) => {
  return (
    <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <Shield className="h-8 w-8 text-teal-400" />
            <div>
              <h1 className="text-xl font-bold text-white">CyberShield</h1>
              <p className="text-sm text-slate-400">Chandigarh Police Cyber Cell</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Bell className="h-6 w-6 text-slate-400 hover:text-white cursor-pointer transition-colors" />
            {alertCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {alertCount}
              </span>
            )}
          </div>
          
          <Settings className="h-6 w-6 text-slate-400 hover:text-white cursor-pointer transition-colors" />
          
          <div className="flex items-center space-x-2 bg-slate-700 rounded-lg px-3 py-2">
            <User className="h-5 w-5 text-slate-400" />
            <span className="text-sm text-white">Officer Singh</span>
          </div>
        </div>
      </div>
    </header>
  );
};