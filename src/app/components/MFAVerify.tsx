import React, { useState } from 'react';
import { Shield, Key, AlertCircle, ArrowLeft } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface MFAVerifyProps {
  userId: string;
  onVerified: () => void;
  onCancel: () => void;
}

export function MFAVerify({ userId, onVerified, onCancel }: MFAVerifyProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isBackupCode, setIsBackupCode] = useState(false);

  const verifyCode = async () => {
    if (!code || code.length < 6) {
      setError('Please enter a valid code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/mfa/login-verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId,
            code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid verification code');
      }

      if (data.usedBackupCode) {
        alert('Backup code used successfully. Please set up MFA again from your account settings.');
      }

      onVerified();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      verifyCode();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Two-Factor Authentication</h2>
              <p className="text-sm text-gray-600">Enter your verification code</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <p className="text-sm text-gray-600">
              {isBackupCode
                ? 'Enter one of your 8-digit backup codes'
                : 'Enter the 6-digit code from your authenticator app'
              }
            </p>

            <input
              type="text"
              inputMode="numeric"
              maxLength={isBackupCode ? 8 : 6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              onKeyPress={handleKeyPress}
              autoFocus
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-center text-2xl font-mono tracking-widest"
              placeholder={isBackupCode ? '00000000' : '000000'}
            />

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              onClick={() => setIsBackupCode(!isBackupCode)}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              {isBackupCode ? 'Use authenticator code' : 'Use backup code instead'}
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={verifyCode}
              disabled={loading || code.length < (isBackupCode ? 8 : 6)}
              className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  Verifying...
                </>
              ) : (
                <>
                  <Key className="w-5 h-5" />
                  Verify
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
