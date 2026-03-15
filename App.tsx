
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BundleId, Bundle, OrderFormData } from './types';
import BundleOption from './components/BundleOption';
import InputField from './components/InputField';
import CountdownTimer from './components/CountdownTimer';
import AddressAutocomplete from './components/AddressAutocomplete';
import DiscountCode from './components/DiscountCode';
import ThankYouPage from './components/ThankYouPage';
import { generateMarketingCopy } from './services/gemini';

const BUNDLES: Bundle[] = [
  {
    id: BundleId.BUY_1,
    label: 'Single Pack',
    discount: 0,
    price: 1499,
    originalPrice: 1999,
    quantity: 1
  },
  {
    id: BundleId.BUY_2,
    label: 'Double Pack (Popular)',
    discount: 25,
    price: 2249,
    originalPrice: 2998,
    isPopular: true,
    quantity: 2
  }
];

type PaymentMethod = 'prepaid' | 'cod';

const App: React.FC = () => {
  const [selectedBundle, setSelectedBundle] = useState<BundleId>(BundleId.BUY_2);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('prepaid');
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [isRepeatCustomer, setIsRepeatCustomer] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(true);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);

  const [formData, setFormData] = useState<OrderFormData>({
    firstName: '',
    lastName: '',
    phone: '',
    fullAddress: '',
    streetLandmark: '',
    pinCode: '',
    city: '',
    state: '',
    subscribed: false
  });

  const [aiHeadline, setAiHeadline] = useState("Complete your order in 30 seconds");
  const [isPinLoading, setIsPinLoading] = useState(false);

  useEffect(() => {
    const savedInfo = localStorage.getItem('user_shipping_details');
    if (savedInfo) {
      const parsed = JSON.parse(savedInfo);
      setFormData(parsed);
      setIsRepeatCustomer(true);
      setShowAddressForm(false);
    }

    const optimize = async () => {
      try {
        const optimized = await generateMarketingCopy("Shiprocket Style Store", "One-Click Checkout Optimized");
        if (optimized) setAiHeadline(optimized);
      } catch (err) {
        console.error("Gemini optimization failed", err);
      }
    };
    optimize();
  }, []);

  useEffect(() => {
    if (paymentMethod === 'cod') {
      setDiscountCode(null);
      setDiscountError(null);
    }
  }, [paymentMethod]);

  const fetchLocationData = useCallback(async (pincode: string) => {
    if (pincode.length !== 6) return;
    setIsPinLoading(true);
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await response.json();
      if (data[0].Status === "Success" && data[0].PostOffice?.[0]) {
        const info = data[0].PostOffice[0];
        setFormData(prev => ({ ...prev, city: info.District, state: info.State }));
      }
    } catch (err) {
      console.error("Pincode API error", err);
    } finally {
      setIsPinLoading(false);
    }
  }, []);

  const handleInputChange = (field: keyof OrderFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'pinCode' && typeof value === 'string') {
      const numericValue = value.replace(/\D/g, '').slice(0, 6);
      setFormData(prev => ({ ...prev, pinCode: numericValue }));
      if (numericValue.length === 6) fetchLocationData(numericValue);
    }
  };

  const handleAddressSelect = (suggestion: any) => {
    setFormData(prev => ({
      ...prev,
      fullAddress: suggestion.fullAddress,
      city: suggestion.city,
      state: suggestion.state,
      pinCode: suggestion.pinCode
    }));
  };

  const handleApplyDiscount = (code: string) => {
    if (paymentMethod !== 'prepaid') {
      setDiscountError("Coupons available only for Prepaid orders");
      return;
    }
    if (!code) {
      setDiscountCode(null);
      setDiscountError(null);
      return;
    }
    if (code === 'GEMINI' || code === 'SAVE10' || code === 'MAGIC') {
      setDiscountCode(code);
      setDiscountError(null);
    } else {
      setDiscountError("Invalid or expired code");
    }
  };

  const currentBundle = BUNDLES.find(b => b.id === selectedBundle) || BUNDLES[0];

  const pricing = useMemo(() => {
    const baseSubtotal = currentBundle.price * quantity;
    let prepaidSavings = 0;
    let couponSavings = 0;
    
    if (paymentMethod === 'prepaid') {
      prepaidSavings = Math.round(baseSubtotal * 0.10);
    }

    if (discountCode && paymentMethod === 'prepaid') {
      couponSavings = 100 * quantity; // Applied per unit bundle
    }

    const totalSavings = prepaidSavings + couponSavings;

    return {
      subtotal: baseSubtotal,
      prepaidSavings,
      couponSavings,
      totalSavings,
      total: baseSubtotal - totalSavings
    };
  }, [currentBundle, quantity, paymentMethod, discountCode]);

  const handleSubmit = () => {
    if (!formData.firstName || !formData.phone || !formData.pinCode || !formData.fullAddress || !formData.state) {
      alert("Please check your shipping details.");
      setShowAddressForm(true);
      return;
    }

    localStorage.setItem('user_shipping_details', JSON.stringify(formData));
    setIsOrderCompleted(true);
  };

  if (isOrderCompleted) {
    return (
      <ThankYouPage 
        orderData={formData}
        bundle={currentBundle}
        quantity={quantity}
        total={pricing.total}
        paymentMethod={paymentMethod}
        onBack={() => setIsOrderCompleted(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-0 md:p-6 lg:p-12">
      <div className="bg-white w-full max-w-lg md:rounded-3xl shadow-2xl flex flex-col min-h-screen md:min-h-0 border border-gray-100 overflow-hidden relative">
        
        {/* Progress bar */}
        <div className="h-1 w-full bg-gray-100 relative z-20">
          <div className="absolute left-0 top-0 h-full bg-purple-600 w-3/4 animate-pulse transition-all duration-1000"></div>
        </div>

        {/* Dynamic Urgency Bar */}
        <div className="bg-purple-900 text-white p-3 flex items-center justify-between px-6 z-20">
          <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-ping"></span>
            12 Users viewing this
          </span>
          <div className="flex items-center gap-1.5">
            <i className="fa-solid fa-clock text-xs text-purple-300"></i>
            <CountdownTimer initialMinutes={12} />
          </div>
        </div>

        {/* Sticky Collapsible Order Summary with Math */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm transition-all duration-300">
          <button 
            onClick={() => setIsSummaryOpen(!isSummaryOpen)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <i className={`fa-solid fa-cart-shopping text-purple-600 transition-transform ${isSummaryOpen ? 'scale-110' : 'scale-100'}`}></i>
              <span className="text-sm font-black text-gray-800 uppercase tracking-tight">Order Summary</span>
              <i className={`fa-solid fa-chevron-down text-[10px] text-gray-400 transition-transform duration-300 ${isSummaryOpen ? 'rotate-180' : 'rotate-0'}`}></i>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-purple-700">₹{pricing.total}</span>
            </div>
          </button>

          {isSummaryOpen && (
            <div className="px-6 pb-4 space-y-3 animate-in slide-in-from-top-2 fade-in duration-300">
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-bold text-gray-600">
                  <span className="flex items-center gap-2">
                    {currentBundle.label} 
                    <span className="text-purple-600">x {quantity}</span>
                  </span>
                  <span>₹{pricing.subtotal}</span>
                </div>
                {pricing.prepaidSavings > 0 && (
                  <div className="flex justify-between text-xs font-bold text-green-600">
                    <span className="flex items-center gap-1">
                      <i className="fa-solid fa-bolt-lightning text-[10px]"></i>
                      Prepaid Discount (10%)
                    </span>
                    <span>-₹{pricing.prepaidSavings}</span>
                  </div>
                )}
                {pricing.couponSavings > 0 && (
                  <div className="flex justify-between text-xs font-bold text-green-600">
                    <span className="flex items-center gap-1">
                      <i className="fa-solid fa-tag text-[10px]"></i>
                      Coupon Applied ({discountCode})
                    </span>
                    <span>-₹{pricing.couponSavings}</span>
                  </div>
                )}
              </div>
              <div className="h-[1px] bg-gray-100"></div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider">Total Payable</span>
                <span className="text-xl font-black text-gray-900">₹{pricing.total}</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Headline Section */}
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-gray-900 leading-tight">
              {aiHeadline}
            </h1>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Secure 1-Click Checkout Experience</p>
          </div>

          {/* Quantity Section with Controls */}
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">1. Select Bundle</h3>
             </div>
             <div className="space-y-2">
                {BUNDLES.map(b => (
                  <BundleOption key={b.id} bundle={b} isSelected={selectedBundle === b.id} onSelect={() => setSelectedBundle(b.id)} />
                ))}
             </div>
             
             <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
               <div>
                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Adjust Quantity</span>
                 <p className="text-xs font-bold text-gray-800">Buy multiple of selected bundle</p>
               </div>
               <div className="flex items-center gap-4 bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                 <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-purple-600 font-black disabled:opacity-20"
                  disabled={quantity <= 1}
                 >
                   <i className="fa-solid fa-minus"></i>
                 </button>
                 <span className="font-black text-gray-900 w-4 text-center">{quantity}</span>
                 <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors text-purple-600 font-black"
                 >
                   <i className="fa-solid fa-plus"></i>
                 </button>
               </div>
             </div>
          </div>

          {/* Shipping Details */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">2. Shipping Details</h3>
            {isRepeatCustomer && !showAddressForm ? (
              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4 space-y-3 relative group transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-black shadow-lg shrink-0">
                    {formData.firstName[0]}
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 leading-none">Deliver to {formData.firstName}</h4>
                    <p className="text-[10px] font-bold text-purple-600 uppercase tracking-tighter mt-1">Verified Shipping Profile Found</p>
                  </div>
                  <button onClick={() => setShowAddressForm(true)} className="ml-auto text-xs font-black text-purple-700 hover:underline">Edit</button>
                </div>
                <div className="text-xs text-gray-600 font-medium leading-relaxed bg-white/50 p-3 rounded-lg border border-purple-100">
                  <span className="block font-bold text-gray-800">{formData.firstName} {formData.lastName}</span>
                  {formData.fullAddress}, {formData.city}, {formData.state} - {formData.pinCode}
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                 <div className="grid grid-cols-2 gap-4">
                    <InputField label="First Name" placeholder="Jane" icon="fa-solid fa-user" required value={formData.firstName} onChange={(v) => handleInputChange('firstName', v)} />
                    <InputField label="Last Name" placeholder="Doe" icon="fa-solid fa-user" required value={formData.lastName} onChange={(v) => handleInputChange('lastName', v)} />
                 </div>
                 <InputField label="Mobile" placeholder="10-digit number" icon="fa-solid fa-mobile-screen" required value={formData.phone} onChange={(v) => handleInputChange('phone', v)} />
                 <AddressAutocomplete label="Address" placeholder="Street, building..." icon="fa-solid fa-location-dot" required value={formData.fullAddress} onChange={(v) => handleInputChange('fullAddress', v)} onSelect={handleAddressSelect} />
                 <div className="grid grid-cols-2 gap-4">
                    <InputField label="PIN Code" placeholder="600001" icon="fa-solid fa-hashtag" required value={formData.pinCode} onChange={(v) => handleInputChange('pinCode', v)} />
                    <InputField label="City" placeholder="City" icon="fa-solid fa-building" required value={formData.city} onChange={(v) => handleInputChange('city', v)} />
                 </div>
                 <InputField label="State" placeholder="Enter State" icon="fa-solid fa-map" required value={formData.state} onChange={(v) => handleInputChange('state', v)} />
              </div>
            )}
          </div>

          {/* Payment Toggle */}
          <div className="space-y-3">
             <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">3. Payment Mode</h3>
             <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setPaymentMethod('prepaid')}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center relative group ${paymentMethod === 'prepaid' ? 'border-purple-600 bg-purple-50 ring-4 ring-purple-100' : 'border-gray-100 hover:border-gray-300'}`}
                >
                   <span className="text-sm font-black text-gray-900">Prepaid</span>
                   <span className="text-[9px] font-black text-green-600 uppercase tracking-tighter">Save 10% Extra</span>
                   {paymentMethod === 'prepaid' && <i className="fa-solid fa-circle-check absolute top-2 right-2 text-purple-600 text-sm"></i>}
                </button>
                <button 
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center relative group ${paymentMethod === 'cod' ? 'border-gray-800 bg-gray-50 ring-4 ring-gray-100' : 'border-gray-100 hover:border-gray-300'}`}
                >
                   <span className="text-sm font-black text-gray-900">COD</span>
                   <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Standard Price</span>
                   {paymentMethod === 'cod' && <i className="fa-solid fa-circle-check absolute top-2 right-2 text-gray-800 text-sm"></i>}
                </button>
             </div>
          </div>

          {/* Promo Logic */}
          {paymentMethod === 'prepaid' ? (
            <DiscountCode onApply={handleApplyDiscount} isApplied={!!discountCode} appliedCode={discountCode} error={discountError} />
          ) : (
            <div className="bg-gray-50 border border-dashed border-gray-200 p-4 rounded-2xl text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <i className="fa-solid fa-lock mr-2"></i>
                Unlock Coupons with Prepaid
              </p>
            </div>
          )}

          {/* Action Button */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-end">
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Final Amount</p>
                 <h2 className="text-4xl font-black">₹{pricing.total}</h2>
               </div>
               {pricing.totalSavings > 0 && (
                 <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-[10px] font-black border border-green-500/30 uppercase">
                    Saved ₹{pricing.totalSavings}
                 </div>
               )}
            </div>
            
            <button 
              onClick={handleSubmit}
              className={`w-full py-5 rounded-2xl font-black text-xl flex flex-col items-center justify-center transition-all active:scale-[0.97] group relative overflow-hidden ${
                paymentMethod === 'prepaid' ? 'bg-purple-600 hover:bg-purple-700 shadow-[0_10px_30px_-10px_rgba(147,51,234,0.5)]' : 'bg-white text-gray-900 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <i className={`fa-solid ${paymentMethod === 'prepaid' ? 'fa-bolt animate-pulse' : 'fa-check'}`}></i>
                <span>{paymentMethod === 'prepaid' ? 'Complete Prepaid Order' : 'Confirm COD Order'}</span>
              </div>
              <p className={`text-[10px] uppercase tracking-[0.2em] mt-1 font-bold ${paymentMethod === 'prepaid' ? 'text-purple-200' : 'text-gray-400'}`}>
                1-Click Secure Processing
              </p>
            </button>
          </div>
        </div>

        {/* Footer Trust Section */}
        <div className="p-4 bg-gray-50 flex items-center justify-around border-t">
           <div className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity">
              <i className="fa-solid fa-truck-fast text-lg"></i>
              <span className="text-[8px] font-black uppercase tracking-tighter">Fast Delivery</span>
           </div>
           <div className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity">
              <i className="fa-solid fa-rotate-left text-lg"></i>
              <span className="text-[8px] font-black uppercase tracking-tighter">Easy Returns</span>
           </div>
           <div className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity">
              <i className="fa-solid fa-shield-check text-lg"></i>
              <span className="text-[8px] font-black uppercase tracking-tighter">Safe & Secure</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;
