import React, { useState } from 'react';
import { X, Check, CreditCard, Lock } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: any;
  onUpgradeSuccess: () => void;
}

export function PremiumModal({ isOpen, onClose, session, onUpgradeSuccess }: PremiumModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [processing, setProcessing] = useState(false);
  const pricing = { currency: 'NGN', symbol: '₦', monthly: 15000, yearly: 150000 };

  if (!isOpen) return null;

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Initialize Paystack payment
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/initialize-payment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            plan: selectedPlan,
            currency: pricing.currency,
            country: 'Nigeria',
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error('Payment initialization error:', result);
        
        // Provide helpful error messages
        let errorMessage = result.error || 'Failed to initialize payment. Please try again.';
        
        // Check for specific error types
        if (result.hint) {
          errorMessage = `${errorMessage}\n\n${result.hint}`;
        }
        
        alert(errorMessage);
        setProcessing(false);
        return;
      }

      // Redirect to Paystack payment page
      if (result.authorization_url) {
        // Store reference in localStorage for verification after redirect
        localStorage.setItem('paystack_reference', result.reference);
        window.location.href = result.authorization_url;
      } else {
        alert('Failed to get payment URL. Please try again.');
        setProcessing(false);
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  const monthlyPrice = selectedPlan === 'monthly' ? pricing.monthly : pricing.yearly;
  const savings = Math.round(((pricing.monthly * 12 - pricing.yearly) / (pricing.monthly * 12)) * 100);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Upgrade to Premium</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Premium Benefits */}
          <div className="bg-gradient-to-r from-emerald-50 to-purple-50 rounded-xl p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Premium Benefits</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BenefitItem text="Access full professional contact details" />
              <BenefitItem text="Unlimited video & audio calls" />
              <BenefitItem text="Unlimited AI chatbot messages" />
              <BenefitItem text="Direct messaging with therapists" />
              <BenefitItem text="Priority booking slots" />
              <BenefitItem text="Download all books and resources" />
              <BenefitItem text="Ad-free experience" />
              <BenefitItem text="Advanced progress analytics" />
              <BenefitItem text="Exclusive content library" />
              <BenefitItem text="24/7 priority support" />
            </div>
          </div>

          {/* Pricing Plans */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <PlanCard
              selected={selectedPlan === 'monthly'}
              onClick={() => setSelectedPlan('monthly')}
              title="Monthly Plan"
              price={`${pricing.symbol}${pricing.monthly.toLocaleString()}`}
              period="per month"
              features={[
                'All premium features',
                'Cancel anytime',
                'Immediate access',
              ]}
            />
            <PlanCard
              selected={selectedPlan === 'yearly'}
              onClick={() => setSelectedPlan('yearly')}
              title="Yearly Plan"
              price={`${pricing.symbol}${pricing.yearly.toLocaleString()}`}
              period="per year"
              badge={`Save ${savings}%`}
              features={[
                'All premium features',
                `${Math.floor(savings / 10)} months free`,
                'Best value',
              ]}
            />
          </div>

          {/* Payment Information */}
          <div className="bg-gray-50 rounded-xl p-6 border-2 border-emerald-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-gray-900">Secure Payment via Paystack</h3>
              </div>
              <Lock className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Plan:</span>
                <span className="text-sm font-semibold text-gray-900">
                  {selectedPlan === 'monthly' ? 'Monthly' : 'Yearly'} Premium
                </span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Country:</span>
                <span className="text-sm font-semibold text-gray-900">Nigeria</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-sm font-bold text-gray-900">Total Amount:</span>
                <span className="text-xl font-bold text-emerald-600">
                  {pricing.symbol}{monthlyPrice.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handlePayment}
              disabled={processing}
              className="w-full px-6 py-4 bg-gradient-to-r from-emerald-600 to-purple-600 text-white rounded-lg font-semibold hover:from-emerald-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {processing ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </span>
              ) : (
                `Proceed to Secure Payment`
              )}
            </button>

            <div className="mt-4 space-y-2">
              <p className="text-xs text-gray-600 text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" />
                Secure payment processing powered by Paystack
              </p>
              <p className="text-xs text-gray-500 text-center">
                You'll be redirected to a secure payment page to complete your purchase
              </p>
              <p className="text-xs text-gray-500 text-center">
                Accepted: Credit Card, Debit Card, Bank Transfer, USSD, Mobile Money
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BenefitItem({ text }: { text: string }) {
  return (
    <div className="flex items-center space-x-2">
      <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  );
}

function PlanCard({
  selected,
  onClick,
  title,
  price,
  period,
  features,
  badge,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  price: string;
  period: string;
  features: string[];
  badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left p-6 rounded-xl border-2 transition-all ${
        selected
          ? 'border-indigo-600 bg-indigo-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      {badge && (
        <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full mb-3">
          {badge}
        </span>
      )}
      <h3 className="text-lg text-gray-900 mb-2">{title}</h3>
      <div className="mb-4">
        <span className="text-3xl text-gray-900">{price}</span>
        <span className="text-sm text-gray-600"> {period}</span>
      </div>
      <ul className="space-y-2">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-center space-x-2 text-sm text-gray-700">
            <Check className="w-4 h-4 text-indigo-600" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </button>
  );
}
