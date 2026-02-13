
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { translations } from '../constants/translations';

interface Props {
  settings: AppSettings;
  onUnlock: () => void;
  onWrongPassword: () => void;
}

const LoginScreen: React.FC<Props> = ({ settings, onUnlock, onWrongPassword }) => {
  const [input, setInput] = useState('');
  const t = translations[settings.language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input === settings.password) {
      onUnlock();
    } else {
      onWrongPassword();
      setInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-indigo-600 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400 rounded-full blur-3xl"></div>
      </div>
      
      <div className="w-full max-w-sm bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-2xl text-center relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-white rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg">
          {settings.appLogo ? (
            <img src={settings.appLogo} alt="Logo" className="w-12 h-12 object-contain" />
          ) : (
            <i className="fas fa-lock text-3xl text-indigo-600"></i>
          )}
        </div>
        
        <h2 className="text-2xl font-black text-white mb-2">{settings.appName}</h2>
        <p className="text-white/70 text-sm mb-8 font-medium">{t.accessLocked}</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input 
              type="password"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.enterPassword}
              className="w-full bg-white/20 border border-white/30 rounded-2xl py-4 px-6 text-white placeholder-white/50 outline-none focus:ring-2 focus:ring-white transition-all text-center font-bold text-lg"
            />
          </div>
          
          <button 
            type="submit"
            className="w-full bg-white text-indigo-600 font-black py-4 rounded-2xl shadow-xl shadow-black/10 active:scale-95 transition-transform"
          >
            {t.unlock}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
