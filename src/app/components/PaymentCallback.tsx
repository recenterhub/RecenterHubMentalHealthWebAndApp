import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface PaymentCallbackProps {
  session: any;
  onSuccess: () => void;
  onClose: () => void;
}

export function PaymentCallback({ session, onSuccess, onClose }: PaymentCallbackProps) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [message, setMessage] = useState('Verifying your payment...');

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      // Get reference from URL params
      const urlParams = new URLSearchParams(window.location.search);
      const reference = urlParams.get('reference') || localStorage.getItem('paystack_reference');

      if (!reference) {
        setStatus('failed');
        setMessage('Payment reference not found. Please contact support.');
        return;
      }

      // Verify payment with backend
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/verify-payment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ reference }),
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus('success');
        setMessage('Payment successful! Your account has been upgraded to Premium.');
        localStorage.removeItem('paystack_reference');
        
        // Wait 2 seconds before calling success callback
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        setStatus('failed');
        setMessage(result.error || 'Payment verification failed. Please contact support.');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setStatus('failed');
      setMessage('An error occurred while verifying your payment. Please contact support.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8">
        <div className="text-center">
          {status === 'verifying' && (
            <>
              <div className="flex justify-center mb-4">
                <Loader className="w-16 h-16 text-emerald-600 animate-spin" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Verifying Payment</h3>
              <p className="text-gray-600">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="flex justify-center mb-4">
                <CheckCircle className="w-16 h-16 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Successful! 🎉</h3>
              <p className="text-gray-600 mb-4">{message}</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  You now have access to all premium features including unlimited video calls, 
                  AI chatbot, and professional directory.
                </p>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="flex justify-center mb-4">
                <XCircle className="w-16 h-16 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Failed</h3>
              <p className="text-gray-600 mb-4">{message}</p>
              <button
                onClick={onClose}
                className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}