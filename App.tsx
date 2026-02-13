
import React, { useState, useEffect, useMemo } from 'react';
import ProductEntryForm from './components/ProductEntryForm';
import ProductList from './components/ProductList';
import SettingsModal from './components/SettingsModal';
import BarcodeScanner from './components/BarcodeScanner';
import Toast from './components/Toast';
import LoginScreen from './components/LoginScreen';
import { Product, ExchangeRate, ProductStatus, AppSettings } from './types';
import { translations } from './constants/translations';

const STORAGE_KEY = 'inventory_products_v1';
const RATE_KEY = 'exchange_rate_v1';
const SETTINGS_KEY = 'app_settings_v1';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [exchangeRate, setExchangeRate] = useState<ExchangeRate>({ cnyToLak: 3200 });
  const [appSettings, setAppSettings] = useState<AppSettings>({
    appName: 'StockConnect',
    appLogo: null,
    language: 'fr',
    password: ''
  });
  
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [currentView, setCurrentView] = useState<'pending' | 'received' | 'add' | 'settings'>('pending');
  const [showScanner, setShowScanner] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'|'info'} | null>(null);

  const t = translations[appSettings.language];

  // Load data on mount
  useEffect(() => {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    const savedRate = localStorage.getItem(RATE_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) { console.error(e); }
    }
    
    if (savedRate) {
      try {
        setExchangeRate(JSON.parse(savedRate));
      } catch (e) { console.error(e); }
    }

    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setAppSettings(parsed);
        // If no password is set, authorize automatically
        if (!parsed.password) {
          setIsAuthorized(true);
        }
      } catch (e) { 
        console.error(e); 
        setIsAuthorized(true); // Default to authorized if fail to parse
      }
    } else {
      setIsAuthorized(true); // No settings = First time, no password
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const showToast = (message: string, type: 'success'|'error'|'info' = 'success') => {
    setToast({ message, type });
  };

  const saveGlobalSettings = (newSettings: AppSettings, newRate: number) => {
    setAppSettings(newSettings);
    setExchangeRate({ cnyToLak: newRate });
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
    localStorage.setItem(RATE_KEY, JSON.stringify({ cnyToLak: newRate }));
    setCurrentView('pending');
    showToast("Paramètres sauvegardés");
  };

  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
    setCurrentView('pending');
    showToast("Produit ajouté avec succès");
  };

  const updateProduct = (updated: Product) => {
    setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
    setEditingProduct(null);
    setCurrentView('pending');
    showToast("Mise à jour effectuée");
  };

  const deleteProduct = (id: string) => {
    if (window.confirm(t.deleteConfirm)) {
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast("Produit supprimé", "error");
    }
  };

  const toggleStatus = (id: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        const isNowReceived = p.status === 'pending';
        showToast(isNowReceived ? "Marqué comme Arrivé" : "Remis en attente", "info");
        return { 
          ...p, 
          status: isNowReceived ? 'received' : 'pending',
          arrivalDate: isNowReceived ? (p.arrivalDate || Date.now()) : null
        };
      }
      return p;
    }));
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setCurrentView('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanResult = (result: string) => {
    setSearchQuery(result);
    setShowScanner(false);
    showToast("Code scanné : " + result);
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    const tabStatus = (currentView === 'pending' || currentView === 'received') ? currentView : 'pending';
    
    return products.filter(p => {
      const matchesStatus = p.status === tabStatus;
      const matchesSearch = 
        !query || 
        p.clientName.toLowerCase().includes(query) || 
        (p.trackingChina && p.trackingChina.toLowerCase().includes(query)) ||
        (p.trackingZto && p.trackingZto.toLowerCase().includes(query)) ||
        p.description.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [products, currentView, searchQuery]);

  // Si non autorisé, afficher l'écran de Login
  if (!isAuthorized) {
    return (
      <LoginScreen 
        settings={appSettings} 
        onUnlock={() => { setIsAuthorized(true); showToast("Bienvenue !"); }} 
        onWrongPassword={() => showToast(t.wrongPassword, "error")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24">
      {/* Header */}
      <header className="bg-indigo-600 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="bg-white p-1 rounded-lg text-indigo-600 w-8 h-8 flex items-center justify-center overflow-hidden">
              {appSettings.appLogo ? (
                <img src={appSettings.appLogo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <i className="fas fa-boxes-stacked text-base"></i>
              )}
            </div>
            <h1 className="text-lg font-bold tracking-tight truncate max-w-[150px]">{appSettings.appName}</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="relative flex-grow max-w-[180px]">
              <input 
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-2 py-1.5 bg-indigo-700/50 border-none rounded-lg text-xs placeholder-white/60 focus:ring-1 focus:ring-white outline-none transition-all"
              />
              <i className="fas fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-white/60 text-[10px]"></i>
            </div>
            <button 
              onClick={() => setShowScanner(true)}
              className="w-8 h-8 bg-indigo-700 rounded-lg flex items-center justify-center"
            >
              <i className="fas fa-barcode text-xs"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Areas */}
      <main className="flex-grow max-w-6xl mx-auto w-full p-4">
        {currentView === 'add' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <ProductEntryForm 
              onAdd={addProduct}
              onUpdate={updateProduct}
              productToEdit={editingProduct}
              onCancel={() => { setEditingProduct(null); setCurrentView('pending'); }}
              exchangeRate={exchangeRate}
              onRateChange={(rate) => setExchangeRate({ cnyToLak: rate })}
              language={appSettings.language}
            />
          </div>
        ) : currentView === 'settings' ? (
          <div className="animate-in fade-in zoom-in duration-300">
             <SettingsModal 
                settings={appSettings} 
                exchangeRate={exchangeRate} 
                onSave={saveGlobalSettings} 
                onClose={() => setCurrentView('pending')} 
              />
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold text-slate-800">
                {currentView === 'pending' ? t.inventory : t.history}
              </h2>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-200 px-2 py-1 rounded-md">
                {filteredProducts.length} Items
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <ProductList 
                products={filteredProducts} 
                onDelete={deleteProduct} 
                onEdit={handleEdit}
                onToggleStatus={toggleStatus}
                language={appSettings.language}
              />
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-12 text-center">
                <i className="fas fa-folder-open text-4xl text-slate-200 mb-4"></i>
                <h3 className="text-slate-400 font-medium">{t.noResults}</h3>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Scanner Modal */}
      {showScanner && (
        <BarcodeScanner 
          onScan={handleScanResult}
          onClose={() => setShowScanner(false)}
          language={appSettings.language}
        />
      )}

      {/* Bottom Navigation (Play Store Style) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 z-[100] flex justify-between items-center pb-safe shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => { setCurrentView('pending'); setEditingProduct(null); }}
          className={`flex flex-col items-center space-y-1 transition-all ${currentView === 'pending' ? 'text-indigo-600 scale-110' : 'text-slate-400'}`}
        >
          <i className={`fas fa-cube ${currentView === 'pending' ? 'text-lg' : 'text-base'}`}></i>
          <span className="text-[10px] font-bold">{t.pending}</span>
        </button>

        <button 
          onClick={() => { setCurrentView('received'); setEditingProduct(null); }}
          className={`flex flex-col items-center space-y-1 transition-all ${currentView === 'received' ? 'text-emerald-600 scale-110' : 'text-slate-400'}`}
        >
          <i className={`fas fa-check-double ${currentView === 'received' ? 'text-lg' : 'text-base'}`}></i>
          <span className="text-[10px] font-bold">{t.received}</span>
        </button>

        <button 
          onClick={() => { setEditingProduct(null); setCurrentView('add'); }}
          className={`relative -top-6 bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-xl shadow-indigo-200 border-4 border-slate-50 transition-transform active:scale-95`}
        >
          <i className="fas fa-plus text-xl"></i>
        </button>

        <button 
          onClick={() => setShowScanner(true)}
          className="flex flex-col items-center space-y-1 text-slate-400"
        >
          <i className="fas fa-barcode text-base"></i>
          <span className="text-[10px] font-bold">Scan</span>
        </button>

        <button 
          onClick={() => setCurrentView('settings')}
          className={`flex flex-col items-center space-y-1 transition-all ${currentView === 'settings' ? 'text-slate-800 scale-110' : 'text-slate-400'}`}
        >
          <i className={`fas fa-user-circle ${currentView === 'settings' ? 'text-lg' : 'text-base'}`}></i>
          <span className="text-[10px] font-bold">Profil</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
