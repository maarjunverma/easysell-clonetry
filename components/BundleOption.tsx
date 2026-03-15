
import React from 'react';
import { Bundle } from '../types';

interface BundleOptionProps {
  bundle: Bundle;
  isSelected: boolean;
  onSelect: () => void;
}

const BundleOption: React.FC<BundleOptionProps> = ({ bundle, isSelected, onSelect }) => {
  const pricePerUnit = Math.round(bundle.price / bundle.quantity);

  return (
    <div 
      onClick={onSelect}
      className={`
        relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 select-none
        ${isSelected 
          ? 'border-purple-600 bg-purple-50/50 shadow-md ring-1 ring-purple-600 transform scale-[1.02]' 
          : 'border-gray-100 hover:border-gray-200 bg-white hover:bg-gray-50'
        }
      `}
    >
      {bundle.isPopular && (
        <div className="absolute -top-3 left-4 z-10">
          <div className="bg-red-600 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded shadow-lg tracking-widest flex items-center gap-1">
            <i className="fa-solid fa-fire-flame-curved text-[10px]"></i>
            Most popular
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 w-full">
        <div className={`
          w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 shrink-0
          ${isSelected ? 'border-purple-600 bg-purple-600' : 'border-gray-300'}
        `}>
          {isSelected && (
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          )}
        </div>

        <div className="flex-1">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className={`font-black text-sm tracking-tight ${isSelected ? 'text-purple-900' : 'text-gray-800'}`}>
                {bundle.label}
              </span>
              {bundle.discount > 0 && (
                <span className="bg-green-100 text-green-700 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter">
                  Save {bundle.discount}%
                </span>
              )}
            </div>
            {bundle.quantity > 1 && (
              <span className="text-[10px] font-bold text-purple-600 uppercase tracking-tight">
                Only ₹{pricePerUnit.toLocaleString()} / unit
              </span>
            )}
          </div>
        </div>

        <div className="text-right flex flex-col items-end">
          <span className={`text-base font-black ${isSelected ? 'text-purple-700' : 'text-gray-900'}`}>
            ₹{bundle.price.toLocaleString()}
          </span>
          {bundle.originalPrice && (
            <span className="text-[11px] text-gray-400 line-through font-bold">
              ₹{bundle.originalPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BundleOption;
