
import React, { useState, useRef } from 'react';
import { AppSettings, ExchangeRate, AppLanguage } from '../types';
import { translations } from '../constants/translations';

interface Props {
  settings: AppSettings;
  exchangeRate: ExchangeRate;
  onSave: (settings: AppSettings, rate: number) => void;
  onClose: () => void;
}

const SettingsModal: React.FC<Props> = ({ settings, exchangeRate, onSave, onClose }) => {
  const t = translations[settings.language];
  const [name, setName] = useState(settings.appName);
  const [logo, setLogo] = useState<string | null>(settings.appLogo);
  const [rate, setRate] = useState(exchangeRate.cnyToLak);
  const [language, setLanguage] = useState<AppLanguage>(settings.language);
  const [password, setPassword] = useState(settings.password || '');
  const [showPass, setShowPass] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ appName: name, appLogo: logo, language, password }, rate);
  };

  const currentT = translations[language];

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto scrollbar-hide animate-in fade-in zoom-in duration-200">
        <div className="bg-slate-800 px-6 py-4 sticky top-0 z-10 flex justify-between items-center text-white">
          <h3 className="font-bold flex items-center">
            <i className="fas fa-cog mr-2"></i>
            {currentT.settings}
          </h3>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Language Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{currentT.language}</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { code: 'fr', label: 'Français', flag: '🇫🇷' },
                { code: 'en', label: 'English', flag: '🇺🇸' },
                { code: 'th', label: 'ไทย', flag: '🇹🇭' },
                { code: 'lo', label: 'ລາວ', flag: '🇱🇦' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code as AppLanguage)}
                  className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                    language === lang.code 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* App Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{currentT.appName}</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          {/* App Logo */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{currentT.appLogo}</label>
            <div className="flex items-center space-x-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-all overflow-hidden bg-slate-50"
              >
                {logo ? (
                  <img src={logo} alt="Logo preview" className="w-full h-full object-contain" />
                ) : (
                  <i className="fas fa-image text-slate-300 text-xl"></i>
                )}
              </div>
              <div className="flex-grow">
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-md font-medium transition-all"
                >
                  {currentT.changeLogo}
                </button>
                {logo && (
                  <button 
                    type="button"
                    onClick={() => setLogo(null)}
                    className="ml-2 text-xs text-rose-500 hover:text-rose-700 font-medium"
                  >
                    {currentT.deleteLogo}
                  </button>
                )}
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleLogoUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* Password Security */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center">
              <i className="fas fa-shield-halved mr-2 text-indigo-600"></i>
              {currentT.security}
            </label>
            <div className="relative">
              <input 
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={currentT.setPassword}
                className="w-full px-4 py-2 pr-10 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
              />
              <button 
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <i className={`fas ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          {/* Exchange Rate */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{currentT.exchangeRate}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₭</span>
              <input 
                type="number" 
                value={rate}
                onChange={(e) => setRate(parseInt(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-bold"
                required
              />
            </div>
          </div>

          <div className="pt-4 flex space-x-3 sticky bottom-0 bg-white">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all"
            >
              {currentT.cancel}
            </button>
            <button 
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-100 transition-all"
            >
              {currentT.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
