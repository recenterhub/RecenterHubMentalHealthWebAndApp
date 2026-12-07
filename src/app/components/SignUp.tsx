import React, { useState } from 'react';
import { Brain, Shield, Lock, Mail, User, FileText, Award, MapPin, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

interface SignUpProps {
  onSignUp: (userData: any) => void;
  onSwitchToSignIn: () => void;
}

export function SignUp({ onSignUp, onSwitchToSignIn }: SignUpProps) {
  const [userType, setUserType] = useState<'user' | 'professional'>('user');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: 'Nigeria',
  });

  const [professionalData, setProfessionalData] = useState({
    expertise: '',
    yearsOfExperience: '',
    certifyingOrganization: '',
    licenseNumber: '',
    country: 'Nigeria',
    certificates: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    const userData: any = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      isProfessional: userType === 'professional',
      country: userType === 'professional' ? professionalData.country : formData.country,
    };

    if (userType === 'professional') {
      userData.professionalDetails = professionalData;
    }

    onSignUp(userData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold text-gray-900">RecenterHub</span>
              <p className="text-sm text-gray-600">Professional Mental Health Care</p>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Create Your Account</h1>
          <p className="text-lg text-gray-600">Join thousands on their mental wellness journey</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 lg:p-10">
          {/* User Type Selection */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setUserType('user')}
                className={`relative p-6 rounded-xl border-2 transition-all ${
                  userType === 'user'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                    userType === 'user' ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}>
                    <User className={`w-6 h-6 ${userType === 'user' ? 'text-emerald-600' : 'text-gray-500'}`} />
                  </div>
                  <h3 className={`font-semibold mb-1 ${userType === 'user' ? 'text-emerald-700' : 'text-gray-900'}`}>
                    Patient/User
                  </h3>
                  <p className="text-sm text-gray-600">Seeking mental health support</p>
                </div>
                {userType === 'user' && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="w-6 h-6 text-emerald-600 fill-emerald-600" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setUserType('professional')}
                className={`relative p-6 rounded-xl border-2 transition-all ${
                  userType === 'professional'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                    userType === 'professional' ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}>
                    <Award className={`w-6 h-6 ${userType === 'professional' ? 'text-emerald-600' : 'text-gray-500'}`} />
                  </div>
                  <h3 className={`font-semibold mb-1 ${userType === 'professional' ? 'text-emerald-700' : 'text-gray-900'}`}>
                    Professional
                  </h3>
                  <p className="text-sm text-gray-600">Licensed therapist/counselor</p>
                </div>
                {userType === 'professional' && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="w-6 h-6 text-emerald-600 fill-emerald-600" />
                  </div>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-900 pb-3 border-b border-gray-200">
                Basic Information
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                    placeholder="John Doe"
                  />
                </div>
              </div>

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
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      minLength={6}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              {userType === 'user' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Country
                    </div>
                  </label>
                  <div className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-900">
                    🇳🇬 Nigeria
                  </div>
                </div>
              )}
            </div>

            {/* Professional-specific fields */}
            {userType === 'professional' && (
              <div className="space-y-5 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Professional Credentials</h3>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Area of Expertise
                  </label>
                  <input
                    type="text"
                    value={professionalData.expertise}
                    onChange={(e) => setProfessionalData({ ...professionalData, expertise: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                    placeholder="e.g., Clinical Psychology, Psychiatry, Counseling"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      value={professionalData.yearsOfExperience}
                      onChange={(e) => setProfessionalData({ ...professionalData, yearsOfExperience: e.target.value })}
                      required
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                      placeholder="5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Number
                    </label>
                    <input
                      type="text"
                      value={professionalData.licenseNumber}
                      onChange={(e) => setProfessionalData({ ...professionalData, licenseNumber: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                      placeholder="LIC-12345"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certifying Organization
                  </label>
                  <input
                    type="text"
                    value={professionalData.certifyingOrganization}
                    onChange={(e) => setProfessionalData({ ...professionalData, certifyingOrganization: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                    placeholder="e.g., Nigerian Council of Psychologists"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Country of Practice
                    </div>
                  </label>
                  <div className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-900">
                    🇳🇬 Nigeria
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Certificates & Credentials
                    </div>
                  </label>
                  <textarea
                    value={professionalData.certificates}
                    onChange={(e) => setProfessionalData({ ...professionalData, certificates: e.target.value })}
                    required
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none transition-colors"
                    placeholder="List your certificates, credentials, and relevant qualifications..."
                  />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-900">Verification Required</p>
                      <p className="text-sm text-amber-800 mt-1">Creating an account opens a demo workspace. It does not verify your credentials or grant access to real patient records.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Terms and Conditions */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  className="mt-1 w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">
                  I agree to RecenterHub's{' '}
                  <a href="#" className="text-emerald-600 hover:text-emerald-700 font-medium">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className="text-emerald-600 hover:text-emerald-700 font-medium">Privacy Policy</a>.
                  I understand that my information will be handled in accordance with HIPAA regulations.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 text-white py-4 rounded-lg hover:bg-emerald-700 transition-colors font-semibold text-base flex items-center justify-center gap-2 shadow-sm"
            >
              Create Account
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <button
                onClick={onSwitchToSignIn}
                className="text-emerald-600 hover:text-emerald-700 font-semibold"
              >
                Sign In
              </button>
            </p>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2 text-xs text-gray-500 justify-center">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>HIPAA Compliant & SSL Secured</span>
            </div>
          </div>
        </div>

        {/* Crisis Banner */}
        <div className="mt-6 bg-rose-50 border border-rose-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-rose-900">In Crisis?</p>
              <p className="text-sm text-rose-700">If you're experiencing a mental health emergency, please call emergency services or your local crisis hotline immediately.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
