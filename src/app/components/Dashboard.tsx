import React, { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { Camera, TrendingUp, Book, Heart, FileText, Award, Calendar, Activity, User, CheckCircle, ArrowRight, Brain, Clock } from 'lucide-react';

interface DashboardProps {
  userProfile: any;
  session: any;
  onNavigate: (view: string) => void;
}

export function Dashboard({ userProfile, session, onNavigate }: DashboardProps) {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dailyCheckIn, setDailyCheckIn] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recenterhub_daily_checkin') || 'null') || { mood: 3, stress: 3, energy: 3, date: '' };
    } catch {
      return { mood: 3, stress: 3, energy: 3, date: '' };
    }
  });

  const isProfessional = userProfile?.user?.userType === 'professional';
  const assessment = userProfile?.assessment;

  // Fetch profile image separately to avoid large main-profile payloads
  useEffect(() => {
    if (!session?.access_token) return;
    const controller = new AbortController();
    fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6291effd/profile/image`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
      signal: controller.signal,
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.profileImage) setProfileImage(data.profileImage); })
      .catch(err => { if (err.name !== 'AbortError') console.error('Error fetching profile image:', err); });
    return () => controller.abort();
  }, [session?.access_token]);

  // Calculate user progress metrics
  const hasCompletedAssessment = !!assessment;
  const assessmentProgress = hasCompletedAssessment ? 100 : 0;
  
  // Mock data - in a real app, this would come from the backend
  const userStats = {
    booksRead: userProfile?.stats?.booksRead || 0,
    sleepConsistency: userProfile?.stats?.sleepConsistency || 0,
    exercisesCompleted: userProfile?.stats?.exercisesCompleted || 0,
    daysActive: userProfile?.stats?.daysActive || 0,
  };

  const screeningResult = assessment?.phq9Severity || assessment?.previousDiagnoses || 'Not assessed yet';
  const membershipType = isProfessional ? 'Professional' : 'Patient';

  const saveDailyCheckIn = () => {
    const entry = { ...dailyCheckIn, date: new Date().toISOString() };
    setDailyCheckIn(entry);
    localStorage.setItem('recenterhub_daily_checkin', JSON.stringify(entry));
    const history = JSON.parse(localStorage.getItem('recenterhub_daily_checkin_history') || '[]');
    localStorage.setItem('recenterhub_daily_checkin_history', JSON.stringify([entry, ...history].slice(0, 90)));
  };

  const checkInRecommendation =
    dailyCheckIn.stress >= 4 ? 'Try a breathing exercise and consider speaking with a professional.' :
    dailyCheckIn.mood <= 2 ? 'Choose one gentle activity and reach out to someone you trust today.' :
    dailyCheckIn.energy <= 2 ? 'Keep today simple: hydrate, eat, rest, and take one small step.' :
    'Your check-in looks steady. Keep building on the routines that support you.';
  
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const MAX_SIZE = 200;
          const scale = Math.min(MAX_SIZE / img.width, MAX_SIZE / img.height, 1);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = reject;
        img.src = e.target!.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const base64Image = await compressImage(file);
      setProfileImage(base64Image);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ profileImage: base64Image }),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        console.error('Failed to save profile image:', data.error || response.status);
      }
    } catch (error) {
      console.error('Error saving profile image:', error);
    } finally {
      setUploading(false);
    }
  };

  const overallProgress = Math.round((
    (hasCompletedAssessment ? 25 : 0) +
    (userStats.booksRead > 0 ? 15 : 0) +
    (userStats.exercisesCompleted > 0 ? 20 : 0) +
    (userStats.sleepConsistency > 50 ? 20 : 0) +
    (userStats.daysActive > 7 ? 20 : 0)
  ));

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {userProfile?.user?.name?.split(' ')[0] || 'User'}</h1>
        <p className="text-gray-600">Here's your mental health journey overview</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            {/* Profile Image */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative group mb-4">
                <div className="w-28 h-28 rounded-full overflow-hidden bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-700 text-3xl font-bold border-4 border-white shadow-lg">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span>{userProfile?.user?.name?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-700 transition-colors shadow-md border-2 border-white">
                  <Camera className="w-4 h-4 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              
              <h2 className="text-xl font-bold text-gray-900 mb-1">{userProfile?.user?.name || 'User'}</h2>
              <p className="text-sm text-gray-600 mb-4">{userProfile?.user?.email}</p>
              
              {/* Membership Badge */}
              <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-50 rounded-full border border-emerald-200">
                <Award className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">{membershipType}</span>
              </div>
            </div>

            {/* Profile Details */}
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <ProfileDetail
                icon={<Calendar className="w-5 h-5 text-emerald-600" />}
                label="Member Since"
                value={new Date(userProfile?.user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              />
              
              {assessment && (
                <>
                  <ProfileDetail
                    icon={<User className="w-5 h-5 text-purple-600" />}
                    label="Age"
                    value={assessment.age || 'Not provided'}
                  />
                  <ProfileDetail
                    icon={<Activity className="w-5 h-5 text-rose-600" />}
                    label="Gender"
                    value={assessment.gender || 'Not provided'}
                  />
                </>
              )}

              {isProfessional && (
                <>
                  <ProfileDetail
                    icon={<Brain className="w-5 h-5 text-emerald-600" />}
                    label="Expertise"
                    value={userProfile?.professional?.expertise || 'Not specified'}
                  />
                  <ProfileDetail
                    icon={<Clock className="w-5 h-5 text-purple-600" />}
                    label="Experience"
                    value={`${userProfile?.professional?.yearsOfExperience || 0} years`}
                  />
                </>
              )}
            </div>

            <button
              onClick={() => onNavigate('assessment')}
              className="w-full mt-6 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold flex items-center justify-center gap-2"
            >
              {hasCompletedAssessment ? 'Update Screening' : 'Complete Screening'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column - Progress & Stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Daily check-in</h2>
                <p className="text-sm text-gray-600 mt-1">Rate how you feel from 1 (low) to 5 (high).</p>
              </div>
              {dailyCheckIn.date && <span className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">Saved today</span>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {(['mood', 'stress', 'energy'] as const).map((metric) => (
                <div key={metric}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">{metric}</span>
                    <span className="text-sm font-bold text-indigo-700">{dailyCheckIn[metric]}/5</span>
                  </div>
                  <input type="range" min="1" max="5" value={dailyCheckIn[metric]} onChange={(event) => setDailyCheckIn({ ...dailyCheckIn, [metric]: Number(event.target.value), date: '' })} className="w-full accent-indigo-600" aria-label={`${metric} rating`} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-indigo-50 rounded-lg p-4">
              <p className="text-sm text-indigo-900">{checkInRecommendation}</p>
              <button onClick={saveDailyCheckIn} className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 whitespace-nowrap">Save check-in</button>
            </div>
          </div>

          {/* Overall Progress */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-6 text-white shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold mb-1">Your Progress</h3>
                <p className="text-emerald-100">Keep up the excellent work!</p>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold">{overallProgress}%</div>
                <p className="text-sm text-emerald-100">Complete</p>
              </div>
            </div>
            <div className="w-full bg-emerald-400/40 rounded-full h-3">
              <div
                className="bg-white h-3 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<Book className="w-6 h-6" />}
              label="Resources Read"
              value={userStats.booksRead}
              color="emerald"
              onClick={() => onNavigate('resources')}
            />
            <StatCard
              icon={<Heart className="w-6 h-6" />}
              label="Wellness Score"
              value={`${userStats.sleepConsistency}%`}
              color="rose"
              onClick={() => onNavigate('resources-health')}
            />
            <StatCard
              icon={<Activity className="w-6 h-6" />}
              label="Exercises Done"
              value={userStats.exercisesCompleted}
              color="purple"
              onClick={() => onNavigate('resources')}
            />
            <StatCard
              icon={<Calendar className="w-6 h-6" />}
              label="Days Active"
              value={userStats.daysActive}
              color="emerald"
              onClick={() => {}}
            />
          </div>

          {/* Assessment Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              Wellness Insights Overview
            </h3>
            
            {hasCompletedAssessment ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Current Symptoms</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {assessment?.currentSymptoms?.map((symptom: string, idx: number) => (
                      <span key={idx} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm rounded-full font-medium border border-emerald-200">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Screening Results</span>
                  </div>
                  <p className="text-gray-900">{screeningResult}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Wellness Goals</span>
                  </div>
                  <p className="text-gray-900">{assessment?.therapyGoals || 'Not specified'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1">Sleep Quality</p>
                    <p className="text-sm text-gray-900 capitalize">{assessment?.sleepQuality || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1">Exercise Frequency</p>
                    <p className="text-sm text-gray-900 capitalize">{assessment?.exerciseFrequency || 'N/A'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Complete your screening to get personalised wellness insights and recommended care pathways</p>
                <button
                  onClick={() => onNavigate('assessment')}
                  className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold inline-flex items-center gap-2"
                >
                  Start Screening
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Recent Activity
              </h3>
            </div>
            
            <div className="space-y-3">
              {hasCompletedAssessment && (
                <ActivityItem
                  icon="✅"
                  title="Completed Assessment"
                  time={new Date(assessment.completedAt).toLocaleDateString()}
                  color="emerald"
                />
              )}
              <ActivityItem
                icon="🎯"
                title="Joined RecenterHub"
                time={new Date(userProfile?.user?.createdAt || Date.now()).toLocaleDateString()}
                color="purple"
              />
              {userStats.booksRead > 0 && (
                <ActivityItem
                  icon="📚"
                  title={`Read ${userStats.booksRead} resource${userStats.booksRead !== 1 ? 's' : ''}`}
                  time="This month"
                  color="emerald"
                />
              )}
              {userStats.exercisesCompleted === 0 && (
                <ActivityItem
                  icon="💡"
                  title="Start your first wellness exercise"
                  time="Get started today"
                  action={() => onNavigate('resources')}
                  color="rose"
                />
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ActionCard
              icon="👨‍⚕️"
              title="Find a Therapist"
              description="Connect with licensed mental health professionals"
              onClick={() => onNavigate('contacts-professionals')}
              color="emerald"
            />
            <ActionCard
              icon="🆘"
              title="Emergency Support"
              description="Access crisis helplines and immediate assistance"
              onClick={() => onNavigate('contacts-emergency')}
              color="rose"
              urgent
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileDetail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center space-x-3">
      <div className="flex-shrink-0">{icon}</div>
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="text-sm text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  color,
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number;
  color: 'emerald' | 'purple' | 'rose';
  onClick: () => void;
}) {
  const colorClasses = {
    emerald: 'bg-emerald-100 text-emerald-700',
    purple: 'bg-purple-100 text-purple-700',
    rose: 'bg-rose-100 text-rose-700'
  };

  const hoverClasses = {
    emerald: 'hover:border-emerald-300',
    purple: 'hover:border-purple-300',
    rose: 'hover:border-rose-300'
  };

  return (
    <button
      onClick={onClick}
      className={`bg-white rounded-xl border border-gray-200 ${hoverClasses[color]} p-6 hover:shadow-md transition-all text-left group`}
    >
      <div className={`${colorClasses[color]} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </button>
  );
}

function ActivityItem({ 
  icon, 
  title, 
  time,
  color,
  action 
}: { 
  icon: string; 
  title: string; 
  time: string;
  color: 'emerald' | 'purple' | 'rose';
  action?: () => void;
}) {
  const bgClasses = {
    emerald: 'bg-emerald-50',
    purple: 'bg-purple-50',
    rose: 'bg-rose-50'
  };

  return (
    <div 
      className={`flex items-center space-x-3 p-4 rounded-lg ${action ? `${bgClasses[color]} cursor-pointer hover:shadow-sm` : 'bg-gray-50'} transition-all border border-gray-100`}
      onClick={action}
    >
      <span className="text-2xl">{icon}</span>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{time}</p>
      </div>
      {action && <ArrowRight className="w-4 h-4 text-gray-400" />}
    </div>
  );
}

function ActionCard({ 
  icon, 
  title, 
  description, 
  onClick,
  color,
  urgent = false
}: { 
  icon: string; 
  title: string; 
  description: string;
  onClick: () => void;
  color: 'emerald' | 'rose';
  urgent?: boolean;
}) {
  const borderClasses = {
    emerald: 'border-emerald-200 hover:border-emerald-400',
    rose: 'border-rose-200 hover:border-rose-400'
  };

  return (
    <button
      onClick={onClick}
      className={`bg-white rounded-xl border-2 ${borderClasses[color]} p-6 hover:shadow-md transition-all text-left group`}
    >
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
        {title}
        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
      </h3>
      <p className="text-sm text-gray-600">{description}</p>
    </button>
  );
}
