import React, { useState, useEffect } from 'react';
import { Shield, Smartphone, Fingerprint, Plus, Trash2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { MFASetup } from './MFASetup';
import { BiometricSetup } from './BiometricSetup';
import { projectId } from '../utils/supabase/info';

interface SecuritySettingsProps {
  session: any;
}

export function SecuritySettings({ session }: SecuritySettingsProps) {
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricDevices, setBiometricDevices] = useState<any[]>([]);
  const [showMFASetup, setShowMFASetup] = useState(false);
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(true);

  useEffect(() => {
    checkBiometricAvailability();
    loadSecuritySettings();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      if (!window.PublicKeyCredential) {
        setBiometricAvailable(false);
        return;
      }
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      setBiometricAvailable(available);
    } catch (err) {
      console.log('Biometric not available in this environment');
      setBiometricAvailable(false);
    }
  };

  const loadSecuritySettings = async () => {
    try {
      // Check MFA status (from user profile or dedicated endpoint)
      const mfaResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/mfa/check`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: session.user.id }),
        }
      );

      if (mfaResponse.ok) {
        const mfaData = await mfaResponse.json();
        setMfaEnabled(mfaData.enabled);
      }

      // Load biometric devices
      const devicesResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/devices`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (devicesResponse.ok) {
        const devicesData = await devicesResponse.json();
        setBiometricDevices(devicesData.devices || []);
        setBiometricEnabled(devicesData.devices?.length > 0);
      }
    } catch (error) {
      console.error('Error loading security settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const disableMFA = async () => {
    if (!confirm('Are you sure you want to disable two-factor authentication? This will make your account less secure.')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/mfa/disable`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (response.ok) {
        setMfaEnabled(false);
        alert('Two-factor authentication has been disabled');
      } else {
        throw new Error('Failed to disable MFA');
      }
    } catch (error) {
      console.error('Error disabling MFA:', error);
      alert('Failed to disable two-factor authentication');
    }
  };

  const removeBiometricDevice = async (credentialId: string) => {
    if (!confirm('Are you sure you want to remove this device?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/webauthn/remove-device`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ credentialId }),
        }
      );

      if (response.ok) {
        await loadSecuritySettings();
        alert('Device removed successfully');
      } else {
        throw new Error('Failed to remove device');
      }
    } catch (error) {
      console.error('Error removing device:', error);
      alert('Failed to remove device');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl text-gray-900 mb-2">Security Settings</h1>
        <p className="text-gray-600">
          Manage your account security and authentication methods
        </p>
      </div>

      {/* Security Score */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg p-6 mb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-1">Security Score</h2>
            <p className="text-emerald-50 text-sm">Based on enabled security features</p>
          </div>
          <div className="text-center">
            <div className="text-5xl font-bold">
              {biometricAvailable
                ? (mfaEnabled && biometricEnabled) ? '100' : mfaEnabled || biometricEnabled ? '50' : '0'
                : mfaEnabled ? '100' : '0'
              }%
            </div>
            {!biometricAvailable && (
              <p className="text-xs text-emerald-100 mt-1">Score based on available features</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-lg ${mfaEnabled ? 'bg-white/20' : 'bg-white/10'}`}>
            <div className="flex items-center gap-2 mb-1">
              {mfaEnabled ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              <span className="font-medium">Two-Factor Auth</span>
            </div>
            <p className="text-sm text-emerald-50">{mfaEnabled ? 'Enabled' : 'Not enabled'}</p>
          </div>

          {biometricAvailable && (
            <div className={`p-4 rounded-lg ${biometricEnabled ? 'bg-white/20' : 'bg-white/10'}`}>
              <div className="flex items-center gap-2 mb-1">
                {biometricEnabled ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
                <span className="font-medium">Biometric Login</span>
              </div>
              <p className="text-sm text-emerald-50">{biometricEnabled ? `${biometricDevices.length} device(s)` : 'Not enabled'}</p>
            </div>
          )}
          {!biometricAvailable && (
            <div className="p-4 rounded-lg bg-white/10 opacity-60">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-medium">Biometric Login</span>
              </div>
              <p className="text-sm text-emerald-50">Not available</p>
            </div>
          )}
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-600">
                Add an extra layer of security with time-based one-time passwords (TOTP)
              </p>
              {mfaEnabled && (
                <div className="mt-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">Enabled</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {mfaEnabled ? (
          <div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-emerald-900">
                Two-factor authentication is protecting your account. You'll be asked for a code from your authenticator app each time you sign in.
              </p>
            </div>
            <button
              onClick={disableMFA}
              className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors font-medium"
            >
              Disable Two-Factor Authentication
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowMFASetup(true)}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Enable Two-Factor Authentication
          </button>
        )}
      </div>

      {/* Biometric Authentication */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Fingerprint className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">Biometric Login</h3>
              <p className="text-sm text-gray-600">
                Use your fingerprint, face, or device PIN for quick and secure access
              </p>
              {biometricEnabled && (
                <div className="mt-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">
                    {biometricDevices.length} registered device(s)
                  </span>
                </div>
              )}
              {!biometricAvailable && (
                <div className="mt-2 flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-amber-600 font-medium">
                    Not available in this environment
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {!biometricAvailable && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900 mb-1">Biometric Not Available</p>
                <p className="text-sm text-amber-800">
                  Biometric authentication is not available in this browser environment due to security restrictions.
                  This feature requires:
                </p>
                <ul className="text-sm text-amber-800 mt-2 ml-4 space-y-1">
                  <li>• A native browser (not embedded/iframe)</li>
                  <li>• Device with biometric hardware (fingerprint, Face ID, Windows Hello)</li>
                  <li>• Secure HTTPS connection</li>
                  <li>• Proper browser permissions</li>
                </ul>
                <p className="text-sm text-amber-800 mt-2">
                  <strong>Alternative:</strong> Use Two-Factor Authentication (MFA) for enhanced security.
                </p>
              </div>
            </div>
          </div>
        )}

        {biometricDevices.length > 0 && (
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Registered Devices</h4>
            <div className="space-y-3">
              {biometricDevices.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{device.deviceName}</p>
                      <p className="text-sm text-gray-600">
                        Added {formatDate(device.createdAt)}
                        {device.lastUsed && ` • Last used ${formatDate(device.lastUsed)}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeBiometricDevice(device.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => setShowBiometricSetup(true)}
          disabled={!biometricAvailable}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          {biometricAvailable ? 'Add Biometric Device' : 'Biometric Not Available'}
        </button>
      </div>

      {/* Recommendations */}
      {!mfaEnabled && (
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900 mb-1">Security Recommendation</p>
              <p className="text-sm text-amber-800">
                {biometricAvailable
                  ? 'For maximum security, we recommend enabling both two-factor authentication and biometric login. This provides multiple layers of protection for your sensitive health information.'
                  : 'We strongly recommend enabling two-factor authentication (MFA) to add an extra layer of security to your account and protect your sensitive health information.'}
              </p>
            </div>
          </div>
        </div>
      )}
      {mfaEnabled && biometricAvailable && !biometricEnabled && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <Fingerprint className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Enable Biometric Login</p>
              <p className="text-sm text-blue-800">
                You can add biometric login for faster and more convenient access while maintaining the security of two-factor authentication.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showMFASetup && (
        <MFASetup
          session={session}
          onComplete={() => {
            setShowMFASetup(false);
            loadSecuritySettings();
          }}
          onSkip={() => setShowMFASetup(false)}
        />
      )}

      {showBiometricSetup && (
        <BiometricSetup
          session={session}
          onComplete={() => {
            setShowBiometricSetup(false);
            loadSecuritySettings();
          }}
          onSkip={() => setShowBiometricSetup(false)}
        />
      )}
    </div>
  );
}
