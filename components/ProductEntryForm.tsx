
import React, { useState, useEffect, useRef } from 'react';
import { Product, ExchangeRate, AppLanguage } from '../types';
import { translations } from '../constants/translations';

interface Props {
  onAdd: (product: Product) => void;
  onUpdate: (product: Product) => void;
  productToEdit: Product | null;
  onCancel: () => void;
  exchangeRate: ExchangeRate;
  onRateChange: (rate: number) => void;
  language: AppLanguage;
}

const ProductEntryForm: React.FC<Props> = ({ 
  onAdd, 
  onUpdate, 
  productToEdit, 
  onCancel, 
  exchangeRate, 
  onRateChange,
  language
}) => {
  const t = translations[language];
  const [description, setDescription] = useState('');
  const [priceYuan, setPriceYuan] = useState<string>('');
  const [priceKip, setPriceKip] = useState<string>('');
  const [trackingChina, setTrackingChina] = useState('');
  const [trackingZto, setTrackingZto] = useState('');
  const [clientName, setClientName] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [orderDate, setOrderDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [arrivalDate, setArrivalDate] = useState<string>('');
  const [isArrived, setIsArrived] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (productToEdit) {
      setDescription(productToEdit.description);
      setPriceYuan(productToEdit.priceYuan.toString());
      setPriceKip(productToEdit.priceKip.toString());
      setTrackingChina(productToEdit.trackingChina || '');
      setTrackingZto(productToEdit.trackingZto || '');
      setClientName(productToEdit.clientName);
      setPhoto(productToEdit.photoBase64);
      setOrderDate(new Date(productToEdit.orderDate).toISOString().split('T')[0]);
      setArrivalDate(productToEdit.arrivalDate ? new Date(productToEdit.arrivalDate).toISOString().split('T')[0] : '');
      setIsArrived(productToEdit.status === 'received');
    } else {
      resetForm();
    }
  }, [productToEdit]);

  const resetForm = () => {
    setDescription('');
    setPriceYuan('');
    setPriceKip('');
    setTrackingChina('');
    setTrackingZto('');
    setClientName('');
    setPhoto(null);
    setOrderDate(new Date().toISOString().split('T')[0]);
    setArrivalDate('');
    setIsArrived(false);
  };

  const handleYuanChange = (val: string) => {
    setPriceYuan(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setPriceKip((num * exchangeRate.cnyToLak).toFixed(0));
    } else {
      setPriceKip('');
    }
  };

  const handleKipChange = (val: string) => {
    setPriceKip(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setPriceYuan((num / exchangeRate.cnyToLak).toFixed(2));
    } else {
      setPriceYuan('');
    }
  };

  const handleArrivalToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsArrived(checked);
    if (checked && !arrivalDate) {
      setArrivalDate(new Date().toISOString().split('T')[0]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhoto(base64);
        // Analyse IA désactivée selon la demande de l'utilisateur
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !priceYuan || !clientName) {
      alert(t.fillRequired);
      return;
    }

    const productData: Product = {
      id: productToEdit ? productToEdit.id : Date.now().toString(),
      description,
      priceYuan: parseFloat(priceYuan),
      priceKip: parseFloat(priceKip),
      trackingChina,
      trackingZto,
      clientName,
      photoBase64: photo,
      createdAt: productToEdit ? productToEdit.createdAt : Date.now(),
      orderDate: new Date(orderDate).getTime(),
      arrivalDate: arrivalDate ? new Date(arrivalDate).getTime() : null,
      status: isArrived ? 'received' : 'pending',
    };

    if (productToEdit) {
      onUpdate(productData);
    } else {
      onAdd(productData);
    }
    
    resetForm();
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transition-all duration-300">
      <div className={`px-6 py-4 flex justify-between items-center text-white ${productToEdit ? 'bg-amber-500' : 'bg-indigo-600'}`}>
        <h3 className="font-bold flex items-center">
          <i className={`fas ${productToEdit ? 'fa-pen-to-square' : 'fa-edit'} mr-2`}></i>
          {productToEdit ? t.editProduct : t.newProductEntry}
        </h3>
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-black/10 rounded-lg px-3 py-1">
            <span className="text-xs font-medium mr-2">{t.rate}: 1¥ =</span>
            <input 
              type="number" 
              value={exchangeRate.cnyToLak} 
              onChange={(e) => onRateChange(parseInt(e.target.value) || 0)}
              className="bg-transparent border-none text-white font-bold w-16 focus:ring-0 text-sm"
            />
            <span className="text-xs font-medium ml-1">₭</span>
          </div>
          {productToEdit && (
            <button onClick={onCancel} className="text-white/80 hover:text-white" type="button">
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">{t.appLogo}</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${photo ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}`}
            >
              {photo ? (
                <img src={photo} alt="Preview" className="h-full w-full object-contain rounded-xl" />
              ) : (
                <div className="text-center p-4">
                  <i className="fas fa-camera text-4xl text-slate-300 mb-3"></i>
                  <p className="text-slate-500 font-medium">{t.clickPhoto}</p>
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handlePhotoUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t.clientName} *</label>
              <input 
                type="text" 
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Sophie Martin"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.orderDate}</label>
                <input 
                  type="date" 
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.arrivalDate}</label>
                <input 
                  type="date" 
                  value={arrivalDate}
                  onChange={(e) => setArrivalDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t.description} *</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.priceYuan} *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">¥</span>
                  <input 
                    type="number" 
                    step="0.01"
                    value={priceYuan}
                    onChange={(e) => handleYuanChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.priceKip}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₭</span>
                  <input 
                    type="number" 
                    value={priceKip}
                    onChange={(e) => handleKipChange(e.target.value)}
                    placeholder="0"
                    className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.trackingChina}</label>
                <div className="relative">
                  <i className="fas fa-ship absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input 
                    type="text" 
                    value={trackingChina}
                    onChange={(e) => setTrackingChina(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">{t.trackingZto}</label>
                <div className="relative">
                  <i className="fas fa-truck absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input 
                    type="text" 
                    value={trackingZto}
                    onChange={(e) => setTrackingZto(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2 h-10 px-3 bg-slate-50 rounded-lg border border-slate-200">
                <input 
                  type="checkbox" 
                  id="isArrivedCheckbox"
                  checked={isArrived}
                  onChange={handleArrivalToggle}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="isArrivedCheckbox" className="text-[10px] font-bold text-slate-700 cursor-pointer select-none leading-none">
                  {t.isArrived}
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-3">
          {productToEdit && (
            <button 
              type="button"
              onClick={onCancel}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 px-6 rounded-xl transition-all"
            >
              {t.cancel}
            </button>
          )}
          <button 
            type="submit"
            className={`${productToEdit ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'} text-white font-bold py-3 px-10 rounded-xl shadow-lg transition-all flex items-center space-x-2`}
          >
            <i className={`fas ${productToEdit ? 'fa-check' : 'fa-save'}`}></i>
            <span>{productToEdit ? t.update : t.save}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductEntryForm;
