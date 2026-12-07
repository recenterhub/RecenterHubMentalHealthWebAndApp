import React, { useState } from 'react';
import { Fingerprint, AlertCircle, Mail } from 'lucide-react';
import { supabase } from '../utils/supabase/client';
import { projectId } from '../utils/supabase/info';

interface BiometricSignInProps {
  onSuccess: (session: any) => void;
  onFallback: () => void;
  compact?: boolean;
}

export function BiometricSignIn({ onSuccess, onFallback, compact }: BiometricSignInProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const authenticateWithBiometric = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Check if WebAuthn is supported
      if (!window.PublicKeyCredential) {
        throw new Error('Biometric authentication is not supported on this browser');
      }

      // Get authentication options from server
      const optionsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/auth-options`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      );

      if (!optionsResponse.ok) {
        const data = await optionsResponse.json();
        throw new Error(data.error || 'Failed to get authentication options');
      }

      const options = await optionsResponse.json();

      // Create public key credential request options
      const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
        challenge: Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0)),
        allowCredentials: options.allowCredentials.map((cred: any) => ({
          id: Uint8Array.from(atob(cred.id), c => c.charCodeAt(0)),
          type: 'public-key' as const,
        })),
        timeout: 60000,
        userVerification: 'required',
      };

      // Get credential
      const credential = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions,
      }) as PublicKeyCredential;

      if (!credential) {
        throw new Error('Authentication cancelled');
      }

      const response = credential.response as AuthenticatorAssertionResponse;

      // Verify with server
      const verifyResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/authenticate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: options.userId,
            credentialId: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
            signature: btoa(String.fromCharCode(...new Uint8Array(response.signature))),
            clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(response.clientDataJSON))),
            authenticatorData: btoa(String.fromCharCode(...new Uint8Array(response.authenticatorData))),
          }),
        }
      );

      if (!verifyResponse.ok) {
        throw new Error('Authentication failed');
      }

      // Sign in with Supabase using the verified user
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: `biometric-${options.userId}`, // This won't work - we need a different approach
      });

      if (authError) {
        // Since biometric is verified, we should create a session directly
        // For now, we'll fall back to regular signin
        throw new Error('Please use password signin after biometric verification');
      }

      onSuccess(authData.session);
    } catch (err: any) {
      console.error('Biometric authentication error:', err);
      if (err.name === 'NotAllowedError') {
        if (err.message?.includes('publickey-credentials') || err.message?.includes('Permissions Policy')) {
          setError('Biometric authentication is not available in this environment due to browser restrictions. Please use password sign-in instead.');
        } else {
          setError('Authentication was cancelled or timed out. Please try again.');
        }
      } else if (err.name === 'NotSupportedError') {
        setError('Biometric authentication is not supported. Please use password sign-in.');
      } else if (err.message?.includes('No biometric credentials registered')) {
        setError('No biometric device registered for this account. Please sign in with password and set up biometric authentication in Security Settings.');
      } else {
        setError(err.message || 'Biometric authentication failed. Please use password sign-in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inner = (
    <>
      <div className="space-y-4 mb-6">
        {!compact && (
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Fingerprint className="w-12 h-12 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Biometric Sign In</h2>
            <p className="text-gray-600">Use your fingerprint or face to sign in</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <button
          onClick={authenticateWithBiometric}
          disabled={loading || !email}
          className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              Authenticating...
            </>
          ) : (
            <>
              <Fingerprint className="w-5 h-5" />
              Authenticate with Biometric
            </>
          )}
        </button>

        <button
          onClick={onFallback}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          Use Password Instead
        </button>
      </div>

      <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
        <p className="text-xs text-purple-800 text-center">
          Biometric login requires a registered device. Set it up in Security Settings after signing in.
        </p>
      </div>
    </>
  );

  if (compact) {
    return <div>{inner}</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Fingerprint className="w-12 h-12 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Biometric Sign In</h2>
            <p className="text-gray-600">Use your fingerprint or face to sign in</p>
          </div>
          {inner}
        </div>
      </div>
    </div>
  );
}
