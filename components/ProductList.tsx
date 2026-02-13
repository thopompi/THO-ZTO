
import React from 'react';
import { Product, AppLanguage } from '../types';
import { translations } from '../constants/translations';

interface Props {
  products: Product[];
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
  onToggleStatus: (id: string) => void;
  language: AppLanguage;
}

const ProductList: React.FC<Props> = ({ products, onDelete, onEdit, onToggleStatus, language }) => {
  const t = translations[language];

  const handleShare = async (product: Product) => {
    const text = `📦 Colis pour: ${product.clientName}\n📝 Description: ${product.description}\n💰 Prix: ¥${product.priceYuan} (${product.priceKip.toLocaleString()} Kip)\n🚛 Tracking ZTO: ${product.trackingZto || '---'}\n🚛 Tracking Chine: ${product.trackingChina || '---'}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Détails du Colis',
          text: text,
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(text);
      alert("Informations copiées dans le presse-papier");
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <div 
          key={product.id} 
          className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
        >
          {/* Product Image */}
          <div className="h-56 relative overflow-hidden bg-slate-50 flex-shrink-0">
            {product.photoBase64 ? (
              <img 
                src={product.photoBase64} 
                alt={product.description} 
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-200">
                <i className="fas fa-box-open text-5xl"></i>
              </div>
            )}
            
            <div className="absolute top-3 right-3 flex flex-col space-y-2">
              <button 
                onClick={() => handleShare(product)}
                className="bg-white text-indigo-600 w-9 h-9 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              >
                <i className="fas fa-share-alt text-sm"></i>
              </button>
              <button 
                onClick={() => onEdit(product)}
                className="bg-white text-amber-500 w-9 h-9 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              >
                <i className="fas fa-pen text-sm"></i>
              </button>
              <button 
                onClick={() => onDelete(product.id)}
                className="bg-white text-rose-500 w-9 h-9 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              >
                <i className="fas fa-trash text-sm"></i>
              </button>
            </div>

            <div className="absolute bottom-3 left-3 flex space-x-2">
              <span className="bg-indigo-600/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">
                ¥ {product.priceYuan}
              </span>
              <span className="bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">
                ₭ {product.priceKip.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="p-5 flex-grow flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-black text-indigo-600 uppercase">{product.clientName}</h4>
              <div className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                product.status === 'received' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {product.status === 'received' ? t.statusArrived : t.statusPending}
              </div>
            </div>
            
            <p className="text-slate-600 font-semibold text-sm line-clamp-2 mb-4 leading-relaxed">
              {product.description}
            </p>

            <div className="mt-auto space-y-4 pt-4 border-t border-slate-50">
              <div className="grid grid-cols-2 gap-2">
                 <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">China Tracking</span>
                    <span className="text-[10px] font-mono font-bold text-slate-600 truncate block">{product.trackingChina || '---'}</span>
                 </div>
                 <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">ZTO Tracking</span>
                    <span className="text-[10px] font-mono font-bold text-slate-600 truncate block">{product.trackingZto || '---'}</span>
                 </div>
              </div>

              <button
                onClick={() => onToggleStatus(product.id)}
                className={`w-full py-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center space-x-2 shadow-sm active:scale-[0.98] ${
                  product.status === 'pending'
                  ? 'bg-emerald-600 text-white shadow-emerald-100'
                  : 'bg-slate-100 text-slate-500'
                }`}
              >
                <i className={`fas ${product.status === 'pending' ? 'fa-check' : 'fa-undo'}`}></i>
                <span>{product.status === 'pending' ? t.markReceived : t.backToPending}</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
