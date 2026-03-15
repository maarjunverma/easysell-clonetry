
import { GoogleGenAI, Type } from "@google/genai";
import React, { useState, useEffect, useRef } from 'react';

interface Suggestion {
  fullAddress: string;
  city: string;
  state: string;
  pinCode: string;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: Suggestion) => void;
  placeholder: string;
  label: string;
  icon: string;
  required?: boolean;
}

const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({
  value,
  onChange,
  onSelect,
  placeholder,
  label,
  icon,
  required
}) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (input: string) => {
    if (input.trim().length < 5) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [{
            text: `Act as a reliable geocoding and address suggestion service for India. 
                   Based on the following partial input: "${input}", provide 3 realistic, complete address suggestions. 
                   Include realistic street names, cities, states, and valid 6-digit Indian PIN codes.
                   Output MUST be valid JSON only.`
          }]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                fullAddress: { 
                  type: Type.STRING,
                  description: "Full street address including house/building number if applicable."
                },
                city: { 
                  type: Type.STRING,
                  description: "Name of the city or town."
                },
                state: { 
                  type: Type.STRING,
                  description: "Name of the state."
                },
                pinCode: { 
                  type: Type.STRING,
                  description: "6-digit Indian PIN code."
                }
              },
              required: ["fullAddress", "city", "state", "pinCode"]
            }
          }
        }
      });

      const rawText = response.text || '[]';
      // Clean potential markdown or extra whitespace
      const cleanJson = rawText.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
      
      const data = JSON.parse(cleanJson);
      if (Array.isArray(data)) {
        setSuggestions(data);
        setShowDropdown(true);
      }
    } catch (error) {
      console.error("Gemini Autocomplete error:", error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);

    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      fetchSuggestions(val);
    }, 1000); 
  };

  const handleSelect = (item: Suggestion) => {
    onSelect(item);
    setShowDropdown(false);
  };

  return (
    <div className="w-full flex flex-col group relative">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <div className="flex items-center">
          <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">{label}</span>
          {required && <span className="text-red-500 ml-1 text-xs font-bold">*</span>}
        </div>
        {isLoading && <i className="fa-solid fa-circle-notch fa-spin text-purple-500 text-[10px]"></i>}
      </div>
      
      <div className="flex items-stretch border-2 border-gray-100 rounded-xl overflow-hidden bg-white focus-within:border-purple-500 focus-within:ring-4 focus-within:ring-purple-50 transition-all duration-200">
        <div className="bg-gray-50 px-3.5 flex items-center border-r border-gray-100">
          <i className={`${icon} text-gray-400 text-sm group-focus-within:text-purple-500 transition-colors`}></i>
        </div>
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
          placeholder={placeholder}
          className="flex-1 px-4 py-3.5 text-[14px] font-medium focus:outline-none placeholder:text-gray-300 text-gray-700 bg-transparent"
        />
      </div>

      {showDropdown && suggestions.length > 0 && (
        <div 
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-gray-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {suggestions.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors flex flex-col gap-0.5"
            >
              <span className="text-sm font-bold text-gray-800 line-clamp-1">{item.fullAddress}</span>
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                {item.city}, {item.state} - {item.pinCode}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AddressAutocomplete;
