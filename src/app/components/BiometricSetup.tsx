import React, { useState } from 'react';
import { Fingerprint, Scan, Shield, CheckCircle, AlertCircle, Smartphone } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface BiometricSetupProps {
  session: any;
  onComplete: () => void;
  onSkip?: () => void;
}

export function BiometricSetup({ session, onComplete, onSkip }: BiometricSetupProps) {
  const [step, setStep] = useState<'intro' | 'register' | 'success'>('intro');
  const [deviceName, setDeviceName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registeredDevice, setRegisteredDevice] = useState('');

  const checkBiometricSupport = async () => {
    if (!window.PublicKeyCredential) {
      setError('Biometric authentication is not supported on this device or browser.');
      return false;
    }

    try {
      // Check if WebAuthn is available (not blocked by permissions policy)
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!available) {
        setError('This device does not have biometric hardware (fingerprint sensor, Face ID, etc.). Please use a device with built-in biometric authentication.');
        return false;
      }
      return true;
    } catch (err) {
      console.error('Biometric support check error:', err);
      setError('Biometric authentication is blocked in this environment. This feature requires a native browser environment with proper permissions. Please use the desktop or mobile app, or enable MFA instead.');
      return false;
    }
  };

  const registerBiometric = async () => {
    if (!deviceName.trim()) {
      setError('Please enter a device name');
      return;
    }

    if (!checkBiometricSupport()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Get registration options from server
      const optionsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/register-options`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (!optionsResponse.ok) {
        throw new Error('Failed to get registration options');
      }

      const options = await optionsResponse.json();

      // Convert challenge from base64 to Uint8Array
      const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
        challenge: Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0)),
        rp: {
          name: 'RecenterHub',
          id: window.location.hostname,
        },
        user: {
          id: Uint8Array.from(options.userId, (c: string) => c.charCodeAt(0)),
          name: options.email,
          displayName: options.name,
        },
        pubKeyCredParams: [
          {
            alg: -7, // ES256
            type: 'public-key',
          },
          {
            alg: -257, // RS256
            type: 'public-key',
          },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          requireResidentKey: false,
          userVerification: 'required',
        },
        timeout: 60000,
        attestation: 'none',
      };

      // Create credential
      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions,
      }) as PublicKeyCredential;

      if (!credential) {
        throw new Error('Failed to create credential');
      }

      const response = credential.response as AuthenticatorAttestationResponse;

      // Send credential to server
      const registerResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            deviceName,
            credentialId: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
            publicKey: btoa(String.fromCharCode(...new Uint8Array(response.getPublicKey()!))),
            attestationObject: btoa(String.fromCharCode(...new Uint8Array(response.attestationObject))),
            clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(response.clientDataJSON))),
          }),
        }
      );

      if (!registerResponse.ok) {
        throw new Error('Failed to register biometric credential');
      }

      setRegisteredDevice(deviceName);
      setStep('success');
    } catch (err: any) {
      console.error('Biometric registration error:', err);
      if (err.name === 'NotAllowedError') {
        if (err.message?.includes('publickey-credentials-create') || err.message?.includes('Permissions Policy')) {
          setError('Biometric authentication is not available in this environment due to security restrictions. This feature requires a native browser context with proper permissions. Please use two-factor authentication (MFA) instead, or access this app through a native mobile/desktop application.');
        } else {
          setError('Biometric registration was cancelled or timed out. Please try again.');
        }
      } else if (err.name === 'NotSupportedError') {
        setError('Biometric authentication is not supported on this device. Please ensure your device has fingerprint, Face ID, or Windows Hello enabled.');
      } else if (err.name === 'SecurityError') {
        setError('Security error: Biometric authentication requires a secure (HTTPS) connection and proper browser permissions.');
      } else {
        setError(err.message || 'Failed to register biometric authentication. Please try using two-factor authentication (MFA) instead.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        {step === 'intro' && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Fingerprint className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Biometric Login</h2>
                <p className="text-sm text-gray-600">Sign in with your fingerprint or face</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg">
                <Fingerprint className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900 mb-1">Quick & Secure</p>
                  <p className="text-sm text-gray-600">
                    Use your device's fingerprint sensor or Face ID to sign in instantly
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900 mb-1">Passwordless</p>
                  <p className="text-sm text-gray-600">
                    No need to remember passwords - your biometric data never leaves your device
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-emerald-50 rounded-lg">
                <Smartphone className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900 mb-1">Device-Specific</p>
                  <p className="text-sm text-gray-600">
                    Works with Touch ID, Face ID, Windows Hello, and Android biometrics
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              {onSkip && (
                <button
                  onClick={onSkip}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Skip for Now
                </button>
              )}
              <button
                onClick={async () => {
                  const supported = await checkBiometricSupport();
                  if (supported) {
                    setStep('register');
                  }
                }}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
              >
                Set Up Biometric
              </button>
            </div>
          </div>
        )}

        {step === 'register' && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Scan className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Register Your Device</h2>
                <p className="text-sm text-gray-600">Set up biometric authentication</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name
                </label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  placeholder="My iPhone 13"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Give this device a name so you can identify it later
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-sm text-purple-900 font-medium mb-1">Next Step</p>
                <p className="text-sm text-purple-800">
                  When you click "Register", you'll be prompted to use your device's biometric authentication (fingerprint, face, or PIN).
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep('intro')}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
              >
                Back
              </button>
              <button
                onClick={registerBiometric}
                disabled={loading || !deviceName.trim()}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-5 h-5" />
                    Register Device
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">All Set!</h2>
              <p className="text-gray-600">
                Biometric authentication is now enabled for "{registeredDevice}"
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-emerald-900 font-medium mb-1">What's Next?</p>
              <p className="text-sm text-emerald-800">
                You can now use your fingerprint or face to sign in quickly and securely. You can manage your registered devices in your account settings.
              </p>
            </div>

            <button
              onClick={onComplete}
              className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
