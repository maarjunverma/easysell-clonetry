
import React from 'react';

interface InputFieldProps {
  label: string;
  placeholder: string;
  icon: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
}

const InputField: React.FC<InputFieldProps> = ({ 
  label, 
  placeholder, 
  icon, 
  required, 
  value, 
  onChange 
}) => {
  return (
    <div className="w-full flex flex-col group">
      <div className="flex items-center mb-1.5 px-1">
        <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">{label}</span>
        {required && <span className="text-red-500 ml-1 text-xs font-bold">*</span>}
      </div>
      <div className="flex items-stretch border-2 border-gray-100 rounded-xl overflow-hidden bg-white focus-within:border-purple-500 focus-within:ring-4 focus-within:ring-purple-50 transition-all duration-200">
        <div className="bg-gray-50 px-3.5 flex items-center border-r border-gray-100">
          <i className={`${icon} text-gray-400 text-sm group-focus-within:text-purple-500 transition-colors`}></i>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-4 py-3.5 text-[14px] font-medium focus:outline-none placeholder:text-gray-300 text-gray-700 bg-transparent"
        />
      </div>
    </div>
  );
};

export default InputField;
