
import React from 'react';
import { Bundle, OrderFormData } from '../types';

interface ThankYouPageProps {
  orderData: OrderFormData;
  bundle: Bundle;
  quantity: number;
  total: number;
  paymentMethod: 'prepaid' | 'cod';
  onBack: () => void;
}

const ThankYouPage: React.FC<ThankYouPageProps> = ({ 
  orderData, 
  bundle, 
  quantity, 
  total, 
  paymentMethod,
  onBack 
}) => {
  const orderId = useMemo(() => `ORD-${Math.floor(Math.random() * 900000) + 100000}`, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-purple-600 p-8 text-center text-white relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white"></path>
            </svg>
          </div>
          
          <div className="relative z-10">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30">
              <i className="fa-solid fa-check text-4xl text-white"></i>
            </div>
            <h1 className="text-3xl font-black mb-1">Order Confirmed!</h1>
            <p className="text-purple-100 text-sm font-bold opacity-90 uppercase tracking-widest">Thank you for your purchase</p>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Order Number</p>
              <p className="text-sm font-black text-gray-900">{orderId}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter">
                Processing
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">
                    {bundle.label} <span className="text-purple-600 font-bold">x {quantity}</span>
                  </span>
                  <span className="text-gray-900 font-black">₹{total}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">Payment Method</span>
                  <span className="text-gray-900 font-black uppercase text-xs">{paymentMethod}</span>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
              <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-3">Shipping To</h3>
              <p className="text-sm text-gray-800 font-bold">{orderData.firstName} {orderData.lastName}</p>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                {orderData.fullAddress},<br />
                {orderData.city}, {orderData.state} - {orderData.pinCode}
              </p>
              <p className="text-xs text-gray-800 font-black mt-2">
                <i className="fa-solid fa-phone text-purple-400 mr-2"></i>
                {orderData.phone}
              </p>
            </div>

            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <i className="fa-solid fa-truck-fast text-blue-500 mt-1"></i>
              <div>
                <p className="text-sm font-black text-blue-900">Estimated Delivery</p>
                <p className="text-xs text-blue-700 font-medium">Your order will reach you in 2 to 4 business days.</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <button 
              onClick={onBack}
              className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-lg hover:bg-black transition-all active:scale-[0.98] shadow-xl"
            >
              Continue Shopping
            </button>
            <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-widest">
              A confirmation receipt has been sent to your mobile
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple utility to useMemo since we are in a component scope
import { useMemo } from 'react';

export default ThankYouPage;
