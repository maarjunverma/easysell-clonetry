
import React, { useState } from 'react';

interface DiscountCodeProps {
  onApply: (code: string) => void;
  isApplied: boolean;
  appliedCode: string | null;
  error: string | null;
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ onApply, isApplied, appliedCode, error }) => {
  const [inputValue, setInputValue] = useState('');

  const handleApply = () => {
    if (inputValue.trim()) {
      onApply(inputValue.trim().toUpperCase());
    }
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center mb-1 px-1">
        <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">Discount Code</span>
      </div>
      <div className="flex items-stretch gap-2">
        <div className="flex-1 flex items-stretch border-2 border-gray-100 rounded-xl overflow-hidden bg-white focus-within:border-purple-500 transition-all duration-200">
          <div className="bg-gray-50 px-3 flex items-center border-r border-gray-100">
            <i className="fa-solid fa-tag text-gray-400 text-sm"></i>
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isApplied}
            placeholder="Enter code (e.g. GEMINI)"
            className="flex-1 px-3 py-2.5 text-[14px] font-medium focus:outline-none placeholder:text-gray-300 text-gray-700 bg-transparent disabled:opacity-50"
          />
        </div>
        <button
          onClick={handleApply}
          disabled={isApplied || !inputValue.trim()}
          className={`px-6 rounded-xl font-bold text-sm transition-all active:scale-95 ${
            isApplied 
              ? 'bg-green-100 text-green-600 border-2 border-green-200 cursor-default'
              : 'bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 shadow-sm'
          }`}
        >
          {isApplied ? (
            <span className="flex items-center gap-1">
              <i className="fa-solid fa-check"></i>
              Applied
            </span>
          ) : 'Apply'}
        </button>
      </div>
      {error && (
        <p className="text-red-500 text-[10px] font-bold px-1 animate-pulse">
          <i className="fa-solid fa-circle-exclamation mr-1"></i>
          {error}
        </p>
      )}
      {isApplied && (
        <div className="flex items-center justify-between bg-green-50 border border-green-100 rounded-lg px-3 py-1.5">
          <span className="text-green-700 text-[11px] font-bold uppercase tracking-tight">
            Code <span className="underline">{appliedCode}</span> activated!
          </span>
          <button 
            onClick={() => {
              setInputValue('');
              onApply(''); // Special case to reset in App
            }}
            className="text-green-600 hover:text-green-800 text-[10px] font-black uppercase"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
};

export default DiscountCode;
