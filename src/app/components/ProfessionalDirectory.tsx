import React, { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { Search, MapPin, Star, Clock, Award, Mail, Phone, Lock, Calendar } from 'lucide-react';
import { PremiumModal } from './PremiumModal';

interface ProfessionalDirectoryProps {
  session: any;
}

export function ProfessionalDirectory({ session }: ProfessionalDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfessional, setSelectedProfessional] = useState<any>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/profile`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
        setIsPremium(data?.user?.isPremium || false);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const professionals = [
    // Nigeria Professionals
    { id: 1, name: 'Dr. Amara Okafor', specialty: 'Clinical Psychologist', country: 'Nigeria', city: 'Lagos', experience: 15, rating: 4.9, reviews: 234, languages: ['English', 'Igbo'], price: '₦25,000/session', email: 'amara.okafor@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 9AM-5PM', bio: 'Specialized in trauma recovery and PTSD treatment with over 15 years of experience.' },
    { id: 2, name: 'Dr. Oluwaseun Adeyemi', specialty: 'Psychiatrist', country: 'Nigeria', city: 'Abuja', experience: 12, rating: 4.8, reviews: 189, languages: ['English', 'Yoruba'], price: '₦35,000/session', email: 'oluwaseun.adeyemi@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Sat 8AM-6PM', bio: 'Board-certified psychiatrist specializing in depression and anxiety disorders.' },
    { id: 3, name: 'Dr. Chioma Nwosu', specialty: 'Family Therapist', country: 'Nigeria', city: 'Port Harcourt', experience: 10, rating: 4.9, reviews: 156, languages: ['English', 'Igbo'], price: '₦22,000/session', email: 'chioma.nwosu@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Tue-Sat 10AM-7PM', bio: 'Expert in marriage counseling and family dynamics.' },
    { id: 4, name: 'Dr. Ibrahim Musa', specialty: 'Addiction Counselor', country: 'Nigeria', city: 'Kano', experience: 8, rating: 4.7, reviews: 98, languages: ['English', 'Hausa'], price: '₦20,000/session', email: 'ibrahim.musa@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 12PM-8PM', bio: 'Specialized in substance abuse and addiction recovery programs.' },
    { id: 5, name: 'Dr. Folake Bakare', specialty: 'Child Psychologist', country: 'Nigeria', city: 'Ibadan', experience: 11, rating: 4.9, reviews: 203, languages: ['English', 'Yoruba'], price: '₦28,000/session', email: 'folake.bakare@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 9AM-4PM', bio: 'Passionate about helping children overcome behavioral and emotional challenges.' },
    { id: 6, name: 'Dr. Emeka Okonkwo', specialty: 'Mental Health Advisor', country: 'Nigeria', city: 'Enugu', experience: 7, rating: 4.6, reviews: 87, languages: ['English', 'Igbo'], price: '₦18,000/session', email: 'emeka.okonkwo@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 1PM-9PM', bio: 'Helping individuals navigate stress, anxiety, and workplace mental health.' },
    { id: 7, name: 'Dr. Aisha Mohammed', specialty: 'Trauma Specialist', country: 'Nigeria', city: 'Lagos', experience: 13, rating: 4.8, reviews: 167, languages: ['English', 'Hausa'], price: '₦30,000/session', email: 'aisha.mohammed@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Tue-Sat 10AM-6PM', bio: 'EMDR certified therapist specializing in trauma and PTSD recovery.' },
    { id: 8, name: 'Dr. Chukwudi Eze', specialty: 'Couples Therapist', country: 'Nigeria', city: 'Owerri', experience: 9, rating: 4.7, reviews: 134, languages: ['English', 'Igbo'], price: '₦25,000/session', email: 'chukwudi.eze@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Wed-Sun 11AM-7PM', bio: 'Expert in relationship counseling and conflict resolution.' },
    { id: 9, name: 'Dr. Ngozi Okoro', specialty: 'Clinical Psychologist', country: 'Nigeria', city: 'Calabar', experience: 14, rating: 4.9, reviews: 198, languages: ['English', 'Efik'], price: '₦28,000/session', email: 'ngozi.okoro@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 8AM-5PM', bio: 'Specialized in cognitive behavioral therapy for depression and anxiety.' },
    { id: 10, name: 'Dr. Yusuf Bello', specialty: 'Adolescent Counselor', country: 'Nigeria', city: 'Jos', experience: 6, rating: 4.5, reviews: 72, languages: ['English', 'Hausa'], price: '₦20,000/session', email: 'yusuf.bello@recenterhub.com', phone: '+234-xxx-xxxx', availability: 'Mon-Fri 2PM-8PM', bio: 'Dedicated to helping teenagers navigate mental health challenges.' },

  ];

  const filteredProfessionals = professionals.filter((prof) => {
    const matchesSearch = prof.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prof.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prof.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleViewDetails = (prof: any) => {
    if (!isPremium) {
      setShowPremiumModal(true);
      return;
    }
    setSelectedProfessional(prof);
    setBookingConfirmed(false);
    setBookingDate('');
    setBookingTime('');
  };

  const handleBooking = () => {
    if (!bookingDate || !bookingTime || !selectedProfessional) return;
    const bookings = JSON.parse(localStorage.getItem('recenterhub_bookings') || '[]');
    bookings.push({
      id: Date.now(),
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.name,
      date: bookingDate,
      time: bookingTime,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem('recenterhub_bookings', JSON.stringify(bookings));
    setBookingConfirmed(true);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl text-gray-900 mb-2">Professional Directory</h1>
        <p className="text-gray-600">
          Find licensed mental health professionals practising across Nigeria
        </p>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, specialty, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Showing {filteredProfessionals.length} {filteredProfessionals.length === 1 ? 'professional' : 'professionals'}
          {' in Nigeria'}
        </p>
      </div>

      {/* Professionals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredProfessionals.map((prof) => (
          <div
            key={prof.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-1">{prof.name}</h3>
                <p className="text-sm text-indigo-600 mb-2">{prof.specialty}</p>
                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                  <MapPin className="w-4 h-4" />
                  <span>{prof.city}, {prof.country}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Award className="w-4 h-4" />
                  <span>{prof.experience} years experience</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(prof.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {prof.rating} ({prof.reviews} reviews)
              </span>
            </div>

            <div className="border-t pt-4 mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">Languages:</span>
                <span className="text-gray-900">{prof.languages.join(', ')}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Price:</span>
                <span className="text-gray-900">{prof.price}</span>
              </div>
            </div>

            <button
              onClick={() => handleViewDetails(prof)}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2"
            >
              {isPremium ? (
                <>
                  <span>View Full Profile</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Unlock Details</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {filteredProfessionals.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No professionals found matching your criteria</p>
        </div>
      )}

      {/* Premium Modal */}
      {showPremiumModal && (
        <PremiumModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          session={session}
          onUpgradeSuccess={() => {
            setShowPremiumModal(false);
            fetchUserProfile();
          }}
        />
      )}

      {/* Professional Details Modal */}
      {selectedProfessional && isPremium && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-gray-900 mb-2">{selectedProfessional.name}</h2>
                  <p className="text-lg text-indigo-600 mb-2">{selectedProfessional.specialty}</p>
                  <div className="flex items-center space-x-2 text-gray-600 mb-2">
                    <MapPin className="w-5 h-5" />
                    <span>{selectedProfessional.city}, {selectedProfessional.country}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProfessional(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600">{selectedProfessional.bio}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-gray-600 mb-1">
                      <Award className="w-5 h-5" />
                      <span className="text-sm">Experience</span>
                    </div>
                    <p className="text-lg text-gray-900">{selectedProfessional.experience} years</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-gray-600 mb-1">
                      <Star className="w-5 h-5" />
                      <span className="text-sm">Rating</span>
                    </div>
                    <p className="text-lg text-gray-900">{selectedProfessional.rating}/5.0</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg text-gray-900 mb-3">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Mail className="w-5 h-5" />
                      <a href={`mailto:${selectedProfessional.email}`} className="text-indigo-600 hover:underline">
                        {selectedProfessional.email}
                      </a>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Phone className="w-5 h-5" />
                      <a href={`tel:${selectedProfessional.phone}`} className="text-indigo-600 hover:underline">
                        {selectedProfessional.phone}
                      </a>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Clock className="w-5 h-5" />
                      <span>{selectedProfessional.availability}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg text-gray-900 mb-2">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProfessional.languages.map((lang: string, idx: number) => (
                      <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Session Price</p>
                      <p className="text-2xl text-gray-900">{selectedProfessional.price}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingDate}
                      onChange={(event) => setBookingDate(event.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      aria-label="Appointment date"
                    />
                    <select
                      value={bookingTime}
                      onChange={(event) => setBookingTime(event.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      aria-label="Appointment time"
                    >
                      <option value="">Select a time</option>
                      <option value="09:00">9:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="16:00">4:00 PM</option>
                    </select>
                  </div>
                  <button
                    onClick={handleBooking}
                    disabled={!bookingDate || !bookingTime}
                    className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      <Calendar className="w-5 h-5" />
                    <span>Request Session</span>
                  </button>
                  {bookingConfirmed && (
                    <p className="mt-3 text-sm text-emerald-700 text-center bg-emerald-50 rounded-lg p-3">
                      Your session request has been saved. The provider will contact you to confirm.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
